
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { ArrowLeft, Save, Package } from 'lucide-react';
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
    units: string[];
}

export default function EditIngredient({
    ingredient,
    units,
}: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: ingredient.name,
        unit: ingredient.unit,
        minimum_stock: String(ingredient.minimum_stock),
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();

        put(`/admin/ingredients/${ingredient.id}`);
    };

    const formatStock = (value: string | number) => {
        return Number(value).toLocaleString('id-ID', {
            maximumFractionDigits: 3,
        });
    };

    return (
        <>
            <Head title="Edit Bahan Baku" />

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
                            Edit Bahan Baku
                        </h1>
                        <p className="text-sm text-gray-500">
                            Perbarui informasi {ingredient.name}.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="max-w-3xl space-y-6"
                >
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
                                    Ubah nama dan satuan bahan.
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
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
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
                                    {!units.includes(data.unit) && (
                                        <option value={data.unit}>
                                            {data.unit}
                                        </option>
                                    )}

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

                    {/* INFORMASI STOK */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <h2 className="mb-2 text-lg font-semibold">
                            Informasi Stok
                        </h2>

                        <p className="mb-5 text-sm text-gray-500">
                            Stok tersedia hanya dapat berubah melalui
                            pencatatan stok masuk atau penyesuaian.
                        </p>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Stok Tersedia
                                </label>

                                <input
                                    type="text"
                                    readOnly
                                    value={`${formatStock(ingredient.current_stock)} ${ingredient.unit}`}
                                    className="w-full rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600"
                                />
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
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                            <Save size={18} />
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

EditIngredient.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Edit Bahan Baku">{page}</EsCemilLayout>
);
