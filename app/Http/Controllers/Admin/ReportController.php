<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Transaction;
use App\Models\TransactionItem;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => [
                'nullable',
                'date',
                'after_or_equal:start_date',
            ],
        ]);

        // Default periode: awal bulan sampai hari ini.
        $startDate = isset($validated['start_date'])
            ? Carbon::parse($validated['start_date'])->startOfDay()
            : now()->startOfMonth()->startOfDay();

        $endDate = isset($validated['end_date'])
            ? Carbon::parse($validated['end_date'])->endOfDay()
            : now()->endOfDay();

        // Penjualan hanya menghitung transaksi yang sudah lunas.
        $salesQuery = Transaction::query()
            ->where('payment_status', 'paid')
            ->whereBetween('paid_at', [$startDate, $endDate]);

        $totalSales = (clone $salesQuery)->sum('total');
        $totalTransactions = (clone $salesQuery)->count();

        // Jumlah produk terjual.
        $totalProductsSold = TransactionItem::query()
            ->whereHas('transaction', function ($query) use ($startDate, $endDate) {
                $query->where('payment_status', 'paid')
                    ->whereBetween('paid_at', [$startDate, $endDate]);
            })
            ->sum('quantity');

        // Total pengeluaran dalam periode yang sama.
        $expenseQuery = Expense::query()
            ->whereBetween('created_at', [$startDate, $endDate]);

        $totalExpenses = (clone $expenseQuery)->sum('amount');

        // Selisih penjualan dan pengeluaran yang tercatat.
        $salesMinusExpenses = $totalSales - $totalExpenses;

        // Grafik penjualan harian.
        $salesChart = (clone $salesQuery)
            ->selectRaw('DATE(paid_at) as date, SUM(total) as total')
            ->groupByRaw('DATE(paid_at)')
            ->orderBy('date')
            ->get()
            ->map(fn ($item) => [
                'date' => $item->date,
                'total' => (float) $item->total,
            ]);

        // Ringkasan metode pembayaran.
        $paymentBreakdown = (clone $salesQuery)
            ->selectRaw('payment_method, COUNT(*) as total_transactions, SUM(total) as total_amount')
            ->groupBy('payment_method')
            ->get()
            ->map(fn ($item) => [
                'method' => $item->payment_method,
                'total_transactions' => (int) $item->total_transactions,
                'total_amount' => (float) $item->total_amount,
            ]);

        // Pengeluaran berdasarkan kategori.
        $expenseBreakdown = (clone $expenseQuery)
            ->selectRaw('category, COUNT(*) as total_records, SUM(amount) as total_amount')
            ->groupBy('category')
            ->orderByDesc('total_amount')
            ->get()
            ->map(fn ($item) => [
                'category' => $item->category,
                'total_records' => (int) $item->total_records,
                'total_amount' => (float) $item->total_amount,
            ]);

        // Produk terlaris berdasarkan kuantitas.
        // Subtotal item sudah mencakup harga topping.
        $topProducts = TransactionItem::query()
            ->join('transactions', 'transaction_items.transaction_id', '=', 'transactions.id')
            ->where('transactions.payment_status', 'paid')
            ->whereBetween('transactions.paid_at', [$startDate, $endDate])
            ->selectRaw('
                transaction_items.product_name,
                transaction_items.variant_name,
                SUM(transaction_items.quantity) as total_quantity,
                SUM(transaction_items.subtotal) as total_sales
            ')
            ->groupBy(
                'transaction_items.product_name',
                'transaction_items.variant_name'
            )
            ->orderByDesc('total_quantity')
            ->limit(10)
            ->get()
            ->map(fn ($item) => [
                'product_name' => $item->product_name,
                'variant_name' => $item->variant_name,
                'total_quantity' => (int) $item->total_quantity,
                'total_sales' => (float) $item->total_sales,
            ]);

        return Inertia::render('reports/index', [
            'filters' => [
                'start_date' => $startDate->toDateString(),
                'end_date' => $endDate->toDateString(),
            ],

            'summary' => [
                'total_sales' => (float) $totalSales,
                'total_expenses' => (float) $totalExpenses,
                'sales_minus_expenses' => (float) $salesMinusExpenses,
                'total_transactions' => $totalTransactions,
                'total_products_sold' => (int) $totalProductsSold,
            ],

            'sales_chart' => $salesChart,
            'payment_breakdown' => $paymentBreakdown,
            'expense_breakdown' => $expenseBreakdown,
            'top_products' => $topProducts,
        ]);
    }
}