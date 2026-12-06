
import { Head, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { useState } from 'react';
import {
    CalendarDays,
    Wallet,
    ShoppingBag,
    Receipt,
    TrendingUp,
    TrendingDown,
    Search,
    RotateCcw,
    CreditCard,
    Banknote,
    Trophy,
    ChartColumnIncreasing,
} from 'lucide-react';

type Filters = {
    start_date: string;
    end_date: string;
};

type Summary = {
    total_sales: number;
    total_expenses: number;
    sales_minus_expenses: number;
    total_transactions: number;
    total_products_sold: number;
};

type SalesChartItem = {
    date: string;
    total: number;
};

type PaymentBreakdownItem = {
    method: string;
    total_transactions: number;
    total_amount: number;
};

type ExpenseBreakdownItem = {
    category: string;
    total_records: number;
    total_amount: number;
};

type TopProductItem = {
    product_name: string;
    variant_name: string;
    total_quantity: number;
    total_sales: number;
};

type Props = {
    filters: Filters;
    summary: Summary;
    sales_chart: SalesChartItem[];
    payment_breakdown: PaymentBreakdownItem[];
    expense_breakdown: ExpenseBreakdownItem[];
    top_products: TopProductItem[];
};

const formatRupiah = (value: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
    });

const formatPaymentMethod = (method: string) => {
    const methods: Record<string, string> = {
        cash: 'Tunai',
        qris: 'QRIS',
        transfer: 'Transfer',
    };

    return methods[method] ?? method;
};

