
import { Head, Link, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { useState } from 'react';
import {
    Plus,
    Search,
    RotateCcw,
    Wallet,
    Pencil,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Receipt,
} from 'lucide-react';

type Expense = {
    id: number;
    category: string;
    amount: number | string;
    description: string;
    created_at: string;
    user?: {
        id: number;
        name: string;
    };
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedExpenses = {
    data: Expense[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

type Props = {
    expenses: PaginatedExpenses;
    totalExpense: number;
    categories: string[];
    filters: {
        search: string;
        category: string;
        start_date: string;
        end_date: string;
    };
};

const formatRupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

export default function ExpenseIndex({
    expenses,
    totalExpense,
    categories,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search);
    const [category, setCategory] = useState(filters.category);
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/expenses',
            {
                search,
                category,
                start_date: startDate,
                end_date: endDate,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setCategory('');
        setStartDate('');
        setEndDate('');

        router.get(
            '/admin/expenses',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const deleteExpense = (expense: Expense) => {
        const confirmed = window.confirm(
            `Yakin ingin menghapus pengeluaran "${expense.description}"?`,
        );

        if (!confirmed) return;

        router.delete(`/admin/expenses/${expense.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <EsCemilLayout>
            <Head title="Pengeluaran" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Pengeluaran
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Catat dan kelola pengeluaran operasional Es Cemil.
                    </p>
                </div>

                {/* Total Pengeluaran */}
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-6">
                    <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-white p-3 text-orange-600">
                            <Wallet size={26} />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-orange-700">
                                Total Pengeluaran
                            </p>
                            <h2 className="mt-1 text-2xl font-bold text-orange-600">
                                {formatRupiah(totalExpense)}
                            </h2>
                            <p className="mt-1 text-xs text-orange-600">
                                Total sesuai filter yang dipilih
                            </p>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">
                            Filter Pengeluaran
                        </h2>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-2 text-sm text-slate-500 hover:text-orange-600"
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>
                    </div>

                    <form onSubmit={applyFilters}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Cari Pengeluaran
                                </label>
                                <div className="relative">
                                    <Search
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari deskripsi atau kategori..."
                                        className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Kategori
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) =>
                                        setCategory(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                >
                                    <option value="">Semua Kategori</option>
                                    {categories.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Tanggal Mulai
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Tanggal Akhir
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    min={startDate || undefined}
                                    onChange={(e) =>
                                        setEndDate(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                            <button
                                type="submit"
                                className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                            >
                                <Search size={17} />
                                Terapkan Filter
                            </button>
                        </div>
                    </form>
                </div>

                {/* Daftar Pengeluaran */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Daftar Pengeluaran
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Menampilkan {expenses.from ?? 0}–
                                {expenses.to ?? 0} dari {expenses.total}{' '}
                                pengeluaran
                            </p>
                        </div>

                        <Link
                            href="/admin/expenses/create"
                            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                            <Plus size={18} />
                            Tambah Pengeluaran
                        </Link>
                    </div>

                    {expenses.data.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4">
                                                Tanggal
                                            </th>
                                            <th className="px-6 py-4">
                                                Kategori
                                            </th>
                                            <th className="px-6 py-4">
                                                Deskripsi
                                            </th>
                                            <th className="px-6 py-4">
                                                Dicatat Oleh
                                            </th>
                                            <th className="px-6 py-4 text-right">
                                                Jumlah
                                            </th>
                                            <th className="px-6 py-4 text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {expenses.data.map((expense) => (
                                            <tr
                                                key={expense.id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                                                    {formatDate(
                                                        expense.created_at,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                                                        {expense.category}
                                                    </span>
                                                </td>

                                                <td className="max-w-xs px-6 py-4 text-slate-700">
                                                    <p className="line-clamp-2">
                                                        {expense.description}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4 text-slate-600">
                                                    {expense.user?.name ?? '-'}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-slate-900">
                                                    {formatRupiah(
                                                        expense.amount,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Link
                                                            href={`/admin/expenses/${expense.id}/edit`}
                                                            title="Edit"
                                                            className="rounded-lg border border-orange-200 p-2 text-orange-600 transition hover:bg-orange-50"
                                                        >
                                                            <Pencil size={16} />
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            title="Hapus"
                                                            onClick={() =>
                                                                deleteExpense(
                                                                    expense,
                                                                )
                                                            }
                                                            className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                                                        >
                                                            <Trash2
                                                                size={16}
                                                            />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-slate-500">
                                    Halaman {expenses.current_page} dari{' '}
                                    {expenses.last_page}
                                </p>

                                <div className="flex flex-wrap items-center gap-1">
                                    {expenses.links.map((link, index) => {
                                        const isPrevious =
                                            index === 0;
                                        const isNext =
                                            index ===
                                            expenses.links.length - 1;

                                        if (
                                            link.label.includes('Previous') ||
                                            link.label.includes('Next')
                                        ) {
                                            return (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    disabled={!link.url}
                                                    onClick={() =>
                                                        link.url &&
                                                        router.get(
                                                            link.url,
                                                            {},
                                                            {
                                                                preserveState: true,
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    aria-label={
                                                        isPrevious
                                                            ? 'Halaman sebelumnya'
                                                            : isNext
                                                              ? 'Halaman berikutnya'
                                                              : link.label
                                                    }
                                                >
                                                    {isPrevious ? (
                                                        <ChevronLeft
                                                            size={18}
                                                        />
                                                    ) : (
                                                        <ChevronRight
                                                            size={18}
                                                        />
                                                    )}
                                                </button>
                                            );
                                        }

                                        return (
                                            <button
                                                key={index}
                                                type="button"
                                                disabled={!link.url}
                                                onClick={() =>
                                                    link.url &&
                                                    router.get(
                                                        link.url,
                                                        {},
                                                        {
                                                            preserveState: true,
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                                className={`min-w-9 rounded-lg px-3 py-2 text-sm ${
                                                    link.active
                                                        ? 'bg-orange-500 font-semibold text-white'
                                                        : 'text-slate-600 hover:bg-slate-100'
                                                }`}
                                            >
                                                {link.label.replace(
                                                    /&raquo;|&laquo;/g,
                                                    '',
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="mb-4 rounded-full bg-orange-50 p-5 text-orange-500">
                                <Receipt size={32} />
                            </div>

                            <h3 className="font-semibold text-slate-900">
                                Belum Ada Pengeluaran
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-slate-500">
                                Belum ada catatan pengeluaran yang sesuai
                                dengan filter. Silakan tambahkan pengeluaran
                                baru.
                            </p>

                            <Link
                                href="/admin/expenses/create"
                                className="mt-5 flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                            >
                                <Plus size={18} />
                                Tambah Pengeluaran
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </EsCemilLayout>
    );
}
