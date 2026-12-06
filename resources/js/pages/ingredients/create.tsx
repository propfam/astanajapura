
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { ArrowLeft, Save, Package } from 'lucide-react';
import { FormEvent } from 'react';

interface Props {
    units: string[];
}

export default function CreateIngredient({ units }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        unit: 'pcs',
        current_stock: '0',
        minimum_stock: '0',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        post('/admin/ingredients');
    };

    return (
        <>
            <Head title="Tambah Bahan Baku" />

            <div className="space-y-6">
                {/* HEADER */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/ingredients"
                        className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Tambah Bahan Baku
                        </h1>
                        <p className="text-sm text-gray-500">
                            Tambahkan bahan baku baru ke persediaan.
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="max-w-3xl space-y-6">
                    {/* INFORMASI BAHAN */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                                <Package size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-semibold">
                                    Informasi Bahan Baku
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Masukkan identitas bahan baku.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Nama Bahan Baku *
                                </label>

                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Cup Besar"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Satuan *
                                </label>

                                <select
                                    required
                                    value={data.unit}
                                    onChange={(e) =>
                                        setData('unit', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-500"
                                >
                                    {units.map((unit) => (
                                        <option key={unit} value={unit}>
                                            {unit}
                                        </option>
                                    ))}
                                </select>

                                {errors.unit && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.unit}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* PENGELOLAAN STOK */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <h2 className="mb-2 text-lg font-semibold">
                            Pengaturan Stok
                        </h2>

                        <p className="mb-6 text-sm text-gray-500">
                            Tentukan jumlah persediaan awal dan batas minimum.
                        </p>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Stok Awal *
                                </label>

                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.001"
                                    value={data.current_stock}
                                    onChange={(e) =>
                                        setData('current_stock', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />

                                {errors.current_stock && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.current_stock}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Stok Minimum *
                                </label>

                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.001"
                                    value={data.minimum_stock}
                                    onChange={(e) =>
                                        setData('minimum_stock', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />

                                {errors.minimum_stock && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.minimum_stock}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                            Stok awal akan otomatis dicatat sebagai stok masuk
                            dalam riwayat pergerakan stok apabila jumlahnya
                            lebih dari nol.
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
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-orange-600 disabled:opacity-50"
                        >
                            <Save size={18} />
                            {processing ? 'Menyimpan...' : 'Simpan Bahan'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

CreateIngredient.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Tambah Bahan Baku">{page}</EsCemilLayout>
);
