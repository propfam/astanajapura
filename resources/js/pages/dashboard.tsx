import { Head } from '@inertiajs/react';
import {
    Wallet,
    ReceiptText,
    ShoppingBag,
    AlertTriangle,
    TrendingUp,
    Clock,
    Package,
} from 'lucide-react';

import { dashboard } from '@/routes';

interface DashboardProps {
    stats: {
        salesToday: number;
        transactionsToday: number;
        productsSoldToday: number;
        lowStockCount: number;
    };
    salesChart: {
        date: string;
        total: number;
    }[];
    lowStockIngredients: {
        id: number;
        name: string;
        unit: string;
        current_stock: number | string;
        minimum_stock: number | string;
    }[];
    recentTransactions: {
        id: number;
        invoice_number: string;
        total: number | string;
        payment_method: string;
        paid_at: string;
        user: {
            name: string;
        } | null;
    }[];
}

const currency = (value: number) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);

function StatCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string;
    value: string;
    description: string;
    icon: typeof Wallet;
}) {
    return (
        <div className="rounded-xl border bg-white p-5 shadow-sm dark:bg-card">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                    {title}
                </p>
                <div className="rounded-lg bg-orange-50 p-2 text-orange-600 dark:bg-orange-950">
                    <Icon size={20} />
                </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight">
                {value}
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
                {description}
            </p>
        </div>
    );
}

export default function Dashboard({
    stats,
    salesChart,
    lowStockIngredients,
    recentTransactions,
}: DashboardProps) {
    const maxSales = Math.max(
        ...salesChart.map((item) => item.total),
        1,
    );

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Selamat datang di Cemil.in POS.
                        Berikut ringkasan aktivitas hari ini.
                    </p>
                </div>

                {/* Statistics */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Penjualan Hari Ini"
                        value={currency(stats.salesToday)}
                        description="Total pembayaran berhasil"
                        icon={Wallet}
                    />

                    <StatCard
                        title="Transaksi Hari Ini"
                        value={stats.transactionsToday.toLocaleString('id-ID')}
                        description="Transaksi berstatus lunas"
                        icon={ReceiptText}
                    />

                    <StatCard
                        title="Produk Terjual"
                        value={stats.productsSoldToday.toLocaleString('id-ID')}
                        description="Total kuantitas produk"
                        icon={ShoppingBag}
                    />

                    <StatCard
                        title="Stok Menipis"
                        value={stats.lowStockCount.toLocaleString('id-ID')}
                        description="Bahan baku perlu diperhatikan"
                        icon={AlertTriangle}
                    />
                </div>

                {/* Sales Chart */}
                <div className="rounded-xl border bg-white p-5 shadow-sm dark:bg-card">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-lg bg-orange-50 p-2 text-orange-600 dark:bg-orange-950">
                            <TrendingUp size={20} />
                        </div>

                        <div>
                            <h2 className="font-semibold">
                                Grafik Penjualan
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Performa penjualan 7 hari terakhir
                            </p>
                        </div>
                    </div>

                    <div className="flex h-64 items-end justify-around gap-3 border-b pb-2">
                        {salesChart.map((item) => {
                            const height =
                                item.total > 0
                                    ? Math.max(
                                          (item.total / maxSales) * 100,
                                          4,
                                      )
                                    : 0;

                            return (
                                <div
                                    key={item.date}
                                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                                >
                                    <span className="text-center text-[10px] text-muted-foreground sm:text-xs">
                                        {item.total > 0
                                            ? currency(item.total)
                                            : ''}
                                    </span>

                                    <div
                                        className="w-full max-w-12 rounded-t-md bg-orange-500 transition-all hover:bg-orange-600"
                                        style={{
                                            height: `${height}%`,
                                            minHeight:
                                                item.total > 0 ? '4px' : '0',
                                        }}
                                        title={currency(item.total)}
                                    />

                                    <span className="text-xs text-muted-foreground">
                                        {item.date}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Tables */}
                <div className="grid gap-6 xl:grid-cols-2">
                    {/* Recent Transactions */}
                    <div className="overflow-hidden rounded-xl border bg-white shadow-sm dark:bg-card">
                        <div className="flex items-center gap-3 border-b p-5">
                            <ReceiptText
                                size={20}
                                className="text-orange-600"
                            />
                            <div>
                                <h2 className="font-semibold">
                                    Transaksi Terbaru
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    Lima pembayaran terakhir
                                </p>
                            </div>
                        </div>

                        {recentTransactions.length === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                Belum ada transaksi.
                            </div>
                        ) : (
                            <div className="divide-y">
                                {recentTransactions.map((transaction) => (
                                    <div
                                        key={transaction.id}
                                        className="flex items-center justify-between gap-3 p-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">
                                                {transaction.invoice_number}
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {transaction.user?.name ?? 'Pengguna'}
                                                {' · '}
                                                {new Date(
                                                    transaction.paid_at,
                                                ).toLocaleString('id-ID')}
                                            </p>
                                        </div>

                                        <div className="shrink-0 text-right">
                                            <p className="text-sm font-semibold">
                                                {currency(
                                                    Number(transaction.total),
                                                )}
                                            </p>

                                            <p className="mt-1 text-xs capitalize text-green-600">
                                                {transaction.payment_method}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Low Stock */}
                    <div className="overflow-hidden rounded-xl border bg-white shadow-sm dark:bg-card">
                        <div className="flex items-center gap-3 border-b p-5">
                            <Package
                                size={20}
                                className="text-orange-600"
                            />
                            <div>
                                <h2 className="font-semibold">
                                    Peringatan Stok
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    Bahan baku dengan stok rendah
                                </p>
                            </div>
                        </div>

                        {lowStockIngredients.length === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                <Package
                                    size={32}
                                    className="mx-auto mb-2 opacity-40"
                                />
                                Semua stok dalam kondisi aman.
                            </div>
                        ) : (
                            <div className="divide-y">
                                {lowStockIngredients.map((ingredient) => (
                                    <div
                                        key={ingredient.id}
                                        className="flex items-center justify-between gap-3 p-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium">
                                                {ingredient.name}
                                            </p>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Batas minimum:{' '}
                                                {ingredient.minimum_stock}{' '}
                                                {ingredient.unit}
                                            </p>
                                        </div>

                                        <div className="shrink-0 text-right">
                                            <p className="text-sm font-semibold text-red-600">
                                                {ingredient.current_stock}{' '}
                                                {ingredient.unit}
                                            </p>
                                            <p className="text-xs text-red-500">
                                                Stok rendah
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
