<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Ingredient;
use App\Models\Topping;
use App\Models\ProductVariantRecipe;
use App\Models\ToppingRecipeItem;
use App\Models\ToppingPortion;

class EsCemilSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {

            // =====================================
            // 1. ADMIN ACCOUNT
            // =====================================

            $adminEmail = env('ADMIN_EMAIL');
            $adminPassword = env('ADMIN_PASSWORD');

            if (!$adminEmail || !$adminPassword) {
                throw new \RuntimeException(
                    'ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi di .env'
                );
            }

            User::updateOrCreate(
                ['email' => $adminEmail],
                [
                    'name' => env('ADMIN_NAME', 'Admin Es Cemil'),
                    'password' => Hash::make($adminPassword),
                    'role' => 'admin',
                ]
            );

            User::updateOrCreate(
                ['email' => 'kasir@cemil.in'],
                [
                    'name' => 'Kasir',
                    'password' => Hash::make('Kasir12345!'),
                    'role' => 'cashier',
                ]
            );

            // =====================================
            // 2. PRODUCT
            // =====================================

            $product = Product::firstOrCreate(
                ['name' => 'Es Cemil'],
                [
                    'description' => 'Produk minuman Es Cemil',
                    'is_active' => true,
                ]
            );

            // =====================================
            // 3. PRODUCT VARIANTS
            // =====================================

            $cupSedang = ProductVariant::firstOrCreate(
                [
                    'product_id' => $product->id,
                    'variant_name' => 'Cup Sedang',
                ],
                [
                    'price' => 5000,
                    'is_active' => true,
                ]
            );

            $cupBesar = ProductVariant::firstOrCreate(
                [
                    'product_id' => $product->id,
                    'variant_name' => 'Cup Besar',
                ],
                [
                    'price' => 7000,
                    'is_active' => true,
                ]
            );

            // =====================================
            // 4. INGREDIENTS
            // =====================================

            $ingredientsData = [
                ['name' => 'Cup Sedang', 'unit' => 'pcs'],
                ['name' => 'Cup Besar', 'unit' => 'pcs'],
                ['name' => 'Oreo', 'unit' => 'gram'],
                ['name' => 'Keju Parut', 'unit' => 'gram'],
                ['name' => 'Koko Krunch', 'unit' => 'gram'],
                ['name' => 'Sprinkle', 'unit' => 'gram'],
            ];

            $ingredients = [];

            foreach ($ingredientsData as $data) {
                $ingredients[$data['name']] =
                    Ingredient::firstOrCreate(
                        ['name' => $data['name']],
                        [
                            'unit' => $data['unit'],
                            'current_stock' => 625,
                            'minimum_stock' => 15,
                        ]
                    );
            }

            // =====================================
            // 5. TOPPINGS
            // =====================================

            $oreo = Topping::firstOrCreate(
                ['name' => 'Oreo'],
                [
                    'extra_price' => 0,
                    'is_active' => true,
                ]
            );

            $keju = Topping::firstOrCreate(
                ['name' => 'Keju Parut'],
                [
                    'extra_price' => 0,
                    'is_active' => true,
                ]
            );

            $koko = Topping::firstOrCreate(
                ['name' => 'Koko Krunch'],
                [
                    'extra_price' => 0,
                    'is_active' => true,
                ]
            );

            $sprinkle = Topping::firstOrCreate(
                ['name' => 'Sprinkle'],
                [
                    'extra_price' => 0,
                    'is_active' => true,
                ]
            );

            // =====================================
            // 6. PRODUCT RECIPES
            // =====================================

            ProductVariantRecipe::firstOrCreate(
                [
                    'variant_id' => $cupSedang->id,
                    'ingredient_id' => $ingredients['Cup Sedang']->id,
                ],
                ['quantity' => 1]
            );

            ProductVariantRecipe::firstOrCreate(
                [
                    'variant_id' => $cupBesar->id,
                    'ingredient_id' => $ingredients['Cup Besar']->id,
                ],
                ['quantity' => 1]
            );

            // =====================================
            // 7. TOPPING RECIPES
            // =====================================

            ToppingRecipeItem::firstOrCreate(
                [
                    'topping_id' => $oreo->id,
                    'ingredient_id' => $ingredients['Oreo']->id,
                ],
                ['quantity' => 25]
            );

            ToppingRecipeItem::firstOrCreate(
                [
                    'topping_id' => $keju->id,
                    'ingredient_id' => $ingredients['Keju Parut']->id,
                ],
                ['quantity' => 25]
            );

            ToppingRecipeItem::firstOrCreate(
                [
                    'topping_id' => $koko->id,
                    'ingredient_id' => $ingredients['Koko Krunch']->id,
                ],
                ['quantity' => 25]
            );

            ToppingRecipeItem::firstOrCreate(
                [
                    'topping_id' => $sprinkle->id,
                    'ingredient_id' => $ingredients['Sprinkle']->id,
                ],
                ['quantity' => 25]
            );

            // =====================================
            // 8. TOPPING PORTIONS
            // =====================================

            $portions = [
                'sedikit' => 0.60,
                'normal' => 1.00,
                'banyak' => 1.40,
            ];

            foreach ([$oreo, $keju, $koko, $sprinkle] as $topping) {
                foreach ($portions as $level => $multiplier) {
                    ToppingPortion::firstOrCreate(
                        [
                            'topping_id' => $topping->id,
                            'portion_level' => $level,
                        ],
                        ['multiplier' => $multiplier]
                    );
                }
            }
        });
    }
}
