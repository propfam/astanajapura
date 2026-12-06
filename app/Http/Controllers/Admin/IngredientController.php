<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\InventoryMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class IngredientController extends Controller
{
    /**
     * Menampilkan daftar bahan baku.
     */
    public function index(Request $request)
    {
        $ingredients = Ingredient::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;
                $query->where('name', 'like', "%{$search}%");
            })
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('ingredients/index', [
            'ingredients' => $ingredients,
            'filters' => [
                'search' => $request->search,
            ],
        ]);
    }

    /**
     * Form tambah bahan baku.
     */
    public function create()
    {
        return Inertia::render('ingredients/create', [
            'units' => [
                'pcs', 'gram', 'kg', 'ml',
                'liter', 'pack', 'botol', 'bungkus',
            ],
        ]);
    }

    /**
     * Menyimpan bahan baku dan stok awal.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:ingredients,name'],
            'unit' => ['required', 'string', 'max:20'],
            'current_stock' => ['required', 'numeric', 'min:0'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($validated, $request) {
            $initialStock = (float) $validated['current_stock'];

            $ingredient = Ingredient::create([
                'name' => $validated['name'],
                'unit' => $validated['unit'],
                'current_stock' => $initialStock,
                'minimum_stock' => $validated['minimum_stock'],
            ]);

            if ($initialStock > 0) {
                InventoryMovement::create([
                    'ingredient_id' => $ingredient->id,
                    'user_id' => $request->user()->id,
                    'transaction_id' => null,
                    'expense_id' => null,
                    'movement_type' => 'in',
                    'quantity' => $initialStock,
                    'balance_before' => 0,
                    'balance_after' => $initialStock,
                    'description' => 'Stok awal bahan baku',
                ]);
            }
        });

        return redirect()
            ->route('admin.ingredients.index')
            ->with('success', 'Bahan baku berhasil ditambahkan.');
    }

    /**
     * Form edit bahan baku.
     */
    public function edit(Ingredient $ingredient)
    {
        return Inertia::render('ingredients/edit', [
            'ingredient' => $ingredient,
            'units' => [
                'pcs', 'gram', 'kg', 'ml',
                'liter', 'pack', 'botol', 'bungkus',
            ],
        ]);
    }

    /**
     * Memperbarui informasi bahan baku.
     */
    public function update(Request $request, Ingredient $ingredient)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('ingredients', 'name')->ignore($ingredient->id),
            ],
            'unit' => ['required', 'string', 'max:20'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
        ]);

        $ingredient->update([
            'name' => $validated['name'],
            'unit' => $validated['unit'],
            'minimum_stock' => $validated['minimum_stock'],
        ]);

        return redirect()
            ->route('admin.ingredients.index')
            ->with('success', 'Informasi bahan baku berhasil diperbarui.');
    }

    /**
     * Mencatat stok masuk bahan baku.
     */
    public function stockIn(Request $request, Ingredient $ingredient)
    {
        $validated = $request->validate([
            'quantity' => ['required', 'numeric', 'gt:0'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($validated, $request, $ingredient) {
            // Mengunci baris bahan agar perubahan stok tidak saling bertabrakan.
            $lockedIngredient = Ingredient::whereKey($ingredient->id)
                ->lockForUpdate()
                ->firstOrFail();

            $quantity = (float) $validated['quantity'];
            $before = (float) $lockedIngredient->current_stock;
            $after = round($before + $quantity, 3);

            $lockedIngredient->update([
                'current_stock' => $after,
            ]);

            InventoryMovement::create([
                'ingredient_id' => $lockedIngredient->id,
                'user_id' => $request->user()->id,
                'transaction_id' => null,
                'expense_id' => null,
                'movement_type' => 'in',
                'quantity' => $quantity,
                'balance_before' => $before,
                'balance_after' => $after,
                'description' => $validated['description']
                    ?: 'Stok masuk bahan baku',
            ]);
        });

        return redirect()
            ->route('admin.ingredients.index')
            ->with('success', 'Stok bahan baku berhasil ditambahkan.');
    }

    /**
     * Form stok masuk.
     */
    public function createStockIn(Ingredient $ingredient)
    {
        return Inertia::render('ingredients/stock-in', [
            'ingredient' => $ingredient,
        ]);
    }

    /**
     * Form penyesuaian stok.
     */
    public function createAdjustment(Ingredient $ingredient)
    {
        return Inertia::render('ingredients/adjustment', [
            'ingredient' => $ingredient,
        ]);
    }

    /**
     * Menyesuaikan stok berdasarkan hasil penghitungan fisik.
     */
    public function adjustment(Request $request, Ingredient $ingredient)
    {
        $validated = $request->validate([
            'actual_stock' => ['required', 'numeric', 'min:0'],
            'description' => ['required', 'string', 'max:1000'],
        ]);

        $hasChanges = DB::transaction(function () use (
            $validated,
            $request,
            $ingredient
        ) {
            $lockedIngredient = Ingredient::whereKey($ingredient->id)
                ->lockForUpdate()
                ->firstOrFail();

            $before = (float) $lockedIngredient->current_stock;
            $actualStock = (float) $validated['actual_stock'];

            $before = round($before, 3);
            $actualStock = round($actualStock, 3);

            $difference = round($actualStock - $before, 3);

            // Tidak perlu membuat riwayat jika stok tidak berubah.
            if ($difference == 0.0) {
                return false;
            }

            $lockedIngredient->update([
                'current_stock' => $actualStock,
            ]);

            InventoryMovement::create([
                'ingredient_id' => $lockedIngredient->id,
                'user_id' => $request->user()->id,
                'transaction_id' => null,
                'expense_id' => null,
                'movement_type' => 'adjustment',
                'quantity' => $difference,
                'balance_before' => $before,
                'balance_after' => $actualStock,
                'description' => $validated['description'],
            ]);

            return true;
        });

        if (!$hasChanges) {
            return redirect()
                ->route('admin.ingredients.index')
                ->with('success', 'Stok fisik sama dengan stok sistem. Tidak ada perubahan.');
        }

        return redirect()
            ->route('admin.ingredients.index')
            ->with('success', 'Stok berhasil disesuaikan.');
    }

    /**
     * Menampilkan riwayat pergerakan stok.
     */
    public function movements(Request $request)
    {
        $movements = InventoryMovement::with([
            'ingredient:id,name,unit',
            'user:id,name',
        ])
            ->when($request->filled('ingredient_id'), function ($query) use ($request) {
                $query->where('ingredient_id', $request->ingredient_id);
            })
            ->when($request->filled('movement_type'), function ($query) use ($request) {
                $query->where('movement_type', $request->movement_type);
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('ingredients/movements', [
            'movements' => $movements,
            'ingredients' => Ingredient::orderBy('name')
                ->get(['id', 'name', 'unit']),
            'filters' => [
                'ingredient_id' => $request->ingredient_id,
                'movement_type' => $request->movement_type,
            ],
        ]);
    }

}
