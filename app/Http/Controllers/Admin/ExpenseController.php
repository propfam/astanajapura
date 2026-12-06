<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ExpenseController extends Controller
{
    /**
     * Menampilkan daftar pengeluaran.
     */
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:100'],
            'start_date' => ['nullable', 'date'],
            'end_date' => [
                'nullable',
                'date',
                'after_or_equal:start_date',
            ],
        ]);

        $query = Expense::with('user:id,name')
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->search;

                $query->where(function ($q) use ($search) {
                    $q->where('description', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('category'), function ($query) use ($request) {
                $query->where('category', $request->category);
            })
            ->when($request->filled('start_date'), function ($query) use ($request) {
                $query->whereDate('created_at', '>=', $request->start_date);
            })
            ->when($request->filled('end_date'), function ($query) use ($request) {
                $query->whereDate('created_at', '<=', $request->end_date);
            });

        // Hitung seluruh pengeluaran sesuai filter,
        // bukan hanya data pada halaman pagination.
        $totalExpense = (clone $query)->sum('amount');

        $expenses = $query
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('expenses/index', [
            'expenses' => $expenses,
            'totalExpense' => $totalExpense,
            'categories' => Expense::query()
                ->select('category')
                ->distinct()
                ->orderBy('category')
                ->pluck('category'),
            'filters' => [
                'search' => $validated['search'] ?? '',
                'category' => $validated['category'] ?? '',
                'start_date' => $validated['start_date'] ?? '',
                'end_date' => $validated['end_date'] ?? '',
            ],
        ]);
    }

    /**
     * Menampilkan form tambah pengeluaran.
     */
    public function create()
    {
        return Inertia::render('expenses/create');
    }

    /**
     * Menyimpan pengeluaran baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'description' => ['required', 'string', 'max:1000'],
        ]);

        Expense::create([
            'user_id' => $request->user()->id,
            'category' => $validated['category'],
            'amount' => $validated['amount'],
            'description' => $validated['description'],
        ]);

        return redirect()
            ->route('admin.expenses.index')
            ->with('success', 'Pengeluaran berhasil dicatat.');
    }

    /**
     * Menampilkan form edit pengeluaran.
     */
    public function edit(Expense $expense)
    {
        return Inertia::render('expenses/edit', [
            'expense' => $expense,
        ]);
    }

    /**
     * Memperbarui pengeluaran.
     */
    public function update(Request $request, Expense $expense)
    {
        $validated = $request->validate([
            'category' => ['required', 'string', 'max:100'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'description' => ['required', 'string', 'max:1000'],
        ]);

        $expense->update([
            'category' => $validated['category'],
            'amount' => $validated['amount'],
            'description' => $validated['description'],
        ]);

        return redirect()
            ->route('admin.expenses.index')
            ->with('success', 'Pengeluaran berhasil diperbarui.');
    }

    /**
     * Menghapus catatan pengeluaran.
     */
    public function destroy(Expense $expense)
    {
        if ($expense->inventoryMovements()->exists()) {
            return back()->with(
                'error',
                'Pengeluaran tidak dapat dihapus karena sudah terhubung dengan pergerakan stok.'
            );
        }

        $expense->delete();

        return redirect()
            ->route('admin.expenses.index')
            ->with('success', 'Pengeluaran berhasil dihapus.');
    }
}
