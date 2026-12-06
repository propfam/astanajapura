import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

interface ProductVariant {
    variant_name: string;
    price: string;
    is_active: boolean;
}

interface ProductForm {
    name: string;
    description: string;
    is_active: boolean;
    variants: ProductVariant[];
}

export default function CreateProduct() {
    const { data, setData, post, processing, errors } =
        useForm<ProductForm>({
            name: '',
            description: '',
            is_active: true,
            variants: [
                {
                    variant_name: '',
                    price: '',
                    is_active: true,
                },
            ],
        });

    const addVariant = () => {
        setData('variants', [
            ...data.variants,
            {
                variant_name: '',
                price: '',
                is_active: true,
            },
        ]);
    };

    const removeVariant = (index: number) => {
        if (data.variants.length <= 1) return;

        setData(
            'variants',
            data.variants.filter((_, i) => i !== index),
        );
    };

    const updateVariant = (
        index: number,
        field: keyof ProductVariant,
        value: string | boolean,
    ) => {
        const updatedVariants = [...data.variants];

        updatedVariants[index] = {
            ...updatedVariants[index],
            [field]: value,
        };

        setData('variants', updatedVariants);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/products');
    };

    return (
        <EsCemilLayout title="Tambah Produk">
            <Head title="Tambah Produk" />

            <div className="space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Tambah Produk
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Tambahkan produk baru beserta varian dan harganya.
                        </p>
                    </div>

                    <Link
                        href="/products"
                        className="inline-flex items-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
                    >
                        <ArrowLeft size={17} />
                        Kembali
                    </Link>
                </div>

                <form onSubmit={submit} className="space-y-6">

                    {/* Informasi Produk */}
                    <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h2 className="text-lg font-bold text-gray-900">
                                Informasi Produk
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Masukkan informasi dasar produk.
                            </p>
                        </div>

                        <div className="space-y-5">

                            {/* Nama Produk */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Nama Produk <span className="text-red-500">*</span>
                                </label>

                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Es Cemil"
                                    maxLength={100}
                                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Deskripsi */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Deskripsi Produk
                                </label>

                                <textarea
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    rows={4}
                                    placeholder="Deskripsikan produk..."
                                    className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />

                                {errors.description && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            {/* Status Produk */}
                            <label className="flex cursor-pointer items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) =>
                                        setData('is_active', e.target.checked)
                                    }
                                    className="h-4 w-4 accent-orange-500"
                                />

                                <span className="text-sm font-medium text-gray-700">
                                    Aktifkan produk
                                </span>
                            </label>
                        </div>
                    </section>

                    {/* Varian Produk */}
                    <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Varian Produk
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Tentukan ukuran atau varian beserta harganya.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addVariant}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-100"
                            >
                                <Plus size={17} />
                                Tambah Varian
                            </button>
                        </div>

                        <div className="space-y-4">
                            {data.variants.map((variant, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border border-gray-200 bg-gray-50/70 p-4"
                                >
                                    <div className="mb-4 flex items-center justify-between">
                                        <h3 className="font-semibold text-gray-800">
                                            Varian {index + 1}
                                        </h3>

                                        <button
                                            type="button"
                                            onClick={() => removeVariant(index)}
                                            disabled={data.variants.length === 1}
                                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                            title="Hapus varian"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">

                                        {/* Nama Varian */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Nama Varian <span className="text-red-500">*</span>
                                            </label>

                                            <input
                                                type="text"
                                                value={variant.variant_name}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'variant_name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: Regular"
                                                maxLength={50}
                                                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                            />

                                            {errors[`variants.${index}.variant_name`] && (
                                                <p className="mt-1 text-sm text-red-500">
                                                    {errors[`variants.${index}.variant_name`]}
                                                </p>
                                            )}
                                        </div>

                                        {/* Harga */}
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Harga (Rp) <span className="text-red-500">*</span>
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={variant.price}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'price',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Contoh: 5000"
                                                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                            />

                                            {errors[`variants.${index}.price`] && (
                                                <p className="mt-1 text-sm text-red-500">
                                                    {errors[`variants.${index}.price`]}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Status Varian */}
                                    <label className="mt-4 flex cursor-pointer items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={variant.is_active}
                                            onChange={(e) =>
                                                updateVariant(
                                                    index,
                                                    'is_active',
                                                    e.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 accent-orange-500"
                                        />

                                        <span className="text-sm text-gray-600">
                                            Varian aktif
                                        </span>
                                    </label>
                                </div>
                            ))}

                            {errors.variants && (
                                <p className="text-sm text-red-500">
                                    {errors.variants}
                                </p>
                            )}
                        </div>

                        <div className="mt-5 rounded-lg bg-orange-50 p-4">
                            <p className="text-sm text-orange-700">
                                <strong>Catatan:</strong> Minimal harus ada satu
                                varian untuk setiap produk. Setiap varian
                                memiliki harga tersendiri.
                            </p>
                        </div>
                    </section>

                    {/* Tombol Simpan */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href="/products"
                            className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Save size={17} />
                            {processing ? 'Menyimpan...' : 'Simpan Produk'}
                        </button>
                    </div>
                </form>
            </div>
        </EsCemilLayout>
    );
}
