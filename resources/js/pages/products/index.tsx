
import { Head, Link, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    Plus,
    Pencil,
    Package,
    Power,
    Search,
} from 'lucide-react';

interface Variant {
    id: number;
    variant_name: string;
    price: string;
    is_active: boolean;
}

interface Product {
    id: number;
    name: string;
    description: string | null;
    is_active: boolean;
    variants_count: number;
    variants: Variant[];
}

interface PaginatedProducts {
    data: Product[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Props {
    products: PaginatedProducts;
}

const formatRupiah = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value));

export default function ProductIndex({ products }: Props) {
    const toggleStatus = (product: Product) => {
        if (!confirm(
            `Yakin ingin ${product.is_active ? 'menonaktifkan' : 'mengaktifkan'} produk ${product.name}?`
        )) return;

        router.patch(
            `/products/${product.id}/toggle-status`,
            {},
            { preserveScroll: true }
        );
    };

    return (
        <>
            <Head title="Manajemen Produk" />

            <div className="space-y-6">

                {/* Page Heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Manajemen Produk
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Kelola produk dan varian Es Cemil.
                        </p>
                    </div>

                    <Link
                        href="/products/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
                    >
                        <Plus size={19} />
                        Tambah Produk
                    </Link>
                </div>

                {/* Product Summary */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Total Produk
                            </p>
                            <Package className="text-orange-500" />
                        </div>
                        <p className="mt-3 text-3xl font-bold text-gray-900">
                            {products.data.length}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                            Produk pada halaman ini
                        </p>
                    </div>

                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                Produk Aktif
                            </p>
                            <Power className="text-green-600" />
                        </div>
                        <p className="mt-3 text-3xl font-bold text-gray-900">
                            {products.data.filter(p => p.is_active).length}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                            Produk yang tersedia
                        </p>
                    </div>
                </div>

                {/* Product Table */}
                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">

                    <div className="border-b border-gray-100 p-5">
                        <h2 className="font-bold text-gray-900">
                            Daftar Produk
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Semua produk yang terdaftar dalam sistem.
                        </p>
                    </div>

                    {products.data.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <Package
                                size={45}
                                className="mx-auto text-gray-300"
                            />
                            <h3 className="mt-4 font-semibold text-gray-700">
                                Belum ada produk
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                                Mulai dengan menambahkan produk pertama.
                            </p>
                            <Link
                                href="/products/create"
                                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                            >
                                <Plus size={17} />
                                Tambah Produk
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-orange-50/70 text-gray-600">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">
                                            Produk
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Varian
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Rentang Harga
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Status
                                        </th>
                                        <th className="px-6 py-4 text-right font-semibold">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {products.data.map(product => {
                                        const prices = product.variants.map(
                                            v => Number(v.price)
                                        );

                                        const minPrice = prices.length
                                            ? Math.min(...prices)
                                            : 0;

                                        const maxPrice = prices.length
                                            ? Math.max(...prices)
                                            : 0;

                                        return (
                                            <tr
                                                key={product.id}
                                                className="transition hover:bg-orange-50/30"
                                            >
                                                <td className="px-6 py-5">
                                                    <p className="font-semibold text-gray-900">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                                        {product.description || 'Tidak ada deskripsi'}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
                                                        {product.variants_count} varian
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-5 text-gray-700">
                                                    {prices.length
                                                        ? minPrice === maxPrice
                                                            ? formatRupiah(minPrice)
                                                            : `${formatRupiah(minPrice)} - ${formatRupiah(maxPrice)}`
                                                        : '-'}
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        product.is_active
                                                            ? 'bg-green-50 text-green-700'
                                                            : 'bg-gray-100 text-gray-500'
                                                    }`}>
                                                        {product.is_active ? 'Aktif' : 'Nonaktif'}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <div className="flex justify-end gap-2">
                                                        <Link
                                                            href={`/products/${product.id}/edit`}
                                                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600"
                                                            title="Edit produk"
                                                        >
                                                            <Pencil size={17} />
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            onClick={() => toggleStatus(product)}
                                                            className={`rounded-lg border p-2 transition ${
                                                                product.is_active
                                                                    ? 'border-red-100 text-red-500 hover:bg-red-50'
                                                                    : 'border-green-100 text-green-600 hover:bg-green-50'
                                                            }`}
                                                            title={product.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                        >
                                                            <Power size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
                        <p className="text-xs text-gray-500">
                            Halaman {products.current_page} dari {products.last_page}
                        </p>

                        <div className="flex gap-2">
                            <button
                                disabled={!products.prev_page_url}
                                onClick={() => products.prev_page_url && router.visit(products.prev_page_url)}
                                className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Sebelumnya
                            </button>

                            <button
                                disabled={!products.next_page_url}
                                onClick={() => products.next_page_url && router.visit(products.next_page_url)}
                                className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Selanjutnya
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

ProductIndex.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Manajemen Produk">
        {page}
    </EsCemilLayout>
);
