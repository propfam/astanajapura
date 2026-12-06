import { Head, Link, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    Plus,
    Layers,
    Power,
    Pencil,
} from 'lucide-react';

interface Topping {
    id: number;
    name: string;
    extra_price: string;
    is_active: boolean;
}

interface PaginatedToppings {
    data: Topping[];
    current_page: number;
    last_page: number;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

interface Props {
    toppings: PaginatedToppings;
}

export default function Index({ toppings }: Props) {
    const activeCount = toppings.data.filter(
        (item) => item.is_active
    ).length;

    const formatPrice = (price: string) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(price));

    const toggleStatus = (topping: Topping) => {
        if (!confirm(
            `Ubah status topping ${topping.name}?`
        )) return;

        router.patch(
            `/admin/toppings/${topping.id}/toggle-status`
        );
    };

    return (
        <EsCemilLayout title="Manajemen Topping">
            <Head title="Manajemen Topping" />

            <div className="space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Manajemen Topping
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Kelola topping dan harga tambahan Es Cemil.
                        </p>
                    </div>

                    <Link
                        href="/admin/toppings/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                    >
                        <Plus size={18} />
                        Tambah Topping
                    </Link>
                </div>

                {/* Statistics */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Total Topping
                            </p>
                            <Layers className="text-orange-500" />
                        </div>

                        <h2 className="mt-4 text-3xl font-bold">
                            {toppings.total}
                        </h2>

                        <p className="mt-1 text-xs text-gray-400">
                            Seluruh topping terdaftar
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Topping Aktif
                            </p>
                            <Power className="text-green-500" />
                        </div>

                        <h2 className="mt-4 text-3xl font-bold">
                            {activeCount}
                        </h2>

                        <p className="mt-1 text-xs text-gray-400">
                            Topping yang tersedia
                        </p>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-5">
                        <h2 className="font-bold text-gray-900">
                            Daftar Topping
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Semua topping yang terdaftar dalam sistem.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-[#FFF9F3] text-gray-600">
                                <tr>
                                    <th className="px-6 py-4 text-left">
                                        Nama Topping
                                    </th>
                                    <th className="px-6 py-4 text-left">
                                        Harga Tambahan
                                    </th>
                                    <th className="px-6 py-4 text-left">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {toppings.data.length > 0 ? (
                                    toppings.data.map((topping) => (
                                        <tr key={topping.id}>
                                            <td className="px-6 py-5 font-semibold text-gray-900">
                                                {topping.name}
                                            </td>

                                            <td className="px-6 py-5 text-gray-600">
                                                {formatPrice(topping.extra_price)}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    topping.is_active
                                                        ? 'bg-green-50 text-green-600'
                                                        : 'bg-red-50 text-red-600'
                                                }`}>
                                                    {topping.is_active
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/admin/toppings/${topping.id}/edit`}
                                                        className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
                                                        title="Edit topping"
                                                    >
                                                        <Pencil size={17} />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => toggleStatus(topping)}
                                                        className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50"
                                                        title="Ubah status"
                                                    >
                                                        <Power size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-6 py-12 text-center text-gray-400"
                                        >
                                            Belum ada topping terdaftar.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center">
                        <p className="text-sm text-gray-500">
                            Halaman {toppings.current_page} dari {toppings.last_page}
                            {' '}({toppings.total} topping)
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {toppings.links.map((link, index) => (
                                <button
                                    key={index}
                                    disabled={!link.url}
                                    onClick={() => link.url && router.visit(link.url)}
                                    className={`rounded-lg border px-3 py-2 text-sm ${
                                        link.active
                                            ? 'border-orange-500 bg-orange-500 text-white'
                                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                                    } disabled:cursor-not-allowed disabled:opacity-40`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </EsCemilLayout>
    );
}
