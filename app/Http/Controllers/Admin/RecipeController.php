<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class RecipeController extends Controller
{
    public function index()
    {
        $products = Product::with([
            'variants' => function ($query) {
                $query->orderBy('id');
            },
            'variants.recipes.ingredient',
        ])
            ->orderBy('name')
            ->get();

        $ingredients = Ingredient::orderBy('name')
            ->get(['id', 'name', 'unit']);

        return Inertia::render('recipes/index', [
            'products' => $products,
            'ingredients' => $ingredients,
        ]);
    }

    public function update(Request $request, ProductVariant $variant)
    {
        $validated = $request->validate([
            'recipe_items' => ['required', 'array', 'min:1'],
            'recipe_items.*.ingredient_id' => [
                'required',
                'integer',
                'distinct',
                'exists:ingredients,id',
            ],
            'recipe_items.*.quantity' => [
                'required',
                'numeric',
                'gt:0',
                'max:999999999.999',
            ],
        ]);

        DB::transaction(function () use ($variant, $validated) {
            $variant->recipes()->delete();

            $variant->recipes()->createMany(
                $validated['recipe_items']
            );
        });

        return redirect()
            ->route('admin.recipes.index')
            ->with('success', 'Resep varian berhasil diperbarui.');
    }
}
