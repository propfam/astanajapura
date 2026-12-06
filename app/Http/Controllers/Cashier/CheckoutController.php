<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use App\Models\ProductVariant;
use App\Models\Topping;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'payment_method' => [
                'required',
                'in:cash,qris',
            ],

            'cash_received' => [
                'required_if:payment_method,cash',
                'nullable',
                'numeric',
                'min:0',
            ],

            'qris_confirmed' => [
                'exclude_unless:payment_method,qris',
                'required',
                'accepted',
            ],

            'items' => [
                'required',
                'array',
                'min:1',
                'max:100',
            ],

            'items.*.variant_id' => [
                'required',
                'integer',
                'exists:product_variants,id',
            ],

            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
                'max:1000',
            ],

            'items.*.notes' => [
                'nullable',
                'string',
                'max:500',
            ],

            'items.*.toppings' => [
                'nullable',
                'array',
                'max:20',
            ],

            'items.*.toppings.*.id' => [
                'required',
                'integer',
                // 'distinct',
                'exists:toppings,id',
            ],

            'items.*.toppings.*.portion_level' => [
                'required',
                'in:sedikit,normal,banyak',
            ],
        ]);

        $result = DB::transaction(function () use ($validated, $request) {
            $preparedItems = [];
            $requiredIngredients = [];
            $grandTotalCents = 0;

            /*
             * 1. Ambil harga dan resep terbaru dari database.
             * Jangan mempercayai harga atau nama dari frontend.
             */
            foreach ($validated['items'] as $cartItem) {
                $variant = ProductVariant::query()
                    ->with([
                        'product',
                        'recipes',
                    ])
                    ->whereKey($cartItem['variant_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                if (
                    !$variant->is_active ||
                    !$variant->product ||
                    !$variant->product->is_active
                ) {
                    throw ValidationException::withMessages([
                        'items' => 'Salah satu produk sudah tidak aktif.',
                    ]);
                }

                if ($variant->recipes->isEmpty()) {
                    throw ValidationException::withMessages([
                        'items' => "Resep {$variant->product->name} - {$variant->variant_name} belum diatur.",
                    ]);
                }

                $quantity = (int) $cartItem['quantity'];
                $basePriceCents = (int) round(
                    (float) $variant->price * 100
                );

                $toppingPriceCents = 0;
                $preparedToppings = [];

                // Pemakaian bahan dari resep utama produk.
                foreach ($variant->recipes as $recipe) {
                    $ingredientId = (int) $recipe->ingredient_id;

                    $used = round(
                        (float) $recipe->quantity * $quantity,
                        3
                    );

                    $requiredIngredients[$ingredientId] =
                        round(
                            ($requiredIngredients[$ingredientId] ?? 0) + $used,
                            3
                        );
                }

                /*
                 * 2. Validasi topping, harga, takaran,
                 * dan pemakaian bahan topping.
                 */
                foreach ($cartItem['toppings'] ?? [] as $selectedTopping) {
                    $topping = Topping::query()
                        ->with([
                            'portions',
                            'recipeItems',
                        ])
                        ->whereKey($selectedTopping['id'])
                        ->lockForUpdate()
                        ->firstOrFail();

                    if (!$topping->is_active) {
                        throw ValidationException::withMessages([
                            'items' => "Topping {$topping->name} sudah tidak aktif.",
                        ]);
                    }

                    if ($topping->recipeItems->isEmpty()) {
                        throw ValidationException::withMessages([
                            'items' => "Resep topping {$topping->name} belum diatur.",
                        ]);
                    }

                    $portion = $topping->portions->firstWhere(
                        'portion_level',
                        $selectedTopping['portion_level']
                    );

                    if (!$portion) {
                        throw ValidationException::withMessages([
                            'items' => "Takaran topping {$topping->name} tidak tersedia.",
                        ]);
                    }

                    $multiplier = (float) $portion->multiplier;

                    if ($multiplier <= 0) {
                        throw ValidationException::withMessages([
                            'items' => "Multiplier topping {$topping->name} tidak valid.",
                        ]);
                    }

                    $extraPriceCents = (int) round(
                        (float) $topping->extra_price * 100
                    );

                    $toppingPriceCents += $extraPriceCents;

                    // Pemakaian bahan topping dikalikan jumlah item
                    // dan multiplier takaran.
                    foreach ($topping->recipeItems as $recipeItem) {
                        $ingredientId = (int) $recipeItem->ingredient_id;

                        $used = round(
                            (float) $recipeItem->quantity
                                * $multiplier
                                * $quantity,
                            3
                        );

                        $requiredIngredients[$ingredientId] =
                            round(
                                ($requiredIngredients[$ingredientId] ?? 0) + $used,
                                3
                            );
                    }

                    $preparedToppings[] = [
                        'topping_id' => $topping->id,
                        'topping_name' => $topping->name,
                        'portion_level' => $portion->portion_level,

                        // Snapshot multiplier takaran.
                        'quantity_used' => $multiplier,

                        'price' => $extraPriceCents / 100,
                    ];
                }

                $unitPriceCents = $basePriceCents + $toppingPriceCents;
                $subtotalCents = $unitPriceCents * $quantity;

                $grandTotalCents += $subtotalCents;

                $preparedItems[] = [
                    'variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'variant_name' => $variant->variant_name,
                    'quantity' => $quantity,

                    // Harga dasar produk, tanpa topping.
                    'unit_price' => $basePriceCents / 100,

                    // Subtotal sudah termasuk topping.
                    'subtotal' => $subtotalCents / 100,

                    'notes' => trim($cartItem['notes'] ?? '') ?: null,
                    'toppings' => $preparedToppings,
                ];
            }

            /*
            * 3. Validasi nominal pembayaran berdasarkan total
            * yang dihitung ulang dari database.
            */
            $grandTotal = $grandTotalCents / 100;

            $cashReceivedCents = null;
            $changeCents = null;

            if ($validated['payment_method'] === 'cash') {
                $cashReceivedCents = (int) round(
                    (float) $validated['cash_received'] * 100
                );

                if ($cashReceivedCents < $grandTotalCents) {
                    throw ValidationException::withMessages([
                        'cash_received' => 'Uang yang diterima kurang dari total pembayaran.',
                    ]);
                }

                $changeCents = $cashReceivedCents - $grandTotalCents;
            }

            /*
             * 4. Kunci seluruh bahan baku secara berurutan.
             * Ini membantu mencegah benturan saat dua kasir
             * melakukan transaksi bersamaan.
             */
            $ingredientIds = array_keys($requiredIngredients);
            sort($ingredientIds);

            $ingredients = Ingredient::query()
                ->whereIn('id', $ingredientIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($requiredIngredients as $ingredientId => $needed) {
                $ingredient = $ingredients->get($ingredientId);

                if (!$ingredient) {
                    throw ValidationException::withMessages([
                        'items' => 'Bahan baku pada resep tidak ditemukan.',
                    ]);
                }

                if ((float) $ingredient->current_stock + 0.000001 < $needed) {
                    throw ValidationException::withMessages([
                        'items' => "Stok {$ingredient->name} tidak mencukupi. Dibutuhkan {$needed} {$ingredient->unit}, tersedia {$ingredient->current_stock} {$ingredient->unit}.",
                    ]);
                }
            }

            /*
             * 5. Simpan transaksi sebagai lunas.
             * Endpoint ini hanya dipanggil setelah kasir
             * mengonfirmasi pembayaran.
             */
            $transaction = Transaction::create([
                'user_id' => $request->user()->id,
                'invoice_number' => 'EC-'
                    . now()->format('Ymd-His')
                    . '-'
                    . Str::upper(Str::random(6)),
                'total' => $grandTotal,
                'cash_received' => $cashReceivedCents !== null
                    ? $cashReceivedCents / 100
                    : null,
                'change_amount' => $changeCents !== null
                    ? $changeCents / 100
                    : null,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'paid',
                'paid_at' => now(),
            ]);

            /*
             * 6. Simpan snapshot item dan topping.
             */
            foreach ($preparedItems as $preparedItem) {
                $toppings = $preparedItem['toppings'];
                unset($preparedItem['toppings']);

                $transactionItem = $transaction->items()->create(
                    $preparedItem
                );

                if (!empty($toppings)) {
                    $transactionItem->toppings()->createMany($toppings);
                }
            }

            /*
             * 7. Kurangi stok dan catat pergerakan stok.
             * Satu movement dibuat untuk setiap bahan yang
             * digunakan pada transaksi ini.
             */
            foreach ($requiredIngredients as $ingredientId => $needed) {
                $ingredient = $ingredients->get($ingredientId);

                $before = round(
                    (float) $ingredient->current_stock,
                    3
                );

                $after = round($before - $needed, 3);

                $ingredient->update([
                    'current_stock' => $after,
                ]);

                InventoryMovement::create([
                    'ingredient_id' => $ingredient->id,
                    'user_id' => $request->user()->id,
                    'transaction_id' => $transaction->id,
                    'expense_id' => null,
                    'movement_type' => 'out',
                    'quantity' => $needed,
                    'balance_before' => $before,
                    'balance_after' => $after,
                    'description' => 'Pemakaian bahan untuk transaksi '
                        . $transaction->invoice_number,
                ]);
            }

            return $transaction;
        }, 3);

        return redirect()
            ->route('cashier.pos.index')
            ->with(
                'success',
                'Transaksi ' . $result->invoice_number
                    . ' berhasil disimpan. Pembayaran lunas.'
            );
    }
}