export default function ReportIndex({
    filters,
    summary,
    sales_chart,
    payment_breakdown,
    expense_breakdown,
    top_products,
}: Props) {
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/reports',
            {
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
        setStartDate('');
        setEndDate('');

        router.get(
            '/admin/reports',
            {},
            {
                preserveState: false,
                preserveScroll: false,
            },
        );
    };

    const maxSales = Math.max(
        ...sales_chart.map((item) => Number(item.total)),
        1,
    );

    const maxExpense = Math.max(
        ...expense_breakdown.map((item) => Number(item.total_amount)),
        1,
    );

    return (
        <EsCemilLayout>
            <Head title="Laporan" />

            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Laporan
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Pantau penjualan, pengeluaran, dan performa usaha Es
                        Cemil.
                    </p>
                </div>

                {/* Filter Periode */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">
                            Filter Periode Laporan
                        </h2>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-2 text-sm text-slate-500 transition hover:text-orange-600"
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>
                    </div>

                    <form onSubmit={applyFilters}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Tanggal Mulai
                                </label>

                                <div className="relative">
                                    <CalendarDays
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="date"
                                        value={startDate}
                                        max={endDate || undefined}
                                        onChange={(e) =>
                                            setStartDate(e.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Tanggal Akhir
                                </label>

                                <div className="relative">
                                    <CalendarDays
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="date"
                                        value={endDate}
                                        min={startDate || undefined}
                                        onChange={(e) =>
                                            setEndDate(e.target.value)
                                        }
                                        className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>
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

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-xl border border-orange-200 bg-orange-50 p-5">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-white p-3 text-orange-600">
                                <Wallet size={25} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-orange-700">
                                    Total Penjualan
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-orange-600">
                                    {formatRupiah(summary.total_sales)}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-white p-3 text-red-600">
                                <TrendingDown size={25} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-red-700">
                                    Total Pengeluaran
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-red-600">
                                    {formatRupiah(summary.total_expenses)}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-white p-3 text-blue-600">
                                <TrendingUp size={25} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-blue-700">
                                    Selisih Penjualan - Pengeluaran
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-blue-600">
                                    {formatRupiah(
                                        summary.sales_minus_expenses,
                                    )}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                                <Receipt size={25} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Transaksi Lunas
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-slate-900">
                                    {summary.total_transactions.toLocaleString(
                                        'id-ID',
                                    )}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                                <ShoppingBag size={25} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Produk Terjual
                                </p>
                                <h2 className="mt-1 text-xl font-bold text-slate-900">
                                    {summary.total_products_sold.toLocaleString(
                                        'id-ID',
                                    )}
                                </h2>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Grafik Penjualan */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                            <ChartColumnIncreasing size={21} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Grafik Penjualan Harian
                            </h2>
                            <p className="text-sm text-slate-500">
                                Total penjualan setiap tanggal dalam periode
                                terpilih
                            </p>
                        </div>
                    </div>

                    {sales_chart.length > 0 ? (
                        <div className="overflow-x-auto">
                            <div className="flex min-h-64 min-w-max items-end gap-4 border-b border-slate-200 px-2 pt-8">
                                {sales_chart.map((item) => {
                                    const height = Math.max(
                                        (Number(item.total) / maxSales) * 190,
                                        8,
                                    );

                                    return (
                                        <div
                                            key={item.date}
                                            className="flex w-20 flex-col items-center justify-end gap-2"
                                        >
                                            <span className="text-center text-xs font-medium text-slate-600">
                                                {formatRupiah(item.total)}
                                            </span>

                                            <div
                                                className="w-10 rounded-t-lg bg-orange-500 transition hover:bg-orange-600"
                                                style={{
                                                    height: `${height}px`,
                                                }}
                                                title={`${formatDate(item.date)}: ${formatRupiah(item.total)}`}
                                            />

                                            <span className="pb-2 text-xs text-slate-500">
                                                {formatDate(item.date)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <div className="py-14 text-center">
                            <ChartColumnIncreasing
                                size={36}
                                className="mx-auto text-slate-300"
                            />
                            <p className="mt-3 font-medium text-slate-700">
                                Belum Ada Data Penjualan
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Tidak ada transaksi lunas dalam periode ini.
                            </p>
                        </div>
                    )}
                </div>

                {/* Pembayaran dan Pengeluaran */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    {/* Metode Pembayaran */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                                <CreditCard size={21} />
                            </div>
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Metode Pembayaran
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Ringkasan transaksi berdasarkan metode
                                    pembayaran
                                </p>
                            </div>
                        </div>

                        {payment_breakdown.length > 0 ? (
                            <div className="space-y-4">
                                {payment_breakdown.map((item) => (
                                    <div
                                        key={item.method}
                                        className="rounded-lg border border-slate-100 p-4"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                                                    <Banknote size={19} />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-800">
                                                        {formatPaymentMethod(
                                                            item.method,
                                                        )}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {
                                                            item.total_transactions
                                                        }{' '}
                                                        transaksi
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="text-right text-sm font-bold text-slate-900">
                                                {formatRupiah(
                                                    item.total_amount,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-10 text-center text-sm text-slate-500">
                                Belum ada data pembayaran.
                            </p>
                        )}
                    </div>

                    {/* Pengeluaran per Kategori */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-lg bg-red-50 p-2 text-red-600">
                                <Wallet size={21} />
                            </div>
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Pengeluaran per Kategori
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Rincian pengeluaran berdasarkan kategori
                                </p>
                            </div>
                        </div>

                        {expense_breakdown.length > 0 ? (
                            <div className="space-y-5">
                                {expense_breakdown.map((item) => (
                                    <div key={item.category}>
                                        <div className="mb-2 flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-medium text-slate-800">
                                                    {item.category}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {item.total_records} catatan
                                                </p>
                                            </div>

                                            <p className="text-sm font-semibold text-slate-900">
                                                {formatRupiah(
                                                    item.total_amount,
                                                )}
                                            </p>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-orange-500"
                                                style={{
                                                    width: `${(Number(item.total_amount) / maxExpense) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="py-10 text-center text-sm text-slate-500">
                                Belum ada data pengeluaran.
                            </p>
                        )}
                    </div>
                </div>

                {/* Produk Terlaris */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center gap-3 border-b border-slate-100 p-6">
                        <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                            <Trophy size={21} />
                        </div>
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                10 Produk Terlaris
                            </h2>
                            <p className="text-sm text-slate-500">
                                Produk dan varian berdasarkan jumlah terjual
                            </p>
                        </div>
                    </div>

                    {top_products.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left text-sm">
                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4">No.</th>
                                        <th className="px-6 py-4">Produk</th>
                                        <th className="px-6 py-4">Varian</th>
                                        <th className="px-6 py-4 text-right">
                                            Terjual
                                        </th>
                                        <th className="px-6 py-4 text-right">
                                            Total Penjualan
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {top_products.map((item, index) => (
                                        <tr
                                            key={`${item.product_name}-${item.variant_name}`}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-6 py-4 text-slate-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {item.product_name}
                                            </td>

                                            <td className="px-6 py-4 text-slate-600">
                                                {item.variant_name}
                                            </td>

                                            <td className="px-6 py-4 text-right font-semibold text-slate-800">
                                                {item.total_quantity.toLocaleString(
                                                    'id-ID',
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-slate-900">
                                                {formatRupiah(item.total_sales)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-14 text-center">
                            <Trophy
                                size={36}
                                className="mx-auto text-slate-300"
                            />
                            <p className="mt-3 font-medium text-slate-700">
                                Belum Ada Data Produk
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Belum ada produk terjual dalam periode ini.
                            </p>
                        </div>
                    )}
                </div>

                {/* Catatan */}
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
                    <p className="text-sm font-semibold text-blue-800">
                        Catatan Laporan
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-blue-700">
                        Nilai selisih merupakan hasil pengurangan total
                        penjualan dengan total pengeluaran yang tercatat.
                        Angka ini belum merupakan laba bersih karena belum
                        memperhitungkan HPP bahan baku dan biaya lain yang
                        belum dicatat.
                    </p>
                </div>
            </div>
        </EsCemilLayout>
    );
}
