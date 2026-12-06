
import { Head, Link, useForm } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { ArrowLeft, Save } from 'lucide-react';
import type { FormEvent } from 'react';

type User = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'cashier';
};

type UserForm = {
    name: string;
    email: string;
    role: 'admin' | 'cashier';
    password: string;
    password_confirmation: string;
};

type Props = {
    user: User;
};

export default function EditUser({ user }: Props) {
    const { data, setData, put, processing, errors } = useForm<UserForm>({
        name: user.name,
        email: user.email,
        role: user.role,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(`/admin/users/${user.id}`);
    };

    return (
        <EsCemilLayout>
            <Head title="Edit Pengguna" />

            <div className="space-y-6">
                <div>
                    <Link
                        href="/admin/users"
                        className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-orange-600"
                    >
                        <ArrowLeft size={16} />
                        Kembali ke Manajemen Pengguna
                    </Link>

                    <h1 className="text-2xl font-semibold text-slate-900">
                        Edit Pengguna
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Perbarui informasi akun pengguna Es Cemil.
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Nama Lengkap
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Masukkan nama lengkap"
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                            />
                            {errors.name && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Email
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="contoh@email.com"
                                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                            />
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Role Pengguna
                            </label>
                            <select
                                value={data.role}
                                onChange={(e) =>
                                    setData('role', e.target.value as UserForm['role'])
                                }
                                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                            >
                                <option value="cashier">Kasir</option>
                                <option value="admin">Administrator</option>
                            </select>
                            {errors.role && (
                                <p className="mt-1 text-sm text-red-500">
                                    {errors.role}
                                </p>
                            )}
                        </div>

                        <div className="border-t border-slate-100 pt-5">
                            <h2 className="text-base font-semibold text-slate-800">
                                Ganti Password
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Kosongkan jika tidak ingin mengubah password.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Password Baru
                                </label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    placeholder="Minimal 8 karakter"
                                    autoComplete="new-password"
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                                {errors.password && (
                                    <p className="mt-1 text-sm text-red-500">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Konfirmasi Password Baru
                                </label>
                                <input
                                    type="password"
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Ulangi password baru"
                                    autoComplete="new-password"
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <Link
                                href="/admin/users"
                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={17} />
                                {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </EsCemilLayout>
    );
}
