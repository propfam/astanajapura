
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    ArrowLeft,
    ClipboardList,
    Save,
    Package,
    AlertTriangle,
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

export default function Adjustment({ ingredient }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        actual_stock: String(ingredient.current_stock),
        description: '',
    });

    const formatStock = (value: string | number) => {
        return Number(value).toLocaleString('id-ID', {
            maximumFractionDigits: 3,
        });
    };

    const currentStock = Number(ingredient.current_stock);
    const actualStock = Number(data.actual_stock || 0);
    const difference = actualStock - currentStock;

    const submit = (e: FormEvent) => {
        e.preventDefault();

        post(`/admin/ingredients/${ingredient.id}/adjustment`);
    };

    return (
        <>
            <Head title="Penyesuaian Stok" />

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
                            Penyesuaian Stok
                        </h1>
                        <p className="text-sm text-gray-500">
                            Sesuaikan stok sistem dengan hasil penghitungan fisik.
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
                                    Bahan yang akan disesuaikan.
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
                                    Stok Menurut Sistem
                                </p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {formatStock(currentStock)} {ingredient.unit}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* FORM PENYESUAIAN */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                <ClipboardList size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Hasil Penghitungan Fisik
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Masukkan jumlah stok yang benar-benar tersedia.
                                </p>
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Stok Fisik Aktual *
                            </label>

                            <div className="relative">
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.001"
                                    value={data.actual_stock}
                                    onChange={(e) =>
                                        setData('actual_stock', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-20 outline-none focus:border-orange-500"
                                    placeholder="Masukkan hasil hitung fisik"
                                />

                                <span className="absolute right-4 top-3 text-sm text-gray-400">
                                    {ingredient.unit}
                                </span>
                            </div>

                            {errors.actual_stock && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.actual_stock}
                                </p>
                            )}
                        </div>

                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium">
                                Alasan Penyesuaian *
                            </label>

                            <textarea
                                required
                                rows={3}
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Contoh: Hasil penghitungan stok fisik harian"
                                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                            />

                            {errors.description && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.description}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* RINGKASAN */}
                    <div className={`rounded-2xl border p-5 ${
                        difference < 0
                            ? 'border-red-100 bg-red-50'
                            : difference > 0
                                ? 'border-green-100 bg-green-50'
                                : 'border-gray-200 bg-gray-50'
                    }`}>
                        <div className="flex items-center gap-2">
                            <AlertTriangle
                                size={19}
                                className={
                                    difference < 0
                                        ? 'text-red-600'
                                        : difference > 0
                                            ? 'text-green-600'
                                            : 'text-gray-500'
                                }
                            />

                            <p className="font-semibold text-gray-800">
                                Ringkasan Penyesuaian
                            </p>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Selisih Stok
                                </p>

                                <p className={`mt-1 text-xl font-bold ${
                                    difference < 0
                                        ? 'text-red-600'
                                        : difference > 0
                                            ? 'text-green-600'
                                            : 'text-gray-700'
                                }`}>
                                    {difference > 0 ? '+' : ''}
                                    {formatStock(difference)} {ingredient.unit}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Stok Setelah Penyesuaian
                                </p>

                                <p className="mt-1 text-xl font-bold text-gray-900">
                                    {formatStock(actualStock)} {ingredient.unit}
                                </p>
                            </div>
                        </div>

                        <p className="mt-4 text-sm text-gray-600">
                            {difference < 0
                                ? 'Stok akan dikurangi sesuai hasil penghitungan fisik.'
                                : difference > 0
                                    ? 'Stok akan ditambahkan sesuai hasil penghitungan fisik.'
                                    : 'Tidak ada perubahan karena stok fisik sama dengan stok sistem.'}
                        </p>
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
                            disabled={processing || !data.description.trim()}
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                            <Save size={18} />
                            {processing ? 'Menyimpan...' : 'Simpan Penyesuaian'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

Adjustment.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Penyesuaian Stok">{page}</EsCemilLayout>
);
