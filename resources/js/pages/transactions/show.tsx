
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Receipt,
    UserRound,
    CreditCard,
} from 'lucide-react';

interface TransactionTopping {
    id: number;
    topping_name: string;
    portion_level: string;
    quantity_used: number | string;
    price: number | string;
}

interface TransactionItem {
    id: number;
    product_name: string;
    variant_name: string;
    quantity: number;
    unit_price: number | string;
    subtotal: number | string;
    notes: string | null;
    toppings: TransactionTopping[];
}

interface Transaction {
    id: number;
    invoice_number: string;
    total: number | string;
    cash_received: number | string | null;
    change_amount: number | string | null;
    payment_method: string;
    payment_status: string;
    paid_at: string | null;
    created_at: string;
    user: {
        id: number;
        name: string;
    } | null;
    items: TransactionItem[];
}

interface TransactionShowProps {
    transaction: Transaction;
}

function formatRupiah(value: number | string | null) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value ?? 0));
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

function paymentLabel(method: string) {
    const labels: Record<string, string> = {
        cash: 'Tunai',
        qris: 'QRIS',
        transfer: 'Transfer',
    };

    return labels[method] ?? method;
}

export default function TransactionShow({
    transaction,
}: TransactionShowProps) {
    const isCash = transaction.payment_method === 'cash';

    return (
        <EsCemilLayout title="Detail Transaksi">
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            href="/transactions"
                            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-orange-600"
                        >
                            <ArrowLeft size={16} />
                            Kembali ke Riwayat Transaksi
                        </Link>

                        <h1 className="text-2xl font-bold text-gray-900">
                            Detail Transaksi
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Informasi lengkap transaksi penjualan.
                        </p>
                    </div>

                    <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                        {transaction.payment_status === 'paid'
                            ? 'Lunas'
                            : transaction.payment_status === 'pending'
                              ? 'Pending'
                              : 'Dibatalkan'}
                    </span>
                </div>

                {/* Informasi transaksi */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Receipt size={17} />
                            Nomor Invoice
                        </div>
                        <p className="mt-2 break-all font-bold text-gray-900">
                            {transaction.invoice_number}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <CalendarDays size={17} />
                            Tanggal Transaksi
                        </div>
                        <p className="mt-2 font-semibold text-gray-900">
                            {formatDate(
                                transaction.paid_at ?? transaction.created_at,
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <UserRound size={17} />
                            Kasir
                        </div>
                        <p className="mt-2 font-semibold text-gray-900">
                            {transaction.user?.name ?? '-'}
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <CreditCard size={17} />
                            Metode Pembayaran
                        </div>
                        <p className="mt-2 font-semibold text-gray-900">
                            {paymentLabel(transaction.payment_method)}
                        </p>
                    </div>
                </div>

                {/* Daftar item */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-5">
                        <h2 className="font-bold text-gray-900">
                            Detail Produk
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Daftar produk yang dibeli dalam transaksi ini.
                        </p>
                    </div>

                    {transaction.items.length === 0 ? (
                        <div className="p-10 text-center text-sm text-gray-500">
                            Tidak ada item transaksi.
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {transaction.items.map((item) => (
                                <div key={item.id} className="p-5">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">
                                                {item.product_name}
                                            </h3>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Varian: {item.variant_name}
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500">
                                                {item.quantity} ×{' '}
                                                {formatRupiah(item.unit_price)}
                                            </p>
                                        </div>

                                        <p className="font-bold text-gray-900">
                                            {formatRupiah(item.subtotal)}
                                        </p>
                                    </div>

                                    {item.toppings.length > 0 && (
                                        <div className="mt-4 rounded-lg bg-orange-50 p-4">
                                            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-orange-700">
                                                Topping
                                            </p>

                                            <div className="space-y-2">
                                                {item.toppings.map((topping) => (
                                                    <div
                                                        key={topping.id}
                                                        className="flex flex-wrap justify-between gap-2 text-sm"
                                                    >
                                                        <span className="text-gray-700">
                                                            {topping.topping_name}
                                                            {' '}({topping.portion_level})
                                                        </span>
                                                        <span className="font-medium text-gray-800">
                                                            {formatRupiah(topping.price)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {item.notes && (
                                        <div className="mt-3 rounded-lg border border-gray-200 p-3">
                                            <p className="text-xs font-semibold text-gray-500">
                                                Catatan
                                            </p>
                                            <p className="mt-1 text-sm text-gray-700">
                                                {item.notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Rincian pembayaran */}
                <div className="flex justify-end">
                    <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 font-bold text-gray-900">
                            Rincian Pembayaran
                        </h2>

                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between gap-4 text-gray-600">
                                <span>Metode Pembayaran</span>
                                <span className="font-medium text-gray-900">
                                    {paymentLabel(transaction.payment_method)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 text-gray-600">
                                <span>Status</span>
                                <span className="font-medium text-gray-900">
                                    {transaction.payment_status === 'paid'
                                        ? 'Lunas'
                                        : transaction.payment_status === 'pending'
                                          ? 'Pending'
                                          : 'Dibatalkan'}
                                </span>
                            </div>

                            <div className="border-t border-dashed border-gray-200 pt-3">
                                <div className="flex justify-between gap-4">
                                    <span className="font-bold text-gray-900">
                                        Total
                                    </span>
                                    <span className="text-lg font-bold text-orange-600">
                                        {formatRupiah(transaction.total)}
                                    </span>
                                </div>
                            </div>

                            {isCash && (
                                <>
                                    <div className="flex justify-between gap-4 text-gray-600">
                                        <span>Uang Diterima</span>
                                        <span className="font-medium text-gray-900">
                                            {transaction.cash_received !== null
                                                ? formatRupiah(transaction.cash_received)
                                                : '-'}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-4 text-gray-600">
                                        <span>Kembalian</span>
                                        <span className="font-semibold text-green-600">
                                            {transaction.change_amount !== null
                                                ? formatRupiah(transaction.change_amount)
                                                : '-'}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </EsCemilLayout>
    );
}
