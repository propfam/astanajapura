<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\Topping;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ToppingController extends Controller
{
    /**
     * Menampilkan daftar topping.
     */
    public function index()
    {
        $toppings = Topping::latest()
            ->paginate(10);

        return Inertia::render('toppings/index', [
            'toppings' => $toppings,
        ]);
    }

    /**
     * Form tambah topping.
     */
    public function create()
    {
        return Inertia::render('toppings/create', [
            'ingredients' => Ingredient::orderBy('name')
                ->get(['id', 'name', 'unit']),

            'defaultPortions' => [
                ['portion_level' => 'sedikit', 'multiplier' => 0.50],
                ['portion_level' => 'normal', 'multiplier' => 1.00],
                ['portion_level' => 'banyak', 'multiplier' => 1.50],
            ],
        ]);
    }

    /**
     * Menyimpan topping, resep, dan takarannya.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'extra_price' => ['required', 'numeric', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],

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
            ],

            'portions' => ['required', 'array', 'size:3'],
            'portions.*.portion_level' => [
                'required',
                'string',
                Rule::in(['sedikit', 'normal', 'banyak']),
                'distinct',
            ],
            'portions.*.multiplier' => [
                'required',
                'numeric',
                'gt:0',
            ],
        ]);

        DB::transaction(function () use ($validated) {
            $topping = Topping::create([
                'name' => $validated['name'],
                'extra_price' => $validated['extra_price'],
                'is_active' => $validated['is_active'] ?? true,
            ]);

            $topping->recipeItems()->createMany(
                $validated['recipe_items']
            );

            $topping->portions()->createMany(
                $validated['portions']
            );
        });

        return redirect()
            ->route('admin.toppings.index')
            ->with('success', 'Topping beserta resep dan takarannya berhasil ditambahkan.');
    }

    /**
     * Form edit topping.
     */
    public function edit(Topping $topping)
    {
        $topping->load([
            'recipeItems.ingredient:id,name,unit',
            'portions',
        ]);

        return Inertia::render('toppings/edit', [
            'topping' => $topping,

            'ingredients' => Ingredient::orderBy('name')
                ->get(['id', 'name', 'unit']),

            'defaultPortions' => [
                ['portion_level' => 'sedikit', 'multiplier' => 0.50],
                ['portion_level' => 'normal', 'multiplier' => 1.00],
                ['portion_level' => 'banyak', 'multiplier' => 1.50],
            ],
        ]);
    }

    /**
     * Memperbarui topping, resep, dan takarannya.
     */
    public function update(Request $request, Topping $topping)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'extra_price' => ['required', 'numeric', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],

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

            'portions' => ['required', 'array', 'size:3'],
            'portions.*.portion_level' => [
                'required',
                'string',
                Rule::in(['sedikit', 'normal', 'banyak']),
                'distinct',
            ],
            'portions.*.multiplier' => [
                'required',
                'numeric',
                'gt:0',
            ],
        ]);

        DB::transaction(function () use ($validated, $topping) {
            $topping->update([
                'name' => $validated['name'],
                'extra_price' => $validated['extra_price'],
                'is_active' => $validated['is_active'] ?? true,
            ]);

            // Sinkronisasi resep bahan baku.
            $topping->recipeItems()->delete();

            $topping->recipeItems()->createMany(
                $validated['recipe_items']
            );

            // Sinkronisasi pengaturan porsi.
            $topping->portions()->delete();

            $topping->portions()->createMany(
                $validated['portions']
            );
        });

        return redirect()
            ->route('admin.toppings.index')
            ->with('success', 'Topping, resep, dan takarannya berhasil diperbarui.');
    }

    /**
     * Mengaktifkan atau menonaktifkan topping.
     */
    public function toggleStatus(Topping $topping)
    {
        $topping->update([
            'is_active' => !$topping->is_active,
        ]);

        return back()->with(
            'success',
            'Status topping berhasil diperbarui.'
        );
    }
}
