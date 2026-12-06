import { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import {
    Search,
    ShoppingCart,
    CheckCircle2,
    Plus,
    Minus,
    Trash2,
    Check,
} from 'lucide-react';
import EsCemilLayout from '@/layouts/es-cemil-layout';

interface ProductVariant {
    id: number;
    variant_name: string;
    price: string | number;
}

interface Product {
    id: number;
    name: string;
    description: string | null;
    variants: ProductVariant[];
}

interface ToppingPortion {
    id: number;
    portion_level: 'sedikit' | 'normal' | 'banyak';
    multiplier: string | number;
}

interface Topping {
    id: number;
    name: string;
    extra_price: string | number;
    portions: ToppingPortion[];
}

interface SelectedVariant {
    id: number;
    productName: string;
    variantName: string;
    price: number;
}

interface SelectedTopping {
    id: number;
    name: string;
    price: number;
    portionLevel: 'sedikit' | 'normal' | 'banyak';
    multiplier: number;
}

interface CartItem extends SelectedVariant {
    lineKey: string;
    quantity: number;
    toppings: SelectedTopping[];
    notes: string;
}

interface PosPageProps {
    products: Product[];
    toppings: Topping[];
    qris: {
        mode: 'mock' | 'real';
        image: string;
    };
}

function formatRupiah(value: number) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

function getLineKey(
    variantId: number,
    selectedToppings: SelectedTopping[],
    notes: string,
) {
    const toppingKey = [...selectedToppings]
        .sort((a, b) => a.id - b.id)
        .map((item) => `${item.id}:${item.portionLevel}`)
        .join('|');

    // Catatan ikut menjadi bagian identitas item agar pesanan
    // dengan instruksi berbeda tidak tergabung.
    return `${variantId}::${toppingKey}::${notes.trim()}`;
}

function getItemUnitPrice(item: {
    price: number;
    toppings: SelectedTopping[];
}) {
    return (
        item.price +
        item.toppings.reduce((total, topping) => total + topping.price, 0)
    );
}

export default function PosIndex({
    products,
    toppings,
    qris,
}: PosPageProps) {
    const [search, setSearch] = useState('');
    const [selectedVariant, setSelectedVariant] =
        useState<SelectedVariant | null>(null);
    const [selectedToppings, setSelectedToppings] = useState<
        SelectedTopping[]
    >([]);
    const [selectedNotes, setSelectedNotes] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);

    const [showCheckout, setShowCheckout] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris'>('cash');
    const [cashReceived, setCashReceived] = useState('');
    const [qrisConfirmed, setQrisConfirmed] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const filteredProducts = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        if (!keyword) return products;

        return products.filter((product) => {
            const productMatches = product.name
                .toLowerCase()
                .includes(keyword);

            const variantMatches = product.variants.some((variant) =>
                variant.variant_name.toLowerCase().includes(keyword),
            );

            return productMatches || variantMatches;
        });
    }, [products, search]);

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const grandTotal = cart.reduce(
        (total, item) =>
            total + getItemUnitPrice(item) * item.quantity,
        0,
    );

    const cashReceivedNumber = Number(cashReceived) || 0;
    const change = Math.max(0, cashReceivedNumber - grandTotal);

    const canCheckout =
        cart.length > 0 &&
        !isProcessing &&
        (
            paymentMethod === 'cash'
                ? cashReceivedNumber >= grandTotal
                : qrisConfirmed
        );

    const handleOpenCheckout = () => {
        if (cart.length === 0) return;

        setPaymentMethod('cash');
        setCashReceived('');
        setQrisConfirmed(false);
        setCheckoutError('');
        setShowCheckout(true);
    };

    const handleCheckout = () => {
        if (!canCheckout) return;

        setIsProcessing(true);
        setCheckoutError('');

        router.post(
            '/cashier/checkout',
            {
                payment_method: paymentMethod,

                cash_received:
                    paymentMethod === 'cash'
                        ? cashReceivedNumber
                        : null,

                qris_confirmed:
                    paymentMethod === 'qris'
                        ? qrisConfirmed
                        : null,

                items: cart.map((item) => ({
                    variant_id: item.id,
                    quantity: item.quantity,
                    notes: item.notes,
                    toppings: item.toppings.map((topping) => ({
                        id: topping.id,
                        portion_level: topping.portionLevel,
                    })),
                })),
            },
            {
                preserveScroll: true,

                onSuccess: () => {
                    setCart([]);
                    setShowCheckout(false);
                    setCashReceived('');
                    setQrisConfirmed(false);
                    setCheckoutError('');
                },

                onError: (errors) => {
                    const firstError = Object.values(errors)[0];

                    setCheckoutError(
                        String(firstError ?? 'Checkout gagal. Periksa kembali pesanan.')
                    );
                },

                onFinish: () => {
                    setIsProcessing(false);
                },
            },
        );
    };

    const handleSelectVariant = (
        product: Product,
        variant: ProductVariant,
    ) => {
        setSelectedVariant({
            id: variant.id,
            productName: product.name,
            variantName: variant.variant_name,
            price: Number(variant.price),
        });

        // Reset pilihan topping saat berganti varian.
        setSelectedToppings([]);
    };

    const handleToggleTopping = (topping: Topping) => {
        setSelectedToppings((current) => {
            const exists = current.some(
                (item) => item.id === topping.id,
            );

            if (exists) {
                return current.filter(
                    (item) => item.id !== topping.id,
                );
            }

            const normalPortion = topping.portions.find(
                (portion) => portion.portion_level === 'normal',
            );

            if (!normalPortion) return current;

            return [
                ...current,
                {
                    id: topping.id,
                    name: topping.name,
                    price: Number(topping.extra_price),
                    portionLevel: normalPortion.portion_level,
                    multiplier: Number(normalPortion.multiplier),
                },
            ];
        });
    };

    const handleChangePortion = (
        topping: Topping,
        portion: ToppingPortion,
    ) => {
        setSelectedToppings((current) =>
            current.map((item) =>
                item.id === topping.id
                    ? {
                          ...item,
                          portionLevel: portion.portion_level,
                          multiplier: Number(portion.multiplier),
                      }
                    : item,
            ),
        );
    };

    const handleAddToCart = () => {
        if (!selectedVariant) return;

        const notes = selectedNotes.trim();
        const lineKey = getLineKey(
            selectedVariant.id,
            selectedToppings,
            notes,
        );

        setCart((currentCart) => {
            const existingItem = currentCart.find(
                (item) => item.lineKey === lineKey,
            );

            if (existingItem) {
                return currentCart.map((item) =>
                    item.lineKey === lineKey
                        ? { ...item, quantity: item.quantity + 1 }
                        : item,
                );
            }

            return [
                ...currentCart,
                {
                    ...selectedVariant,
                    lineKey,
                    quantity: 1,
                    toppings: [...selectedToppings],
                    notes,
                },
            ];
        });

        setSelectedVariant(null);
        setSelectedToppings([]);
        setSelectedNotes('');
    };

    const handleQuantityChange = (
        lineKey: string,
        change: number,
    ) => {
        setCart((currentCart) =>
            currentCart.map((item) =>
                item.lineKey === lineKey
                    ? {
                          ...item,
                          quantity: Math.max(1, item.quantity + change),
                      }
                    : item,
            ),
        );
    };

    const handleRemoveItem = (lineKey: string) => {
        setCart((currentCart) =>
            currentCart.filter((item) => item.lineKey !== lineKey),
        );
    };

    return (
        <EsCemilLayout title="Transaksi POS">
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Transaksi POS
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Pilih produk, varian, dan topping untuk pesanan.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_380px]">
                    {/* KATALOG DAN PILIHAN TOPPING */}
                    <div className="space-y-5">
                        {/* Varian terpilih */}
                        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                                    <ShoppingCart size={22} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-orange-700">
                                        Varian yang dipilih
                                    </p>

                                    {selectedVariant ? (
                                        <>
                                            <p className="truncate font-semibold text-gray-900">
                                                {selectedVariant.productName} -{' '}
                                                {selectedVariant.variantName}
                                            </p>
                                            <p className="text-sm font-semibold text-orange-600">
                                                {formatRupiah(selectedVariant.price)}
                                            </p>
                                        </>
                                    ) : (
                                        <p className="text-sm text-gray-500">
                                            Belum ada varian yang dipilih.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Pencarian */}
                        <div className="relative">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                size={20}
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cari nama produk atau varian..."
                                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                            />
                        </div>

                        {/* Daftar produk */}
                        <div>
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-lg font-bold text-gray-900">
                                    Daftar Produk
                                </h2>

                                <span className="text-sm text-gray-500">
                                    {filteredProducts.length} produk
                                </span>
                            </div>

                            {filteredProducts.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-gray-300 bg-white px-4 py-12 text-center">
                                    <p className="font-medium text-gray-600">
                                        Produk tidak ditemukan.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {filteredProducts.map((product) => (
                                        <div
                                            key={product.id}
                                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                                        >
                                            <h3 className="font-bold text-gray-900">
                                                {product.name}
                                            </h3>

                                            {product.description && (
                                                <p className="mt-1 text-sm text-gray-500">
                                                    {product.description}
                                                </p>
                                            )}

                                            <div className="mt-4 space-y-2">
                                                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                    Pilih Varian
                                                </p>

                                                {product.variants.map((variant) => {
                                                    const isSelected =
                                                        selectedVariant?.id === variant.id;

                                                    const cartQuantity = cart
                                                        .filter(
                                                            (item) =>
                                                                item.id === variant.id,
                                                        )
                                                        .reduce(
                                                            (total, item) =>
                                                                total + item.quantity,
                                                            0,
                                                        );

                                                    return (
                                                        <button
                                                            key={variant.id}
                                                            type="button"
                                                            onClick={() =>
                                                                handleSelectVariant(
                                                                    product,
                                                                    variant,
                                                                )
                                                            }
                                                            className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${
                                                                isSelected
                                                                    ? 'border-orange-500 bg-orange-50'
                                                                    : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50/50'
                                                            }`}
                                                        >
                                                            <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-gray-700">
                                                                {variant.variant_name}

                                                                {cartQuantity > 0 && (
                                                                    <span className="shrink-0 rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-600">
                                                                        {cartQuantity}
                                                                    </span>
                                                                )}
                                                            </span>

                                                            <span className="shrink-0 text-sm font-semibold text-orange-600">
                                                                {formatRupiah(Number(variant.price))}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Pemilih topping */}
                        {selectedVariant && (
                            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                                <div className="mb-4">
                                    <h2 className="font-bold text-gray-900">
                                        Pilihan Topping
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Pilih satu atau beberapa topping. Takaran awal adalah normal.
                                    </p>
                                </div>

                                {toppings.length === 0 ? (
                                    <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                                        Belum ada topping aktif.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {toppings.map((topping) => {
                                            const selected =
                                                selectedToppings.find(
                                                    (item) =>
                                                        item.id === topping.id,
                                                );

                                            return (
                                                <div
                                                    key={topping.id}
                                                    className={`rounded-lg border p-4 transition ${
                                                        selected
                                                            ? 'border-orange-400 bg-orange-50/50'
                                                            : 'border-gray-200'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-3">
                                                        <label className="flex min-w-0 cursor-pointer items-center gap-3">
                                                            <input
                                                                type="checkbox"
                                                                checked={!!selected}
                                                                onChange={() =>
                                                                    handleToggleTopping(
                                                                        topping,
                                                                    )
                                                                }
                                                                className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-400"
                                                            />

                                                            <span className="font-semibold text-gray-800">
                                                                {topping.name}
                                                            </span>
                                                        </label>

                                                        <span className="shrink-0 text-sm font-semibold text-orange-600">
                                                            +{formatRupiah(Number(topping.extra_price))}
                                                        </span>
                                                    </div>

                                                    {selected && (
                                                        <div className="mt-4 pl-7">
                                                            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                                Takaran
                                                            </p>

                                                            <div className="flex flex-wrap gap-2">
                                                                {topping.portions.map(
                                                                    (portion) => {
                                                                        const active =
                                                                            selected.portionLevel ===
                                                                            portion.portion_level;

                                                                        return (
                                                                            <button
                                                                                key={portion.id}
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleChangePortion(
                                                                                        topping,
                                                                                        portion,
                                                                                    )
                                                                                }
                                                                                className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition ${
                                                                                    active
                                                                                        ? 'border-orange-500 bg-orange-500 text-white'
                                                                                        : 'border-gray-200 bg-white text-gray-600 hover:border-orange-300'
                                                                                }`}
                                                                            >
                                                                                {portion.portion_level}
                                                                            </button>
                                                                        );
                                                                    },
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Catatan untuk item yang akan ditambahkan */}
                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <label
                                        htmlFor="selected-item-notes"
                                        className="mb-2 block text-sm font-semibold text-gray-700"
                                    >
                                        Catatan pesanan (opsional)
                                    </label>
                                    <textarea
                                        id="selected-item-notes"
                                        value={selectedNotes}
                                        onChange={(event) =>
                                            setSelectedNotes(event.target.value)
                                        }
                                        rows={2}
                                        maxLength={500}
                                        placeholder="Contoh: topping dipisah, es sedikit, jangan terlalu manis..."
                                        className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                    />
                                    <p className="mt-1 text-right text-xs text-gray-400">
                                        {selectedNotes.length}/500 karakter
                                    </p>
                                </div>

                                {/* Ringkasan harga sebelum ditambahkan */}
                                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Harga item
                                        </p>
                                        <p className="font-bold text-gray-900">
                                            {formatRupiah(
                                                (selectedVariant?.price ?? 0) +
                                                    selectedToppings.reduce(
                                                        (total, item) =>
                                                            total + item.price,
                                                        0,
                                                    ),
                                            )}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleAddToCart}
                                        className="rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                                    >
                                        Tambah ke Keranjang
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* KERANJANG */}
                    <div className="rounded-xl border border-gray-200 bg-white shadow-sm xl:sticky xl:top-24">
                        <div className="flex items-center justify-between border-b border-gray-100 p-5">
                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Keranjang Pesanan
                                </h2>
                                <p className="mt-1 text-xs text-gray-500">
                                    {totalItems} item dalam pesanan
                                </p>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                                <ShoppingCart size={20} />
                            </div>
                        </div>

                        {cart.length === 0 ? (
                            <div className="px-5 py-12 text-center">
                                <ShoppingCart
                                    size={36}
                                    className="mx-auto text-gray-300"
                                />
                                <p className="mt-3 font-medium text-gray-500">
                                    Keranjang masih kosong.
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    Pilih varian produk untuk menambahkan pesanan.
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-[480px] space-y-4 overflow-y-auto p-5">
                                {cart.map((item) => {
                                    const unitPrice = getItemUnitPrice(item);

                                    return (
                                        <div
                                            key={item.lineKey}
                                            className="border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-gray-800">
                                                        {item.productName}
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {item.variantName}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveItem(item.lineKey)
                                                    }
                                                    className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                                                    title="Hapus item"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>

                                            {item.toppings.length > 0 && (
                                                <div className="mt-2 space-y-1 rounded-lg bg-gray-50 p-3">
                                                    {item.toppings.map((topping) => (
                                                        <div
                                                            key={topping.id}
                                                            className="flex justify-between gap-2 text-xs text-gray-600"
                                                        >
                                                            <span>
                                                                {topping.name} ({topping.portionLevel})
                                                            </span>
                                                            <span>
                                                                {formatRupiah(topping.price)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            <div className="mt-3">
                                                <label
                                                    htmlFor={`cart-notes-${item.lineKey}`}
                                                    className="mb-1 block text-xs font-semibold text-gray-500"
                                                >
                                                    Catatan pesanan
                                                </label>
                                                <textarea
                                                    id={`cart-notes-${item.lineKey}`}
                                                    value={item.notes}
                                                    onChange={(event) => {
                                                        const notes = event.target.value;

                                                        setCart((currentCart) =>
                                                            currentCart.map((cartItem) =>
                                                                cartItem.lineKey === item.lineKey
                                                                    ? {
                                                                        ...cartItem,
                                                                        notes,
                                                                        lineKey: getLineKey(
                                                                            cartItem.id,
                                                                            cartItem.toppings,
                                                                            notes,
                                                                        ),
                                                                    }
                                                                    : cartItem,
                                                            ),
                                                        );
                                                    }}
                                                    rows={2}
                                                    maxLength={500}
                                                    placeholder="Contoh: topping dipisah, es sedikit..."
                                                    className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                                />
                                            </div>

                                            <div className="mt-3 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleQuantityChange(
                                                                item.lineKey,
                                                                -1,
                                                            )
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
                                                        aria-label="Kurangi jumlah"
                                                    >
                                                        <Minus size={15} />
                                                    </button>

                                                    <span className="w-5 text-center text-sm font-semibold">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleQuantityChange(
                                                                item.lineKey,
                                                                1,
                                                            )
                                                        }
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100"
                                                        aria-label="Tambah jumlah"
                                                    >
                                                        <Plus size={15} />
                                                    </button>
                                                </div>

                                                <p className="font-bold text-gray-900">
                                                    {formatRupiah(
                                                        unitPrice * item.quantity,
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Total */}
                        <div className="space-y-3 border-t border-gray-100 bg-gray-50 p-5">
                            <div className="flex items-center justify-between text-sm text-gray-500">
                                <span>Total item</span>
                                <span>{totalItems}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="font-semibold text-gray-800">
                                    Total Pesanan
                                </span>
                                <span className="text-xl font-bold text-orange-600">
                                    {formatRupiah(grandTotal)}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleOpenCheckout}
                                disabled={cart.length === 0}
                                className="w-full rounded-lg bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                            >
                                Lanjutkan Pembayaran
                            </button>
                        </div>
                    </div>
                </div>

                {showCheckout && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                        <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
                            <div className="flex items-center justify-between border-b border-gray-100 p-5">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Pembayaran
                                    </h2>
                                    <p className="text-sm text-gray-500">
                                        Periksa pesanan sebelum menyelesaikan transaksi.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowCheckout(false)}
                                    disabled={isProcessing}
                                    className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="space-y-5 p-5">
                                <div className="rounded-xl bg-orange-50 p-4">
                                    <p className="text-sm text-orange-700">
                                        Total yang harus dibayar
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-orange-600">
                                        {formatRupiah(grandTotal)}
                                    </p>
                                    <p className="mt-1 text-xs text-orange-700">
                                        {totalItems} item pesanan
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-3 text-sm font-semibold text-gray-700">
                                        Metode Pembayaran
                                    </p>

                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPaymentMethod('cash');
                                                setQrisConfirmed(false);
                                                setCheckoutError('');
                                            }}
                                            className={`rounded-xl border p-4 text-left transition ${
                                                paymentMethod === 'cash'
                                                    ? 'border-orange-500 bg-orange-50'
                                                    : 'border-gray-200 hover:border-orange-300'
                                            }`}
                                        >
                                            <p className="font-semibold text-gray-800">
                                                Tunai
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Pembayaran uang tunai
                                            </p>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setPaymentMethod('qris');
                                                setQrisConfirmed(false);
                                                setCheckoutError('');
                                            }}
                                            className={`rounded-xl border p-4 text-left transition ${
                                                paymentMethod === 'qris'
                                                    ? 'border-orange-500 bg-orange-50'
                                                    : 'border-gray-200 hover:border-orange-300'
                                            }`}
                                        >
                                            <p className="font-semibold text-gray-800">
                                                QRIS
                                            </p>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Scan QR toko
                                            </p>
                                        </button>
                                    </div>
                                </div>

                                {paymentMethod === 'cash' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label
                                                htmlFor="cash-received"
                                                className="mb-2 block text-sm font-semibold text-gray-700"
                                            >
                                                Uang Diterima
                                            </label>

                                            <input
                                                id="cash-received"
                                                type="number"
                                                min="0"
                                                step="1000"
                                                value={cashReceived}
                                                onChange={(event) =>
                                                    setCashReceived(event.target.value)
                                                }
                                                placeholder="Masukkan nominal uang"
                                                className="w-full rounded-lg border border-gray-200 px-4 py-3 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                            />
                                        </div>

                                        <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                                            <span className="text-sm text-gray-600">
                                                Kembalian
                                            </span>
                                            <span className="font-bold text-green-600">
                                                {formatRupiah(change)}
                                            </span>
                                        </div>

                                        {cashReceived !== '' &&
                                            cashReceivedNumber < grandTotal && (
                                                <p className="text-sm text-red-500">
                                                    Uang yang diterima masih kurang.
                                                </p>
                                            )}
                                    </div>
                                )}

                                {paymentMethod === 'qris' && (
                                    <div className="space-y-4">
                                        <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 text-center">
                                            <div className="mb-3 flex items-center justify-center gap-2">
                                                <p className="font-semibold text-gray-800">
                                                    QR Pembayaran
                                                </p>

                                                {qris.mode === 'mock' && (
                                                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-700">
                                                        DEMO
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mx-auto flex w-full max-w-[260px] items-center justify-center rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
                                                <img
                                                    src={qris.image}
                                                    alt={
                                                        qris.mode === 'mock'
                                                            ? 'QR pembayaran demo'
                                                            : 'QRIS resmi toko'
                                                    }
                                                    className="aspect-square w-full rounded-lg object-contain"
                                                />
                                            </div>

                                            {qris.mode === 'mock' ? (
                                                <div className="mt-4 rounded-lg bg-amber-50 p-3">
                                                    <p className="text-xs font-semibold text-amber-800">
                                                        Mode Simulasi Pembayaran
                                                    </p>
                                                    <p className="mt-1 text-xs text-amber-700">
                                                        QR ini hanya untuk pengujian tampilan
                                                        dan bukan QRIS pembayaran sungguhan.
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="mt-3 text-xs text-gray-500">
                                                    Scan QR menggunakan aplikasi pembayaran
                                                    yang mendukung QRIS.
                                                </p>
                                            )}
                                        </div>

                                        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3">
                                            <input
                                                type="checkbox"
                                                checked={qrisConfirmed}
                                                onChange={(event) =>
                                                    setQrisConfirmed(event.target.checked)
                                                }
                                                className="mt-1 h-4 w-4 rounded text-orange-500 focus:ring-orange-400"
                                            />

                                            <span className="text-sm text-gray-700">
                                                {qris.mode === 'mock'
                                                    ? 'Saya memahami bahwa ini merupakan simulasi pembayaran.'
                                                    : 'Saya sudah memastikan pembayaran QRIS berhasil diterima melalui speaker atau aplikasi merchant.'}
                                            </span>
                                        </label>
                                    </div>
                                )}

                                {checkoutError && (
                                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                                        {checkoutError}
                                    </div>
                                )}

                                <div className="flex gap-3 border-t border-gray-100 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowCheckout(false)}
                                        disabled={isProcessing}
                                        className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Kembali
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        disabled={!canCheckout}
                                        className="flex-1 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                                    >
                                        {isProcessing
                                            ? 'Memproses...'
                                            : 'Konfirmasi Pembayaran'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </EsCemilLayout>
    );
}
