<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\ToppingController;
use App\Http\Controllers\Admin\IngredientController;
use App\Http\Controllers\Admin\RecipeController;
use App\Http\Controllers\Cashier\PosController;
use App\Http\Controllers\Cashier\CheckoutController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\Admin\ExpenseController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\UserController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // POS - dapat diakses Admin dan Kasir
    Route::get('/cashier/pos', [PosController::class, 'index'])
        ->name('cashier.pos.index');

    Route::post('/cashier/checkout', [CheckoutController::class, 'store'])
        ->name('cashier.checkout');

    // Transaction History
    Route::get('/transactions', [TransactionController::class, 'index'])
        ->name('transactions.index');

    Route::get('/transactions/{transaction}', [TransactionController::class, 'show'])
        ->name('transactions.show');
});

Route::middleware(['auth', 'role:admin'])->group(function () {
    // Products
    Route::resource('products', ProductController::class)
        ->except(['show', 'destroy']);

    Route::patch('/products/{product}/toggle-status',
        [ProductController::class, 'toggleStatus']
    )->name('products.toggle-status');

    // Toppings
    Route::resource('admin/toppings', ToppingController::class)
        ->names('admin.toppings')
        ->except(['show', 'destroy']);

    Route::patch(
        'admin/toppings/{topping}/toggle-status',
        [ToppingController::class, 'toggleStatus']
    )->name('admin.toppings.toggle-status');

    // Ingredients
    Route::resource('admin/ingredients', IngredientController::class)
    ->names('admin.ingredients')
    ->except(['show', 'destroy']);

    Route::post(
        'admin/ingredients/{ingredient}/stock-in',
        [IngredientController::class, 'stockIn']
    )->name('admin.ingredients.stock-in');

    Route::get(
        'admin/ingredients/{ingredient}/stock-in',
        [IngredientController::class, 'createStockIn']
    )->name('admin.ingredients.stock-in.create');

    Route::get(
        'admin/ingredients/{ingredient}/adjustment',
        [IngredientController::class, 'createAdjustment']
    )->name('admin.ingredients.adjustment.create');

    Route::post(
        'admin/ingredients/{ingredient}/adjustment',
        [IngredientController::class, 'adjustment']
    )->name('admin.ingredients.adjustment');

    Route::get(
        '/admin/inventory-movements',
        [IngredientController::class, 'movements']
    )->name('admin.inventory-movements.index');

    // Recipe
    Route::get('/admin/recipes', [
        \App\Http\Controllers\Admin\RecipeController::class,
        'index',
    ])->name('admin.recipes.index');

    Route::put('/admin/recipes/{variant}', [
        \App\Http\Controllers\Admin\RecipeController::class,
        'update',
    ])->name('admin.recipes.update');

    // Expenses
    Route::resource('admin/expenses', ExpenseController::class)
        ->names('admin.expenses')
        ->except(['show']);

    // Reports
    Route::get('/admin/reports', [ReportController::class, 'index'])
        ->name('admin.reports.index');

    // User Management
    Route::resource('admin/users', UserController::class)
        ->names('admin.users')
        ->except(['show']);
});

Route::middleware(['auth', 'role:cashier'])->group(function () {

});

// Temporary role testing routes

// Route::middleware(['auth', 'role:admin'])->group(function () {
//     Route::get('/admin/test', function () {
//         return 'Selamat datang Admin Es Cemil!';
//     })->name('admin.test');
// });

// Route::middleware(['auth', 'role:cashier'])->group(function () {
//     Route::get('/cashier/test', function () {
//         return 'Selamat datang Kasir Es Cemil!';
//     })->name('cashier.test');
// });

require __DIR__.'/settings.php';
