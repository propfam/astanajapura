<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /**
     * Menampilkan riwayat transaksi.
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'payment_method' => [
                'nullable',
                'in:cash,qris,transfer',
            ],
            'start_date' => ['nullable', 'date'],
            'end_date' => [
                'nullable',
                'date',
                'after_or_equal:start_date',
            ],
        ]);

        $user = $request->user();

        $transactions = Transaction::query()
            ->with('user:id,name')

            // Kasir hanya melihat transaksi miliknya.
            ->when(
                $user->role === 'cashier',
                function ($query) use ($user) {
                    $query->where('user_id', $user->id);
                }
            )

            // Pencarian nomor invoice.
            ->when(
                ! empty($validated['search']),
                function ($query) use ($validated) {
                    $query->where(
                        'invoice_number',
                        'like',
                        '%' . $validated['search'] . '%'
                    );
                }
            )

            // Filter metode pembayaran.
            ->when(
                ! empty($validated['payment_method']),
                function ($query) use ($validated) {
                    $query->where(
                        'payment_method',
                        $validated['payment_method']
                    );
                }
            )

            // Filter tanggal awal.
            ->when(
                ! empty($validated['start_date']),
                function ($query) use ($validated) {
                    $query->whereDate(
                        'paid_at',
                        '>=',
                        $validated['start_date']
                    );
                }
            )

            // Filter tanggal akhir.
            ->when(
                ! empty($validated['end_date']),
                function ($query) use ($validated) {
                    $query->whereDate(
                        'paid_at',
                        '<=',
                        $validated['end_date']
                    );
                }
            )

            ->latest('created_at')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('transactions/index', [
            'transactions' => $transactions,
            'filters' => [
                'search' => $validated['search'] ?? '',
                'payment_method' =>
                    $validated['payment_method'] ?? '',
                'start_date' => $validated['start_date'] ?? '',
                'end_date' => $validated['end_date'] ?? '',
            ],
        ]);
    }

    /**
     * Menampilkan detail transaksi.
     */
    public function show(Request $request, Transaction $transaction)
    {
        $user = $request->user();

        // Kasir tidak boleh membuka transaksi milik kasir lain.
        abort_if(
            $user->role === 'cashier'
                && $transaction->user_id !== $user->id,
            403
        );

        $transaction->load([
            'user:id,name',
            'items.toppings',
        ]);

        return Inertia::render('transactions/show', [
            'transaction' => $transaction,
        ]);
    }
}
