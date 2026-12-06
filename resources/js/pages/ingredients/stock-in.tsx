
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    ArrowLeft,
    ArrowDownToLine,
    Save,
    Package,
} from 'lucide-react';
import { FormEvent } from 'react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
    current_stock: string | number;
    minimum_stock: string | number;
}

interface Props {
    ingredient: Ingredient;
}

export default function StockIn({ ingredient }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        quantity: '',
        description: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        post(`/admin/ingredients/${ingredient.id}/stock-in`);
    };

    const formatStock = (value: string | number) => {
        return Number(value).toLocaleString('id-ID', {
            maximumFractionDigits: 3,
        });
    };

    const newStock =
        Number(ingredient.current_stock) + Number(data.quantity || 0);

    return (
        <>
            <Head title="Stok Masuk" />

            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/ingredients"
                        className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Stok Masuk
                        </h1>
                        <p className="text-sm text-gray-500">
                            Catat penambahan persediaan bahan baku.
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="max-w-3xl space-y-6">
                    {/* INFORMASI BAHAN */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                                <Package size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Informasi Bahan Baku
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Bahan yang akan ditambahkan stoknya.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Nama Bahan
                                </p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {ingredient.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Stok Saat Ini
                                </p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {formatStock(ingredient.current_stock)}{' '}
                                    {ingredient.unit}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* FORM STOK MASUK */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold">
                            Detail Stok Masuk
                        </h2>

                        <p className="mb-6 text-sm text-gray-500">
                            Masukkan jumlah bahan baku yang baru diterima.
                        </p>

                        <div className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Jumlah Stok Masuk *
                                </label>

                                <div className="relative">
                                    <input
                                        type="number"
                                        required
                                        min="0.001"
                                        step="0.001"
                                        value={data.quantity}
                                        onChange={(e) =>
                                            setData('quantity', e.target.value)
                                        }
                                        placeholder="Contoh: 100"
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-20 outline-none focus:border-orange-500"
                                    />

                                    <span className="absolute right-4 top-3 text-sm text-gray-400">
                                        {ingredient.unit}
                                    </span>
                                </div>

                                {errors.quantity && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.quantity}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Keterangan
                                </label>

                                <textarea
                                    rows={3}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Contoh: Pembelian stok bahan baku"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />

                                {errors.description && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.description}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* PREVIEW STOK */}
                        <div className="mt-6 rounded-xl bg-green-50 p-4">
                            <p className="text-sm font-medium text-green-800">
                                Perkiraan Stok Setelah Penambahan
                            </p>

                            <p className="mt-1 text-2xl font-bold text-green-700">
                                {formatStock(newStock)} {ingredient.unit}
                            </p>
                        </div>
                    </div>

                    {/* TOMBOL */}
                    <div className="flex justify-end gap-3">
                        <Link
                            href="/admin/ingredients"
                            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            <Save size={18} />
                            {processing ? 'Menyimpan...' : 'Simpan Stok Masuk'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

StockIn.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Stok Masuk">{page}</EsCemilLayout>
);
