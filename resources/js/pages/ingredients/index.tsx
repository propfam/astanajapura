import { Head, Link, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    Search,
    Package,
    AlertTriangle,
    CheckCircle,
    Pencil,
    Plus,
    ArrowDownToLine,
    ClipboardList,
} from 'lucide-react';
import { useState } from 'react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
    current_stock: string | number;
    minimum_stock: string | number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    ingredients: {
        data: Ingredient[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search?: string;
    };
}

export default function IngredientIndex({
    ingredients,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const submitSearch = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/ingredients',
            { search },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const formatStock = (value: string | number) => {
        return Number(value).toLocaleString('id-ID', {
            maximumFractionDigits: 3,
        });
    };

    const lowStockCount = ingredients.data.filter(
        (item) =>
            Number(item.current_stock) <= Number(item.minimum_stock),
    ).length;

    return (
        <>
            <Head title="Manajemen Stok" />

            <div className="space-y-6">

                {/* HEADER */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Manajemen Stok
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Pantau persediaan bahan baku Es Cemil.
                    </p>
                </div>

                {/* RINGKASAN */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                                <Package size={24} />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Jenis Bahan
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {ingredients.total}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-red-50 p-3 text-red-500">
                                <AlertTriangle size={24} />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Stok Menipis (Halaman Ini)
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {lowStockCount}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* DAFTAR BAHAN */}
                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">

                    <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Daftar Bahan Baku
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Semua bahan baku yang terdaftar dalam sistem.
                                </p>
                            </div>

                            <Link
                                href="/admin/ingredients/create"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                            >
                                <Plus size={18} />
                                Tambah Bahan
                            </Link>

                            <Link
                                href="/admin/inventory-movements"
                                className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                            >
                                <ClipboardList size={18} />
                                Riwayat Stok
                            </Link>
                        </div>

                        <form
                            onSubmit={submitSearch}
                            className="flex gap-2"
                        >
                            <div className="relative flex-1">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-3 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari bahan baku..."
                                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                                />
                            </div>

                            <button
                                type="submit"
                                className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                            >
                                Cari
                            </button>
                        </form>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-orange-50/70">
                                <tr className="text-sm text-gray-700">
                                    <th className="px-5 py-4">Nama Bahan</th>
                                    <th className="px-5 py-4">Satuan</th>
                                    <th className="px-5 py-4">Stok Tersedia</th>
                                    <th className="px-5 py-4">Stok Minimum</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-center">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {ingredients.data.length > 0 ? (
                                    ingredients.data.map((item) => {
                                        const isLow =
                                            Number(item.current_stock) <=
                                            Number(item.minimum_stock);

                                        return (
                                            <tr
                                                key={item.id}
                                                className="text-sm hover:bg-orange-50/30"
                                            >
                                                <td className="px-5 py-4 font-semibold text-gray-900">
                                                    {item.name}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {item.unit}
                                                </td>

                                                <td className="px-5 py-4 font-medium text-gray-800">
                                                    {formatStock(item.current_stock)}
                                                </td>

                                                <td className="px-5 py-4 text-gray-600">
                                                    {formatStock(item.minimum_stock)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {isLow ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600">
                                                            <AlertTriangle size={13} />
                                                            Menipis
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                                                            <CheckCircle size={13} />
                                                            Aman
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Link
                                                            href={`/admin/ingredients/${item.id}/stock-in`}
                                                            className="inline-flex rounded-xl border border-green-200 p-2 text-green-600 hover:bg-green-50"
                                                            title="Stok Masuk"
                                                        >
                                                            <ArrowDownToLine size={17} />
                                                        </Link>

                                                        <Link
                                                            href={`/admin/ingredients/${item.id}/adjustment`}
                                                            className="inline-flex rounded-xl border border-blue-200 p-2 text-blue-600 hover:bg-blue-50"
                                                            title="Penyesuaian Stok"
                                                        >
                                                            <ClipboardList size={17} />
                                                        </Link>

                                                        <Link
                                                            href={`/admin/ingredients/${item.id}/edit`}
                                                            className="inline-flex rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                                                            title="Edit bahan"
                                                        >
                                                            <Pencil size={17} />
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-12 text-center text-gray-500"
                                        >
                                            <Package
                                                size={36}
                                                className="mx-auto mb-3 text-gray-300"
                                            />
                                            Belum ada data bahan baku.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="flex flex-col gap-3 border-t border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-gray-500">
                            Halaman {ingredients.current_page} dari{' '}
                            {ingredients.last_page} ({ingredients.total} bahan)
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {ingredients.links.map((link, index) => (
                                <button
                                    key={index}
                                    disabled={!link.url}
                                    onClick={() =>
                                        link.url &&
                                        router.visit(link.url, {
                                            preserveScroll: true,
                                        })
                                    }
                                    className={`rounded-lg border px-3 py-2 text-sm ${
                                        link.active
                                            ? 'border-orange-500 bg-orange-500 text-white'
                                            : 'border-gray-200 bg-white text-gray-600 hover:bg-orange-50'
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
        </>
    );
}

IngredientIndex.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Manajemen Stok">{page}</EsCemilLayout>
);
