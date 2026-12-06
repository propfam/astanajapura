<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Menampilkan daftar produk.
     */
    public function index()
    {
        $products = Product::with('variants')
            ->withCount('variants')
            ->latest()
            ->paginate(10);

        return Inertia::render('products/index', [
            'products' => $products,
        ]);
    }

    /**
     * Form tambah produk.
     */
    public function create()
    {
        return Inertia::render('products/create');
    }

    /**
     * Menyimpan produk baru beserta variannya.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],

            'variants' => ['required', 'array', 'min:1'],
            'variants.*.variant_name' => [
                'required', 'string', 'max:50'
            ],
            'variants.*.price' => [
                'required', 'numeric', 'min:0'
            ],
            'variants.*.is_active' => ['sometimes', 'boolean'],
        ]);

        DB::transaction(function () use ($validated) {
            $product = Product::create([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            foreach ($validated['variants'] as $variant) {
                $product->variants()->create([
                    'variant_name' => $variant['variant_name'],
                    'price' => $variant['price'],
                    'is_active' => $variant['is_active'] ?? true,
                ]);
            }
        });

        return redirect()
            ->route('products.index')
            ->with('success', 'Produk berhasil ditambahkan.');
    }

    /**
     * Form edit produk.
     */
    public function edit(Product $product)
    {
        $product->load('variants');

        return Inertia::render('products/edit', [
            'product' => $product,
        ]);
    }

    /**
     * Memperbarui produk dan variannya.
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],

            'variants' => ['required', 'array', 'min:1'],
            'variants.*.id' => ['nullable', 'integer'],
            'variants.*.variant_name' => [
                'required', 'string', 'max:50'
            ],
            'variants.*.price' => [
                'required', 'numeric', 'min:0'
            ],
            'variants.*.is_active' => ['sometimes', 'boolean'],
        ]);

        DB::transaction(function () use ($validated, $product) {
            $product->update([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            foreach ($validated['variants'] as $variant) {
                if (!empty($variant['id'])) {
                    $existingVariant = $product->variants()
                        ->whereKey($variant['id'])
                        ->firstOrFail();

                    $existingVariant->update([
                        'variant_name' => $variant['variant_name'],
                        'price' => $variant['price'],
                        'is_active' => $variant['is_active'] ?? true,
                    ]);
                } else {
                    $product->variants()->create([
                        'variant_name' => $variant['variant_name'],
                        'price' => $variant['price'],
                        'is_active' => $variant['is_active'] ?? true,
                    ]);
                }
            }
        });

        return redirect()
            ->route('products.index')
            ->with('success', 'Produk berhasil diperbarui.');
    }

    /**
     * Mengaktifkan atau menonaktifkan produk.
     */
    public function toggleStatus(Product $product)
    {
        $product->update([
            'is_active' => !$product->is_active,
        ]);

        return back()->with(
            'success',
            'Status produk berhasil diperbarui.'
        );
    }
}
