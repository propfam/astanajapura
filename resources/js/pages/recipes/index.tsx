
import { Head, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { Plus, Trash2, Save, BookOpen } from 'lucide-react';
import { FormEvent } from 'react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
}

interface RecipeItem {
    id: number;
    ingredient_id: number;
    quantity: string;
    ingredient: Ingredient;
}

interface ProductVariant {
    id: number;
    variant_name: string;
    price: string;
    is_active: boolean;
    recipes: RecipeItem[];
}

interface Product {
    id: number;
    name: string;
    variants: ProductVariant[];
}

interface Props {
    products: Product[];
    ingredients: Ingredient[];
}

interface RecipeFormItem {
    ingredient_id: string;
    quantity: string;
}

function VariantRecipeCard({
    variant,
    ingredients,
}: {
    variant: ProductVariant;
    ingredients: Ingredient[];
}) {
    const { data, setData, put, processing, errors } = useForm<{
        recipe_items: RecipeFormItem[];
    }>({
        recipe_items:
            variant.recipes.length > 0
                ? variant.recipes.map((recipe) => ({
                      ingredient_id: String(recipe.ingredient_id),
                      quantity: String(recipe.quantity),
                  }))
                : [{ ingredient_id: '', quantity: '' }],
    });

    const addRow = () => {
        setData('recipe_items', [
            ...data.recipe_items,
            { ingredient_id: '', quantity: '' },
        ]);
    };

    const removeRow = (index: number) => {
        if (data.recipe_items.length === 1) return;

        setData(
            'recipe_items',
            data.recipe_items.filter((_, i) => i !== index),
        );
    };

    const updateRow = (
        index: number,
        field: keyof RecipeFormItem,
        value: string,
    ) => {
        const updated = [...data.recipe_items];
        updated[index] = {
            ...updated[index],
            [field]: value,
        };

        setData('recipe_items', updated);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        put(`/admin/recipes/${variant.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <div className="rounded-xl border border-orange-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">
                        {variant.variant_name}
                    </h3>
                    <p className="text-sm text-gray-500">
                        Harga: Rp{' '}
                        {Number(variant.price).toLocaleString('id-ID')}
                    </p>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        variant.is_active
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                    }`}
                >
                    {variant.is_active ? 'Aktif' : 'Nonaktif'}
                </span>
            </div>

            <form onSubmit={submit}>
                <div className="space-y-3">
                    {data.recipe_items.map((item, index) => (
                        <div
                            key={index}
                            className="grid grid-cols-1 items-start gap-3 rounded-lg bg-orange-50/50 p-3 md:grid-cols-[1fr_160px_44px]"
                        >
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Bahan Baku
                                </label>

                                <select
                                    value={item.ingredient_id}
                                    onChange={(e) =>
                                        updateRow(
                                            index,
                                            'ingredient_id',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-orange-500 focus:outline-none"
                                    required
                                >
                                    <option value="">
                                        Pilih bahan baku
                                    </option>

                                    {ingredients.map((ingredient) => (
                                        <option
                                            key={ingredient.id}
                                            value={ingredient.id}
                                        >
                                            {ingredient.name} ({ingredient.unit})
                                        </option>
                                    ))}
                                </select>

                                {errors[`recipe_items.${index}.ingredient_id` as keyof typeof errors] && (
                                    <p className="mt-1 text-xs text-red-500">
                                        Bahan baku wajib dipilih.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Jumlah Takaran
                                </label>

                                <div className="flex overflow-hidden rounded-lg border border-gray-200 bg-white">
                                    <input
                                        type="number"
                                        min="0.001"
                                        step="0.001"
                                        value={item.quantity}
                                        onChange={(e) =>
                                            updateRow(
                                                index,
                                                'quantity',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: 20"
                                        className="w-full min-w-0 px-3 py-2.5 text-sm focus:outline-none"
                                        required
                                    />

                                    <span className="flex items-center bg-gray-50 px-3 text-xs text-gray-500">
                                        {ingredients.find(
                                            (ingredient) =>
                                                String(ingredient.id) ===
                                                item.ingredient_id,
                                        )?.unit ?? 'unit'}
                                    </span>
                                </div>

                                {errors[`recipe_items.${index}.quantity` as keyof typeof errors] && (
                                    <p className="mt-1 text-xs text-red-500">
                                        Takaran harus lebih dari 0.
                                    </p>
                                )}
                            </div>

                            <div className="pt-6">
                                <button
                                    type="button"
                                    onClick={() => removeRow(index)}
                                    disabled={data.recipe_items.length === 1}
                                    title="Hapus bahan"
                                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-100 bg-white text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={addRow}
                    className="mt-4 flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
                >
                    <Plus size={17} />
                    Tambah Bahan
                </button>

                <div className="mt-6 flex justify-end border-t border-gray-100 pt-4">
                    <button
                        type="submit"
                        disabled={processing || ingredients.length === 0}
                        className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Save size={17} />
                        {processing ? 'Menyimpan...' : 'Simpan Resep'}
                    </button>
                </div>
            </form>
        </div>
    );
}

function RecipeIndex({ products, ingredients }: Props) {
    return (
        <>
            <Head title="Resep dan Takaran" />

            <div className="space-y-6">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                            <BookOpen size={23} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Resep dan Takaran
                            </h1>
                            <p className="text-sm text-gray-500">
                                Atur kebutuhan bahan baku untuk setiap varian produk.
                            </p>
                        </div>
                    </div>
                </div>

                {ingredients.length === 0 && (
                    <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
                        Belum ada bahan baku. Tambahkan bahan baku terlebih dahulu
                        melalui menu Manajemen Stok.
                    </div>
                )}

                {products.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                        <p className="font-semibold text-gray-800">
                            Belum ada produk terdaftar.
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Tambahkan produk dan variannya terlebih dahulu.
                        </p>
                    </div>
                ) : (
                    products.map((product) => (
                        <section
                            key={product.id}
                            className="space-y-4 rounded-xl border border-orange-100 bg-orange-50/30 p-4 md:p-5"
                        >
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {product.name}
                                </h2>
                                <p className="text-sm text-gray-500">
                                    {product.variants.length} varian produk
                                </p>
                            </div>

                            {product.variants.length === 0 ? (
                                <p className="rounded-lg bg-white p-4 text-sm text-gray-500">
                                    Produk ini belum memiliki varian.
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {product.variants.map((variant) => (
                                        <VariantRecipeCard
                                            key={variant.id}
                                            variant={variant}
                                            ingredients={ingredients}
                                        />
                                    ))}
                                </div>
                            )}
                        </section>
                    ))
                )}
            </div>
        </>
    );
}

RecipeIndex.layout = (page: React.ReactNode) => (
    <EsCemilLayout title="Resep dan Takaran">{page}</EsCemilLayout>
);

export default RecipeIndex;
