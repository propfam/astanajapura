import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Package,
    Layers,
    ClipboardList,
    Wallet,
    ChartNoAxesCombined,
    Users,
    ShoppingCart,
    Receipt,
    IceCreamCone,
    LogOut,
    Menu,
    X,
    PackageSearch,
} from 'lucide-react';

interface EsCemilLayoutProps {
    children: React.ReactNode;
    title?: string;
}

interface MenuItem {
    label: string;
    href: string;
    icon: React.ReactNode;
}

export default function EsCemilLayout({
    children,
    title = 'Dashboard',
}: EsCemilLayoutProps) {
    const { url, props } = usePage();

    const auth = (props as any).auth;
    const user = auth?.user;

    const role = user?.role ?? 'cashier';
    const isAdmin = role === 'admin';

    const [sidebarOpen, setSidebarOpen] = useState(false);

    const adminMenu: MenuItem[] = [
        {
            label: 'Dashboard',
            href: '/dashboard',
            icon: <LayoutDashboard size={19} />,
        },
        {
            label: 'Produk',
            href: '/products',
            icon: <Package size={19} />,
        },
        {
            label: 'Topping',
            href: '/admin/toppings',
            icon: <Layers size={19} />,
        },
        {
            label: 'Manajemen Stok',
            href: '/admin/ingredients',
            icon: <PackageSearch size={19} />,
        },
        {
            label: 'Resep dan Takaran',
            href: '/admin/recipes',
            icon: <ClipboardList size={19} />,
        },
        {
            label: 'Pengeluaran',
            href: '/admin/expenses',
            icon: <Wallet size={19} />,
        },
        {
            label: 'Laporan',
            href: '/admin/reports',
            icon: <ChartNoAxesCombined size={19} />,
        },
        {
            label: 'Pengguna',
            href: '/admin/users',
            icon: <Users size={19} />,
        },
    ];

    const cashierMenu: MenuItem[] = [
        {
            label: 'Dashboard',
            href: '/dashboard',
            icon: <LayoutDashboard size={19} />,
        },
        {
            label: 'Transaksi POS',
            href: '/cashier/pos',
            icon: <ShoppingCart size={19} />,
        },
        {
            label: 'Riwayat Transaksi',
            href: '/transactions',
            icon: <Receipt size={19} />,
        },
    ];

    const menu = isAdmin ? adminMenu : cashierMenu;

    return (
        <div className="min-h-screen bg-[#FFF9F3] text-gray-800">

            {/* Mobile Header */}
            <header className="flex items-center justify-between border-b bg-white px-4 py-3 md:hidden">
                <div className="flex items-center gap-2">
                    <IceCreamCone className="text-orange-500" />
                    <span className="font-bold">Es Cemil POS</span>
                </div>

                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="rounded-lg p-2 hover:bg-gray-100"
                    aria-label="Toggle sidebar"
                >
                    {sidebarOpen ? <X /> : <Menu />}
                </button>
            </header>

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-orange-100 bg-white transition-transform duration-300 md:translate-x-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Brand */}
                <div className="flex h-20 items-center gap-3 border-b border-orange-100 px-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white">
                        <IceCreamCone size={25} />
                    </div>

                    <div>
                        <h1 className="text-lg font-bold text-gray-900">
                            Es Cemil
                        </h1>
                        <p className="text-xs text-gray-500">
                            Point of Sale System
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Menu Utama
                    </p>

                    {menu.map((item) => {
                        const active =
                            url === item.href ||
                            (item.href !== '/dashboard' &&
                                url.startsWith(item.href + '/'));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                                    active
                                        ? 'bg-orange-500 text-white shadow-sm'
                                        : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                                }`}
                            >
                                {item.icon}
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User Profile */}
                <div className="border-t border-orange-100 p-4">
                    <div className="mb-3 flex items-center gap-3 px-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                            {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {user?.name ?? 'Pengguna'}
                            </p>
                            <p className="text-xs capitalize text-gray-500">
                                {role === 'admin' ? 'Administrator' : 'Kasir'}
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                    >
                        <LogOut size={18} />
                        Keluar
                    </Link>
                </div>
            </aside>

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="min-h-screen md:ml-64">
                {/* Topbar */}
                <header className="sticky top-0 z-30 hidden h-20 items-center justify-between border-b border-orange-100 bg-white/95 px-8 backdrop-blur md:flex">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            {title}
                        </h2>
                        <p className="text-sm text-gray-500">
                            Selamat datang di Es Cemil POS
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-sm font-semibold">
                                {user?.name ?? 'Pengguna'}
                            </p>
                            <p className="text-xs capitalize text-gray-500">
                                {role === 'admin' ? 'Administrator' : 'Kasir'}
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                            {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="p-4 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
