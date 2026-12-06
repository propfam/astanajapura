
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import {
    ArrowLeft,
    Save,
    Plus,
    Trash2,
    Layers,
    ClipboardList,
    IceCreamCone,
} from 'lucide-react';
import { FormEvent } from 'react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
}

interface Portion {
    portion_level: string;
    multiplier: number | string;
}

interface RecipeItem {
    ingredient_id: string;
    quantity: string;
}

interface Props {
    ingredients: Ingredient[];
    defaultPortions: Portion[];
}

export default function CreateTopping({
    ingredients,
    defaultPortions,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        extra_price: '0',
        is_active: true,

        recipe_items: [
            {
                ingredient_id: '',
                quantity: '',
            },
        ] as RecipeItem[],

        portions: defaultPortions.map((portion) => ({
            portion_level: portion.portion_level,
            multiplier: String(portion.multiplier),
        })),
    });

    const addRecipe = () => {
        setData('recipe_items', [
            ...data.recipe_items,
            {
                ingredient_id: '',
                quantity: '',
            },
        ]);
    };

    const removeRecipe = (index: number) => {
        if (data.recipe_items.length <= 1) return;

        setData(
            'recipe_items',
            data.recipe_items.filter((_, i) => i !== index),
        );
    };

    const updateRecipe = (
        index: number,
        field: keyof RecipeItem,
        value: string,
    ) => {
        const updated = [...data.recipe_items];

        updated[index] = {
            ...updated[index],
            [field]: value,
        };

        setData('recipe_items', updated);
    };

    const updatePortion = (
        index: number,
        value: string,
    ) => {
        const updated = [...data.portions];

        updated[index] = {
            ...updated[index],
            multiplier: value,
        };

        setData('portions', updated);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();

        post('/admin/toppings', {
            preserveScroll: true,
        });
    };

    const portionLabels: Record<string, string> = {
        sedikit: 'Sedikit',
        normal: 'Normal',
        banyak: 'Banyak',
    };

    return (
        <>
            <Head title="Tambah Topping" />

            <div className="space-y-6">

                {/* Header */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/toppings"
                        className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 transition hover:bg-gray-50"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Tambah Topping
                        </h1>
                        <p className="text-sm text-gray-500">
                            Tambahkan topping beserta resep dan takarannya.
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">

                    {/* INFORMASI TOPPING */}
                    <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                                <IceCreamCone size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Informasi Topping
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Informasi dasar topping.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Nama Topping *
                                </label>

                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    maxLength={100}
                                    placeholder="Contoh: Oreo"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Harga Tambahan (Rp) *
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={data.extra_price}
                                    onChange={(e) =>
                                        setData('extra_price', e.target.value)
                                    }
                                    placeholder="Contoh: 3000"
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />

                                {errors.extra_price && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.extra_price}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl bg-orange-50 p-4">
                            <label className="flex cursor-pointer items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) =>
                                        setData('is_active', e.target.checked)
                                    }
                                    className="h-5 w-5 accent-orange-500"
                                />

                                <div>
                                    <p className="text-sm font-semibold text-gray-800">
                                        Topping Aktif
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Topping tersedia untuk transaksi POS.
                                    </p>
                                </div>
                            </label>
                        </div>
                    </section>

                    {/* RESEP BAHAN BAKU */}
                    <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                    <Layers size={22} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Komposisi Bahan Baku
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Tentukan bahan yang digunakan untuk topping ini.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={addRecipe}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-600 transition hover:bg-orange-100"
                            >
                                <Plus size={17} />
                                Tambah Bahan
                            </button>
                        </div>

                        {ingredients.length === 0 && (
                            <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50 p-5 text-center">
                                <p className="font-semibold text-gray-800">
                                    Belum ada bahan baku.
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Tambahkan bahan baku melalui menu Manajemen Stok terlebih dahulu.
                                </p>
                            </div>
                        )}

                        <div className="space-y-4">
                            {data.recipe_items.map((recipe, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border border-gray-200 bg-gray-50/70 p-4"
                                >
                                    <div className="mb-4 flex items-center justify-between">
                                        <p className="text-sm font-semibold text-gray-800">
                                            Bahan #{index + 1}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => removeRecipe(index)}
                                            disabled={data.recipe_items.length <= 1}
                                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-30"
                                            title="Hapus bahan"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Pilih Bahan Baku *
                                            </label>

                                            <select
                                                value={recipe.ingredient_id}
                                                onChange={(e) =>
                                                    updateRecipe(
                                                        index,
                                                        'ingredient_id',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                            >
                                                <option value="">
                                                    -- Pilih Bahan --
                                                </option>

                                                {ingredients.map((ingredient) => (
                                                    <option
                                                        key={ingredient.id}
                                                        value={ingredient.id}
                                                        disabled={data.recipe_items.some(
                                                            (item, i) =>
                                                                i !== index &&
                                                                item.ingredient_id === String(ingredient.id)
                                                        )}
                                                    >
                                                        {ingredient.name} ({ingredient.unit})
                                                    </option>
                                                ))}
                                            </select>

                                            {errors[`recipe_items.${index}.ingredient_id`] && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {errors[`recipe_items.${index}.ingredient_id`]}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                                Takaran Normal *
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    min="0.001"
                                                    step="0.001"
                                                    value={recipe.quantity}
                                                    onChange={(e) =>
                                                        updateRecipe(
                                                            index,
                                                            'quantity',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Contoh: 20"
                                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                                />

                                                {recipe.ingredient_id && (
                                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                                                        {ingredients.find(
                                                            (item) =>
                                                                String(item.id) === recipe.ingredient_id
                                                        )?.unit}
                                                    </span>
                                                )}
                                            </div>

                                            {errors[`recipe_items.${index}.quantity`] && (
                                                <p className="mt-1 text-xs text-red-500">
                                                    {errors[`recipe_items.${index}.quantity`]}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {errors.recipe_items && (
                            <p className="mt-3 text-sm text-red-500">
                                {errors.recipe_items}
                            </p>
                        )}
                    </section>

                    {/* PENGATURAN PORSI */}
                    <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                                <ClipboardList size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Pengaturan Takaran
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Atur jumlah bahan berdasarkan pilihan porsi.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            {data.portions.map((portion, index) => (
                                <div
                                    key={portion.portion_level}
                                    className="rounded-xl border border-gray-200 bg-gray-50/70 p-4"
                                >
                                    <label className="mb-2 block text-sm font-semibold capitalize text-gray-800">
                                        Porsi {portionLabels[portion.portion_level]}
                                    </label>

                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="0.01"
                                            max="99.99"
                                            step="0.01"
                                            value={portion.multiplier}
                                            onChange={(e) =>
                                                updatePortion(index, e.target.value)
                                            }
                                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-3 pr-14 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                        />

                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">
                                            ×
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-gray-500">
                                        {portion.portion_level === 'sedikit'
                                            ? 'Porsi lebih sedikit dari normal.'
                                            : portion.portion_level === 'normal'
                                            ? 'Takaran standar topping.'
                                            : 'Porsi lebih banyak dari normal.'}
                                    </p>

                                    {errors[`portions.${index}.multiplier`] && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors[`portions.${index}.multiplier`]}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 rounded-xl bg-blue-50 p-4">
                            <p className="text-sm text-blue-700">
                                <strong>Contoh:</strong> Jika takaran normal
                                Oreo adalah 20 gram dan multiplier banyak
                                adalah 1,5×, maka sistem menggunakan 30 gram.
                            </p>
                        </div>

                        {errors.portions && (
                            <p className="mt-3 text-sm text-red-500">
                                {errors.portions}
                            </p>
                        )}
                    </section>

                    {/* ACTION */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <Link
                            href="/admin/toppings"
                            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing || ingredients.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={18} />
                            {processing ? 'Menyimpan...' : 'Simpan Topping'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}

CreateTopping.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Tambah Topping">{page}</EsCemilLayout>
);
