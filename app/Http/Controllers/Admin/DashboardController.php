<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Carbon\Carbon;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today();
        $startDate = $today->copy()->subDays(6);

        // Statistik penjualan hari ini
        $salesToday = Transaction::where('payment_status', 'paid')
            ->whereDate('paid_at', $today)
            ->sum('total');

        // Jumlah transaksi hari ini
        $transactionsToday = Transaction::where('payment_status', 'paid')
            ->whereDate('paid_at', $today)
            ->count();

        // Jumlah produk terjual hari ini
        $productsSoldToday = TransactionItem::whereHas(
            'transaction',
            function ($query) use ($today) {
                $query->where('payment_status', 'paid')
                    ->whereDate('paid_at', $today);
            }
        )->sum('quantity');

        // Jumlah bahan baku dengan stok menipis
        // $lowStockIngredients = Ingredient::whereColumn(
        //     'current_stock',
        //     '<=',
        //     'minimum_stock'
        // )
        //     ->orderBy('current_stock')
        //     ->limit(5)
        //     ->get([
        //         'id',
        //         'name',
        //         'unit',
        //         'current_stock',
        //         'minimum_stock',
        //     ]);

        $lowStockQuery = Ingredient::whereColumn(
            'current_stock',
            '<=',
            'minimum_stock'
        );

        $lowStockCount = (clone $lowStockQuery)->count();

        $lowStockIngredients = $lowStockQuery
            ->orderBy('current_stock')
            ->limit(5)
            ->get([
                'id',
                'name',
                'unit',
                'current_stock',
                'minimum_stock',
            ]);

        // Grafik penjualan 7 hari terakhir
        $salesData = Transaction::where('payment_status', 'paid')
            ->whereBetween('paid_at', [
                $startDate->copy()->startOfDay(),
                $today->copy()->endOfDay(),
            ])
            ->selectRaw('DATE(paid_at) as date, SUM(total) as total')
            ->groupByRaw('DATE(paid_at)')
            ->pluck('total', 'date');

        $salesChart = collect(range(6, 0))->map(
            function ($day) use ($today, $salesData) {
                $date = $today->copy()->subDays($day);

                return [
                    'date' => $date->format('d M'),
                    'total' => (float) ($salesData->get(
                        $date->toDateString()
                    ) ?? 0),
                ];
            }
        )->values();

        // Lima transaksi terbaru
        $recentTransactions = Transaction::with('user:id,name')
            ->where('payment_status', 'paid')
            ->latest('paid_at')
            ->limit(5)
            ->get([
                'id',
                'user_id',
                'invoice_number',
                'total',
                'payment_method',
                'paid_at',
            ]);

        return Inertia::render('dashboard', [
            'stats' => [
                'salesToday' => (float) $salesToday,
                'transactionsToday' => $transactionsToday,
                'productsSoldToday' => (int) $productsSoldToday,
                'lowStockCount' => $lowStockCount,
            ],

            'salesChart' => $salesChart,
            'lowStockIngredients' => $lowStockIngredients,
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
