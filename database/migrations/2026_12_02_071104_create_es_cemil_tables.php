<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. PRODUCTS
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. PRODUCT VARIANTS
        Schema::create('product_variants', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')
                  ->constrained()->restrictOnDelete();

            $table->string('variant_name', 50);
            $table->decimal('price', 12, 2);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['product_id', 'variant_name']);
        });

        // 3. INGREDIENTS
        Schema::create('ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('unit', 20);
            $table->decimal('current_stock', 12, 3)->default(0);
            $table->decimal('minimum_stock', 12, 3)->default(0);
            $table->timestamps();
        });

        // 4. TOPPINGS
        Schema::create('toppings', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->decimal('extra_price', 12, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 5. PRODUCT VARIANT RECIPES
        Schema::create('product_variant_recipes', function (Blueprint $table) {
            $table->id();

            $table->foreignId('variant_id')
                  ->constrained('product_variants')
                  ->restrictOnDelete();

            $table->foreignId('ingredient_id')
                  ->constrained()->restrictOnDelete();

            $table->decimal('quantity', 12, 3);
            $table->timestamps();

            $table->unique(['variant_id', 'ingredient_id']);
        });

        // 6. TOPPING RECIPE ITEMS
        Schema::create('topping_recipe_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('topping_id')
                  ->constrained()->restrictOnDelete();

            $table->foreignId('ingredient_id')
                  ->constrained()->restrictOnDelete();

            $table->decimal('quantity', 12, 3);
            $table->timestamps();

            $table->unique(['topping_id', 'ingredient_id']);
        });

        // 7. TOPPING PORTIONS
        Schema::create('topping_portions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('topping_id')
                  ->constrained()->cascadeOnDelete();

            $table->enum('portion_level', [
                'sedikit', 'normal', 'banyak'
            ]);

            $table->decimal('multiplier', 6, 2);
            $table->timestamps();

            $table->unique(['topping_id', 'portion_level']);
        });

        // 8. TRANSACTIONS
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                  ->constrained()->restrictOnDelete();

            $table->string('invoice_number', 50)->unique();

            $table->decimal('total', 12, 2)->default(0);

            $table->enum('payment_method', [
                'cash', 'qris', 'transfer'
            ]);

            $table->enum('payment_status', [
                'pending', 'paid', 'cancelled'
            ])->default('pending');

            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            $table->index(['payment_status', 'created_at']);
        });

        // 9. TRANSACTION ITEMS
        Schema::create('transaction_items', function (Blueprint $table) {
            $table->id();

            $table->foreignId('transaction_id')
                  ->constrained()->restrictOnDelete();

            $table->foreignId('variant_id')
                  ->constrained('product_variants')
                  ->restrictOnDelete();

            $table->string('product_name', 100);
            $table->string('variant_name', 50);

            $table->unsignedInteger('quantity');

            $table->decimal('unit_price', 12, 2);
            $table->decimal('subtotal', 12, 2);

            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // 10. TRANSACTION ITEM TOPPINGS
        Schema::create('transaction_item_toppings', function (Blueprint $table) {
            $table->id();

            $table->foreignId('transaction_item_id')
                  ->constrained()->restrictOnDelete();

            $table->foreignId('topping_id')
                  ->nullable()
                  ->constrained()->nullOnDelete();

            $table->string('topping_name', 100);

            $table->string('portion_level', 20);

            $table->decimal('quantity_used', 12, 3);
            $table->decimal('price', 12, 2)->default(0);

            $table->timestamps();
        });

        // 11. EXPENSES
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                  ->constrained()->restrictOnDelete();

            $table->string('category', 100);
            $table->decimal('amount', 12, 2);

            $table->text('description')->nullable();

            $table->timestamps();
        });

        // 12. INVENTORY MOVEMENTS
        Schema::create('inventory_movements', function (Blueprint $table) {
            $table->id();

            $table->foreignId('ingredient_id')
                  ->constrained()->restrictOnDelete();

            $table->foreignId('user_id')
                  ->constrained()->restrictOnDelete();

            $table->foreignId('transaction_id')
                  ->nullable()
                  ->constrained()->nullOnDelete();

            $table->foreignId('expense_id')
                  ->nullable()
                  ->constrained()->nullOnDelete();

            $table->enum('movement_type', [
                'in', 'out', 'adjustment'
            ]);

            $table->decimal('quantity', 12, 3);
            $table->decimal('balance_before', 12, 3);
            $table->decimal('balance_after', 12, 3);

            $table->text('description')->nullable();

            $table->timestamps();

            $table->index(['ingredient_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_movements');
        Schema::dropIfExists('expenses');
        Schema::dropIfExists('transaction_item_toppings');
        Schema::dropIfExists('transaction_items');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('topping_portions');
        Schema::dropIfExists('topping_recipe_items');
        Schema::dropIfExists('product_variant_recipes');
        Schema::dropIfExists('toppings');
        Schema::dropIfExists('ingredients');
        Schema::dropIfExists('product_variants');
        Schema::dropIfExists('products');
    }
};
