
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { FormEvent } from 'react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
}

interface RecipeItem {
    id?: number;
    ingredient_id: string;
    quantity: string;
    ingredient?: Ingredient;
}

interface Portion {
    portion_level: 'sedikit' | 'normal' | 'banyak';
    multiplier: string;
}

interface Topping {
    id: number;
    name: string;
    extra_price: string | number;
    is_active: boolean;
    recipe_items: RecipeItem[];
    portions: Portion[];
}

interface DefaultPortion {
    portion_level: 'sedikit' | 'normal' | 'banyak';
    multiplier: number;
}

interface Props {
    topping: Topping;
    ingredients: Ingredient[];
    defaultPortions: DefaultPortion[];
}

export default function EditTopping({
    topping,
    ingredients,
    defaultPortions,
}: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: topping.name,
        extra_price: String(topping.extra_price),
        is_active: topping.is_active,

        recipe_items: (topping.recipe_items ?? []).map((item) => ({
            ingredient_id: String(item.ingredient_id),
            quantity: String(item.quantity),
        })),

        portions: (
            topping.portions?.length
                ? topping.portions
                : defaultPortions
        ).map((portion) => ({
            portion_level: portion.portion_level,
            multiplier: String(portion.multiplier),
        })),
    });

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

    const addRecipe = () => {
        setData('recipe_items', [
            ...data.recipe_items,
            { ingredient_id: '', quantity: '' },
        ]);
    };

    const removeRecipe = (index: number) => {
        if (data.recipe_items.length <= 1) return;

        setData(
            'recipe_items',
            data.recipe_items.filter((_, i) => i !== index),
        );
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

    const portionLabels: Record<string, string> = {
        sedikit: 'Porsi Sedikit',
        normal: 'Porsi Normal',
        banyak: 'Porsi Banyak',
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();

        put(`/admin/toppings/${topping.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Edit Topping" />

            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/toppings"
                        className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Edit Topping
                        </h1>
                        <p className="text-sm text-gray-500">
                            Perbarui informasi topping {topping.name}.
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">

                    {/* INFORMASI TOPPING */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <h2 className="mb-6 text-lg font-semibold">
                            Informasi Topping
                        </h2>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium">
                                    Nama Topping *
                                </label>

                                <input
                                    type="text"
                                    required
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
                                    Harga Tambahan (Rp) *
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={data.extra_price}
                                    onChange={(e) =>
                                        setData('extra_price', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
                                />

                                {errors.extra_price && (
                                    <p className="mt-1 text-sm text-red-500">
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
                                    <p className="text-sm font-semibold">
                                        Topping Aktif
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Topping tersedia untuk transaksi POS.
                                    </p>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* KOMPOSISI BAHAN BAKU */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold">
                                    Komposisi Bahan Baku
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Atur bahan yang digunakan untuk topping ini.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addRecipe}
                                className="flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-600 hover:bg-orange-100"
                            >
                                <Plus size={17} />
                                Tambah Bahan
                            </button>
                        </div>

                        <div className="space-y-4">
                            {data.recipe_items.map((item, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                                >
                                    <div className="mb-4 flex items-center justify-between">
                                        <p className="font-semibold text-gray-800">
                                            Bahan #{index + 1}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() => removeRecipe(index)}
                                            disabled={data.recipe_items.length <= 1}
                                            className="text-red-400 hover:text-red-600 disabled:opacity-30"
                                            title="Hapus bahan"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium">
                                                Pilih Bahan Baku *
                                            </label>

                                            <select
                                                required
                                                value={item.ingredient_id}
                                                onChange={(e) =>
                                                    updateRecipe(
                                                        index,
                                                        'ingredient_id',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-500"
                                            >
                                                <option value="">
                                                    -- Pilih Bahan --
                                                </option>

                                                {ingredients.map((ingredient) => (
                                                    <option
                                                        key={ingredient.id}
                                                        value={ingredient.id}
                                                        disabled={data.recipe_items.some(
                                                            (other, otherIndex) =>
                                                                otherIndex !== index &&
                                                                other.ingredient_id === String(ingredient.id),
                                                        )}
                                                    >
                                                        {ingredient.name} ({ingredient.unit})
                                                    </option>
                                                ))}
                                            </select>

                                            {(errors as Record<string, string>)[
                                                `recipe_items.${index}.ingredient_id`
                                            ] && (
                                                <p className="mt-1 text-sm text-red-500">
                                                    {(errors as Record<string, string>)[
                                                        `recipe_items.${index}.ingredient_id`
                                                    ]}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium">
                                                Takaran Normal *
                                            </label>

                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    min="0.001"
                                                    step="0.001"
                                                    required
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        updateRecipe(
                                                            index,
                                                            'quantity',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Contoh: 20"
                                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-16 outline-none focus:border-orange-500"
                                                />

                                                <span className="absolute right-4 top-3 text-sm text-gray-400">
                                                    {ingredients.find(
                                                        (ingredient) =>
                                                            String(ingredient.id) === item.ingredient_id,
                                                    )?.unit ?? ''}
                                                </span>
                                            </div>

                                            {(errors as Record<string, string>)[
                                                `recipe_items.${index}.quantity`
                                            ] && (
                                                <p className="mt-1 text-sm text-red-500">
                                                    {(errors as Record<string, string>)[
                                                        `recipe_items.${index}.quantity`
                                                    ]}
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
                    </div>

                    {/* PENGATURAN TAKARAN */}
                    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
                        <h2 className="mb-2 text-lg font-semibold">
                            Pengaturan Takaran
                        </h2>

                        <p className="mb-6 text-sm text-gray-500">
                            Atur jumlah bahan berdasarkan pilihan porsi.
                        </p>

                        <div className="grid gap-4 md:grid-cols-3">
                            {data.portions.map((portion, index) => (
                                <div
                                    key={portion.portion_level}
                                    className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                                >
                                    <label className="mb-3 block text-sm font-semibold">
                                        {portionLabels[portion.portion_level]}
                                    </label>

                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            required
                                            value={portion.multiplier}
                                            onChange={(e) =>
                                                updatePortion(index, e.target.value)
                                            }
                                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-12 outline-none focus:border-orange-500"
                                        />

                                        <span className="absolute right-4 top-3 text-sm text-gray-400">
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

                                    {(errors as Record<string, string>)[
                                        `portions.${index}.multiplier`
                                    ] && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {(errors as Record<string, string>)[
                                                `portions.${index}.multiplier`
                                            ]}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>

                        {errors.portions && (
                            <p className="mt-3 text-sm text-red-500">
                                {errors.portions}
                            </p>
                        )}
                    </div>

                    {/* TOMBOL */}
                    <div className="flex justify-end gap-3">
                        <Link
                            href="/admin/toppings"
                            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:opacity-50"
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

EditTopping.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Edit Topping">{page}</EsCemilLayout>
);
