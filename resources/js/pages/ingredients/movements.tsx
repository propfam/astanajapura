
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    ArrowDownLeft,
    ArrowLeft,
    ArrowUpRight,
    ClipboardList,
    Filter,
} from 'lucide-react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
}

interface User {
    id: number;
    name: string;
}

interface Movement {
    id: number;
    ingredient_id: number;
    movement_type: string;
    quantity: string | number;
    balance_before: string | number;
    balance_after: string | number;
    description: string | null;
    created_at: string;
    ingredient: Ingredient | null;
    user: User | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedMovements {
    data: Movement[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface Props {
    movements: PaginatedMovements;
    ingredients: Ingredient[];
    filters: {
        ingredient_id?: string | null;
        movement_type?: string | null;
    };
}

function formatNumber(value: string | number) {
    return new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: 3,
    }).format(Number(value));
}

function formatDate(value: string) {
    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function movementLabel(type: string) {
    switch (type) {
        case 'in':
            return 'Stok Masuk';
        case 'out':
            return 'Stok Keluar';
        case 'adjustment':
            return 'Penyesuaian Stok';
        default:
            return type;
    }
}

function movementColor(type: string) {
    switch (type) {
        case 'in':
            return 'bg-green-50 text-green-700';
        case 'out':
            return 'bg-red-50 text-red-700';
        case 'adjustment':
            return 'bg-blue-50 text-blue-700';
        default:
            return 'bg-gray-100 text-gray-700';
    }
}

export default function Movements({
    movements,
    ingredients,
    filters,
}: Props) {
    const [ingredientId, setIngredientId] = useState(
        filters.ingredient_id ?? '',
    );

    const [movementType, setMovementType] = useState(
        filters.movement_type ?? '',
    );

    function applyFilter() {
        router.get(
            '/admin/inventory-movements',
            {
                ingredient_id: ingredientId || undefined,
                movement_type: movementType || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    }

    function resetFilter() {
        setIngredientId('');
        setMovementType('');

        router.get('/admin/inventory-movements');
    }

    return (
        <>
            <Head title="Riwayat Pergerakan Stok" />

            <div className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Link
                        href="/admin/ingredients"
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Riwayat Pergerakan Stok
                        </h1>
                        <p className="text-sm text-gray-500">
                            Pantau seluruh perubahan persediaan bahan baku.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <ClipboardList size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Riwayat
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {movements.total}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Filter size={23} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">
                                    Jumlah Bahan Terdaftar
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {ingredients.length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <div className="mb-4">
                        <h2 className="font-semibold text-gray-900">
                            Filter Riwayat
                        </h2>
                        <p className="text-sm text-gray-500">
                            Cari riwayat berdasarkan bahan dan jenis pergerakan.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <select
                            value={ingredientId}
                            onChange={(e) => setIngredientId(e.target.value)}
                            className="h-11 rounded-xl border border-gray-200 px-3 text-sm focus:border-orange-500 focus:outline-none"
                        >
                            <option value="">Semua Bahan</option>
                            {ingredients.map((ingredient) => (
                                <option
                                    key={ingredient.id}
                                    value={ingredient.id}
                                >
                                    {ingredient.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={movementType}
                            onChange={(e) => setMovementType(e.target.value)}
                            className="h-11 rounded-xl border border-gray-200 px-3 text-sm focus:border-orange-500 focus:outline-none"
                        >
                            <option value="">Semua Jenis Pergerakan</option>
                            <option value="in">Stok Masuk</option>
                            <option value="out">Stok Keluar</option>
                            <option value="adjustment">
                                Penyesuaian Stok
                            </option>
                        </select>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={applyFilter}
                                className="h-11 flex-1 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
                            >
                                Terapkan
                            </button>

                            <button
                                type="button"
                                onClick={resetFilter}
                                className="h-11 rounded-xl border border-gray-200 px-4 text-sm text-gray-600 transition hover:bg-gray-50"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
                    <div className="border-b border-orange-50 px-5 py-4">
                        <h2 className="font-semibold text-gray-900">
                            Daftar Pergerakan Stok
                        </h2>
                        <p className="text-sm text-gray-500">
                            Riwayat perubahan stok bahan baku.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">
                            <thead className="bg-orange-50/70 text-gray-700">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Tanggal
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Nama Bahan
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Jenis
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Jumlah
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Saldo Sebelum
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Saldo Sesudah
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Pengguna
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Keterangan
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {movements.data.length > 0 ? (
                                    movements.data.map((movement) => (
                                        <tr
                                            key={movement.id}
                                            className="transition hover:bg-orange-50/30"
                                        >
                                            <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                                {formatDate(movement.created_at)}
                                            </td>

                                            <td className="px-5 py-4 font-semibold text-gray-900">
                                                {movement.ingredient?.name ?? '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${movementColor(movement.movement_type)}`}
                                                >
                                                    {movementLabel(movement.movement_type)}
                                                </span>
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                                                {formatNumber(movement.quantity)}{' '}
                                                {movement.ingredient?.unit ?? ''}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                                {formatNumber(movement.balance_before)}{' '}
                                                {movement.ingredient?.unit ?? ''}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                                                {formatNumber(movement.balance_after)}{' '}
                                                {movement.ingredient?.unit ?? ''}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {movement.user?.name ?? 'Sistem'}
                                            </td>

                                            <td className="max-w-xs px-5 py-4 text-gray-600">
                                                {movement.description || '-'}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-5 py-12 text-center"
                                        >
                                            <ClipboardList
                                                size={36}
                                                className="mx-auto mb-3 text-gray-300"
                                            />
                                            <p className="font-medium text-gray-700">
                                                Belum ada riwayat pergerakan stok.
                                            </p>
                                            <p className="mt-1 text-sm text-gray-500">
                                                Riwayat akan muncul setelah ada
                                                perubahan persediaan.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-gray-500">
                            Menampilkan {movements.from ?? 0}–{movements.to ?? 0}{' '}
                            dari {movements.total} riwayat
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {movements.links.map((link, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() =>
                                        link.url &&
                                        router.visit(link.url, {
                                            preserveScroll: true,
                                        })
                                    }
                                    className={`min-w-9 rounded-lg px-3 py-2 text-sm ${
                                        link.active
                                            ? 'bg-orange-500 font-semibold text-white'
                                            : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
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

Movements.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Riwayat Pergerakan Stok">
        {page}
    </EsCemilLayout>
);
