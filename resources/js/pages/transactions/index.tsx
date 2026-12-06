
import { FormEvent, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    Search,
    Eye,
    CalendarDays,
    RotateCcw,
} from 'lucide-react';

interface Transaction {
    id: number;
    invoice_number: string;
    total: string | number;
    payment_method: 'cash' | 'qris' | 'transfer';
    payment_status: 'pending' | 'paid' | 'cancelled';
    paid_at: string | null;
    created_at: string;
    user: {
        id: number;
        name: string;
    } | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedTransactions {
    data: Transaction[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface Filters {
    search: string;
    payment_method: string;
    start_date: string;
    end_date: string;
}

interface TransactionPageProps {
    transactions: PaginatedTransactions;
    filters: Filters;
}

function formatRupiah(value: number | string) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));
}

function formatDate(value: string | null) {
    if (!value) return '-';

    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getPaymentLabel(method: string) {
    const labels: Record<string, string> = {
        cash: 'Tunai',
        qris: 'QRIS',
        transfer: 'Transfer',
    };

    return labels[method] ?? method;
}

function getStatusStyle(status: string) {
    const styles: Record<string, string> = {
        paid: 'bg-green-100 text-green-700',
        pending: 'bg-amber-100 text-amber-700',
        cancelled: 'bg-red-100 text-red-700',
    };

    return styles[status] ?? 'bg-gray-100 text-gray-600';
}

function getStatusLabel(status: string) {
    const labels: Record<string, string> = {
        paid: 'Lunas',
        pending: 'Pending',
        cancelled: 'Dibatalkan',
    };

    return labels[status] ?? status;
}

export default function TransactionIndex({
    transactions,
    filters,
}: TransactionPageProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [paymentMethod, setPaymentMethod] = useState(
        filters.payment_method ?? '',
    );
    const [startDate, setStartDate] = useState(
        filters.start_date ?? '',
    );
    const [endDate, setEndDate] = useState(
        filters.end_date ?? '',
    );

    const handleFilter = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        router.get(
            '/transactions',
            {
                search,
                payment_method: paymentMethod,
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

    const handleReset = () => {
        setSearch('');
        setPaymentMethod('');
        setStartDate('');
        setEndDate('');

        router.get(
            '/transactions',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return (
        <EsCemilLayout title="Riwayat Transaksi">
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Riwayat Transaksi
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Lihat dan cari seluruh catatan transaksi.
                    </p>
                </div>

                {/* Ringkasan */}
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">
                    <p className="text-sm font-medium text-orange-700">
                        Total Transaksi
                    </p>
                    <p className="mt-1 text-2xl font-bold text-orange-600">
                        {transactions.total}
                    </p>
                    <p className="mt-1 text-xs text-orange-700">
                        Transaksi sesuai filter yang dipilih
                    </p>
                </div>

                {/* Filter */}
                <form
                    onSubmit={handleFilter}
                    className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                    <div className="flex items-center justify-between">
                        <h2 className="font-bold text-gray-900">
                            Filter Transaksi
                        </h2>

                        <button
                            type="button"
                            onClick={handleReset}
                            className="flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-orange-600"
                        >
                            <RotateCcw size={15} />
                            Reset
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <div className="xl:col-span-2">
                            <label
                                htmlFor="search"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Cari Nomor Invoice
                            </label>

                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    id="search"
                                    type="text"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Masukkan nomor invoice..."
                                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="payment-method"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Metode Pembayaran
                            </label>

                            <select
                                id="payment-method"
                                value={paymentMethod}
                                onChange={(event) =>
                                    setPaymentMethod(event.target.value)
                                }
                                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                            >
                                <option value="">Semua Metode</option>
                                <option value="cash">Tunai</option>
                                <option value="qris">QRIS</option>
                                <option value="transfer">Transfer</option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="start-date"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Tanggal Mulai
                            </label>
                            <input
                                id="start-date"
                                type="date"
                                value={startDate}
                                onChange={(event) =>
                                    setStartDate(event.target.value)
                                }
                                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="end-date"
                                className="mb-2 block text-sm font-medium text-gray-700"
                            >
                                Tanggal Akhir
                            </label>
                            <input
                                id="end-date"
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(event) =>
                                    setEndDate(event.target.value)
                                }
                                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end border-t border-gray-100 pt-4">
                        <button
                            type="submit"
                            className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                            <Search size={16} />
                            Terapkan Filter
                        </button>
                    </div>
                </form>

                {/* Tabel transaksi */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-5">
                        <h2 className="font-bold text-gray-900">
                            Daftar Transaksi
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Menampilkan {transactions.from ?? 0}–{transactions.to ?? 0}
                            {' '}dari {transactions.total} transaksi
                        </p>
                    </div>

                    {transactions.data.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <CalendarDays
                                size={40}
                                className="mx-auto text-gray-300"
                            />
                            <p className="mt-3 font-semibold text-gray-700">
                                Belum ada transaksi ditemukan
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                Coba ubah kata kunci atau filter pencarian.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left text-sm">
                                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                        <tr>
                                            <th className="px-5 py-4">
                                                No. Invoice
                                            </th>
                                            <th className="px-5 py-4">
                                                Tanggal
                                            </th>
                                            <th className="px-5 py-4">
                                                Kasir
                                            </th>
                                            <th className="px-5 py-4">
                                                Pembayaran
                                            </th>
                                            <th className="px-5 py-4">
                                                Total
                                            </th>
                                            <th className="px-5 py-4">
                                                Status
                                            </th>
                                            <th className="px-5 py-4 text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {transactions.data.map((transaction) => (
                                            <tr
                                                key={transaction.id}
                                                className="transition hover:bg-orange-50/40"
                                            >
                                                <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">
                                                    {transaction.invoice_number}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                                    {formatDate(
                                                        transaction.paid_at ??
                                                            transaction.created_at,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {transaction.user?.name ?? '-'}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {getPaymentLabel(
                                                        transaction.payment_method,
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-800">
                                                    {formatRupiah(
                                                        transaction.total,
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(transaction.payment_status)}`}
                                                    >
                                                        {getStatusLabel(
                                                            transaction.payment_status,
                                                        )}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-center">
                                                    <Link
                                                        href={`/transactions/${transaction.id}`}
                                                        className="inline-flex items-center gap-2 rounded-lg border border-orange-200 px-3 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                                                    >
                                                        <Eye size={15} />
                                                        Detail
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
                                <p className="text-sm text-gray-500">
                                    Halaman {transactions.current_page} dari{' '}
                                    {transactions.last_page}
                                </p>

                                <div className="flex flex-wrap gap-1">
                                    {transactions.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url ?? '#'}
                                            preserveScroll
                                            onClick={(event) => {
                                                if (!link.url) {
                                                    event.preventDefault();
                                                }
                                            }}
                                            className={`rounded-lg px-3 py-2 text-sm transition ${
                                                link.active
                                                    ? 'bg-orange-500 font-semibold text-white'
                                                    : link.url
                                                      ? 'border border-gray-200 text-gray-600 hover:border-orange-300 hover:bg-orange-50'
                                                      : 'cursor-not-allowed text-gray-300'
                                            }`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </EsCemilLayout>
    );
}
