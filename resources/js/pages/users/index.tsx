
import { Head, Link, router } from '@inertiajs/react';
import EsCemilLayout from '@/layouts/es-cemil-layout';
import { useState } from 'react';
import {
    Plus,
    Search,
    RotateCcw,
    Users,
    Pencil,
    Trash2,
    ChevronLeft,
    ChevronRight,
    ShieldCheck,
    UserRound,
} from 'lucide-react';

type User = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'cashier';
    created_at: string;
};

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

type PaginatedUsers = {
    data: User[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
};

type Props = {
    users: PaginatedUsers;
    filters: {
        search: string;
        role: string;
    };
    currentUserId: number;
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

export default function UserIndex({
    users,
    filters,
    currentUserId,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [role, setRole] = useState(filters.role ?? '');

    const applyFilters = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/users',
            { search, role },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setRole('');

        router.get(
            '/admin/users',
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const deleteUser = (user: User) => {
        if (user.id === currentUserId) {
            window.alert('Anda tidak dapat menghapus akun sendiri.');
            return;
        }

        const confirmed = window.confirm(
            `Yakin ingin menghapus akun "${user.name}"?`,
        );

        if (!confirmed) return;

        router.delete(`/admin/users/${user.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <EsCemilLayout>
            <Head title="Manajemen Pengguna" />

            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Manajemen Pengguna
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola akun administrator dan kasir Es Cemil.
                    </p>
                </div>

                {/* Ringkasan */}
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-6">
                    <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-white p-3 text-orange-600">
                            <Users size={26} />
                        </div>

                        <div>
                            <p className="text-sm font-medium text-orange-700">
                                Total Pengguna
                            </p>
                            <h2 className="mt-1 text-2xl font-bold text-orange-600">
                                {users.total} Akun
                            </h2>
                            <p className="mt-1 text-xs text-orange-600">
                                Total akun sesuai filter yang dipilih
                            </p>
                        </div>
                    </div>
                </div>

                {/* Filter */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">
                            Filter Pengguna
                        </h2>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="flex items-center gap-2 text-sm text-slate-500 hover:text-orange-600"
                        >
                            <RotateCcw size={16} />
                            Reset
                        </button>
                    </div>

                    <form onSubmit={applyFilters}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Cari Pengguna
                                </label>

                                <div className="relative">
                                    <Search
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari nama atau email..."
                                        className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Role Pengguna
                                </label>

                                <select
                                    value={role}
                                    onChange={(e) =>
                                        setRole(e.target.value)
                                    }
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                >
                                    <option value="">Semua Role</option>
                                    <option value="admin">Administrator</option>
                                    <option value="cashier">Kasir</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                            <button
                                type="submit"
                                className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                            >
                                <Search size={17} />
                                Terapkan Filter
                            </button>
                        </div>
                    </form>
                </div>

                {/* Daftar Pengguna */}
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Daftar Pengguna
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Menampilkan {users.from ?? 0}–
                                {users.to ?? 0} dari {users.total} pengguna
                            </p>
                        </div>

                        <Link
                            href="/admin/users/create"
                            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                        >
                            <Plus size={18} />
                            Tambah Pengguna
                        </Link>
                    </div>

                    {users.data.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[800px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4">
                                                Pengguna
                                            </th>
                                            <th className="px-6 py-4">
                                                Role
                                            </th>
                                            <th className="px-6 py-4">
                                                Tanggal Bergabung
                                            </th>
                                            <th className="px-6 py-4 text-center">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {users.data.map((user) => (
                                            <tr
                                                key={user.id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="rounded-full bg-orange-50 p-2 text-orange-600">
                                                            <UserRound size={20} />
                                                        </div>

                                                        <div>
                                                            <p className="font-semibold text-slate-900">
                                                                {user.name}
                                                                {user.id === currentUserId && (
                                                                    <span className="ml-2 rounded-full bg-green-50 px-2 py-1 text-[10px] font-medium text-green-700">
                                                                        Anda
                                                                    </span>
                                                                )}
                                                            </p>

                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {user.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    {user.role === 'admin' ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
                                                            <ShieldCheck size={14} />
                                                            Administrator
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                                            <UserRound size={14} />
                                                            Kasir
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                                                    {formatDate(user.created_at)}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Link
                                                            href={`/admin/users/${user.id}/edit`}
                                                            title="Edit pengguna"
                                                            className="rounded-lg border border-orange-200 p-2 text-orange-600 transition hover:bg-orange-50"
                                                        >
                                                            <Pencil size={16} />
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            title={
                                                                user.id === currentUserId
                                                                    ? 'Tidak dapat menghapus akun sendiri'
                                                                    : 'Hapus pengguna'
                                                            }
                                                            disabled={
                                                                user.id === currentUserId
                                                            }
                                                            onClick={() =>
                                                                deleteUser(user)
                                                            }
                                                            className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-slate-500">
                                    Halaman {users.current_page} dari{' '}
                                    {users.last_page}
                                </p>

                                <div className="flex flex-wrap items-center gap-1">
                                    {users.links.map((link, index) => {
                                        const isPrevious = index === 0;
                                        const isNext =
                                            index === users.links.length - 1;

                                        if (
                                            link.label.includes('Previous') ||
                                            link.label.includes('Next')
                                        ) {
                                            return (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    disabled={!link.url}
                                                    onClick={() =>
                                                        link.url &&
                                                        router.get(
                                                            link.url,
                                                            {},
                                                            {
                                                                preserveState: true,
                                                                preserveScroll: true,
                                                            },
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    aria-label={
                                                        isPrevious
                                                            ? 'Halaman sebelumnya'
                                                            : isNext
                                                              ? 'Halaman berikutnya'
                                                              : link.label
                                                    }
                                                >
                                                    {isPrevious ? (
                                                        <ChevronLeft size={18} />
                                                    ) : (
                                                        <ChevronRight size={18} />
                                                    )}
                                                </button>
                                            );
                                        }

                                        return (
                                            <button
                                                key={index}
                                                type="button"
                                                disabled={!link.url}
                                                onClick={() =>
                                                    link.url &&
                                                    router.get(
                                                        link.url,
                                                        {},
                                                        {
                                                            preserveState: true,
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                                className={`min-w-9 rounded-lg px-3 py-2 text-sm ${
                                                    link.active
                                                        ? 'bg-orange-500 font-semibold text-white'
                                                        : 'text-slate-600 hover:bg-slate-100'
                                                }`}
                                            >
                                                {link.label.replace(
                                                    /&raquo;|&laquo;/g,
                                                    '',
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="mb-4 rounded-full bg-orange-50 p-5 text-orange-500">
                                <Users size={32} />
                            </div>

                            <h3 className="font-semibold text-slate-900">
                                Belum Ada Pengguna
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-slate-500">
                                Tidak ada pengguna yang sesuai dengan filter.
                                Silakan tambahkan akun baru.
                            </p>

                            <Link
                                href="/admin/users/create"
                                className="mt-5 flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                            >
                                <Plus size={18} />
                                Tambah Pengguna
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </EsCemilLayout>
    );
}
