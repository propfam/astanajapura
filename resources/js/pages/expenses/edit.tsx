
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { ArrowLeft, Save } from 'lucide-react';

interface Expense {
    id: number;
    category: string;
    amount: string | number;
    description: string | null;
}

interface EditExpenseProps {
    expense: Expense;
}

export default function EditExpense({ expense }: EditExpenseProps) {
    const { data, setData, put, processing, errors } = useForm({
        category: expense.category,
        amount: String(expense.amount),
        description: expense.description ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        put(`/admin/expenses/${expense.id}`);
    };

    return (
        <EsCemilLayout>
            <Head title="Edit Pengeluaran" />

            <div className="space-y-6">
                <div>
                    <Link
                        href="/admin/expenses"
                        className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600"
                    >
                        <ArrowLeft size={18} />
                        Kembali ke Pengeluaran
                    </Link>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Edit Pengeluaran
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Perbarui catatan pengeluaran operasional Es Cemil.
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Kategori Pengeluaran
                            </label>

                            <input
                                type="text"
                                value={data.category}
                                onChange={(e) =>
                                    setData('category', e.target.value)
                                }
                                placeholder="Contoh: Bahan Baku"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                required
                                maxLength={100}
                            />

                            {errors.category && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.category}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Jumlah Pengeluaran (Rp)
                            </label>

                            <input
                                type="number"
                                min="1"
                                step="0.01"
                                value={data.amount}
                                onChange={(e) =>
                                    setData('amount', e.target.value)
                                }
                                placeholder="Contoh: 50000"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                required
                            />

                            {errors.amount && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.amount}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Deskripsi
                                <span className="ml-1 font-normal text-gray-400">
                                    (Opsional)
                                </span>
                            </label>

                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Tuliskan keterangan pengeluaran..."
                                rows={4}
                                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                            />

                            {errors.description && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                            <Link
                                href="/admin/expenses"
                                className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={18} />
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </EsCemilLayout>
    );
}
