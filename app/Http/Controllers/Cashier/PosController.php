<?php

namespace App\Http\Controllers\Cashier;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Topping;
use Inertia\Inertia;

class PosController extends Controller
{
    /**
     * Menampilkan katalog produk dan topping untuk POS.
     */
    public function index()
    {
        $products = Product::query()
            ->select('id', 'name', 'description')
            ->where('is_active', true)
            ->whereHas('variants', function ($query) {
                $query->where('is_active', true);
            })
            ->with([
                'variants' => function ($query) {
                    $query->select(
                        'id',
                        'product_id',
                        'variant_name',
                        'price'
                    )
                    ->where('is_active', true)
                    ->orderBy('variant_name');
                },
            ])
            ->orderBy('name')
            ->get();

        $toppings = Topping::query()
            ->select('id', 'name', 'extra_price')
            ->where('is_active', true)
            ->with([
                'portions' => function ($query) {
                    $query->select(
                        'id',
                        'topping_id',
                        'portion_level',
                        'multiplier'
                    )
                    ->orderByRaw("
                        CASE portion_level
                            WHEN 'sedikit' THEN 1
                            WHEN 'normal' THEN 2
                            WHEN 'banyak' THEN 3
                            ELSE 4
                        END
                    ");
                },
            ])
            ->orderBy('name')
            ->get();

        $qrisMode = config('qris.mode', 'mock');

        // Hanya izinkan mode mock atau real.
        if (! in_array($qrisMode, ['mock', 'real'], true)) {
            $qrisMode = 'mock';
        }

        $qrisImage = $qrisMode === 'real'
            ? config('qris.real_image')
            : config('qris.mock_image');

        return Inertia::render('cashier/pos/index', [
            'products' => $products,
            'toppings' => $toppings,
            'qris' => [
                'mode' => $qrisMode,
                'image' => asset($qrisImage),
            ],
        ]);
    }
}
