
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Box,
    IceCreamCone,
    LogIn,
    Package,
    ShoppingCart,
    Users,
} from 'lucide-react';

const features = [
    {
        icon: ShoppingCart,
        title: 'Transaksi Cepat',
        description: 'Proses penjualan yang praktis dan efisien.',
    },
    {
        icon: Box,
        title: 'Manajemen Produk',
        description: 'Kelola menu es cemil, topping, dan varian dengan mudah.',
    },
    {
        icon: Package,
        title: 'Manajemen Stok',
        description: 'Pantau stok bahan baku dan dapatkan peringatan stok menipis.',
    },
    {
        icon: BarChart3,
        title: 'Laporan Lengkap',
        description: 'Lihat laporan penjualan, pengeluaran, dan performa usaha.',
    },
    {
        icon: Users,
        title: 'Multi Pengguna',
        description: 'Atur akses admin dan kasir sesuai kebutuhan.',
    },
];

export default function Welcome() {
    return (
        <>
            <Head title="Cemil.in — Point of Sale Es Cemil" />

            <div className="min-h-screen overflow-hidden bg-[#fffaf6] text-[#321713]">
                {/* Header */}
                <header className="sticky top-0 z-50 border-b border-orange-100 bg-white/90 backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
                        <a href="#beranda" className="flex items-center gap-3">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-white">
                                <IceCreamCone size={29} />
                            </span>
                            <span className="text-2xl font-extrabold tracking-tight">
                                Cemil.in
                            </span>
                        </a>

                        <nav className="hidden items-center gap-12 font-semibold md:flex">
                            <a href="#beranda" className="text-orange-700">Beranda</a>
                            <a href="#fitur" className="transition hover:text-orange-600">Fitur</a>
                            <a href="#tentang" className="transition hover:text-orange-600">Tentang</a>
                        </nav>

                        <Link
                            href="/login"
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
                        >
                            <LogIn size={20} />
                            <span className="hidden sm:inline">Masuk ke Aplikasi</span>
                            <span className="sm:hidden">Masuk</span>
                        </Link>
                    </div>
                </header>

                {/* Hero */}
                <main>
                    <section
                        id="beranda"
                        className="relative bg-gradient-to-br from-[#fff8f2] via-[#fff0e4] to-[#fffaf6]"
                    >
                        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10 lg:py-24">
                            <div className="relative z-10">
                                <span className="inline-flex rounded-full bg-orange-100 px-6 py-2 font-bold text-orange-700">
                                    Es Cemil POS
                                </span>

                                <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                                    Solusi Kasir Modern untuk Bisnis Es Cemil
                                </h1>

                                <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600">
                                    Cemil.in adalah aplikasi Point of Sale (POS)
                                    yang dirancang khusus untuk usaha es cemil.
                                    Kelola penjualan, produk, stok bahan baku,
                                    hingga laporan dengan mudah dan cepat.
                                </p>

                                <div className="mt-9 flex flex-wrap gap-4">
                                    <Link
                                        href="/login"
                                        className="flex items-center gap-3 rounded-xl bg-orange-500 px-7 py-4 text-lg font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-1 hover:bg-orange-600"
                                    >
                                        <LogIn size={23} />
                                        Masuk ke Aplikasi
                                    </Link>

                                    <a
                                        href="#fitur"
                                        className="flex items-center gap-2 rounded-xl border border-orange-600 px-7 py-4 text-lg font-bold text-orange-800 transition hover:bg-orange-50"
                                    >
                                        Pelajari Fitur
                                        <ArrowRight size={20} />
                                    </a>
                                </div>
                            </div>

                            {/* Ilustrasi dashboard */}
                            <div className="relative mx-auto w-full max-w-2xl">
                                <div className="absolute inset-8 rounded-[45%] bg-orange-200/70 blur-3xl" />

                                <div className="relative rounded-[2rem] border-[8px] border-[#4b3029] bg-white p-3 shadow-2xl shadow-orange-900/20">
                                    <div className="grid min-h-[340px] grid-cols-[105px_1fr] overflow-hidden rounded-2xl bg-[#fffaf6] sm:grid-cols-[135px_1fr]">
                                        <aside className="border-r border-orange-100 bg-white p-3">
                                            <div className="mb-6 flex items-center gap-2">
                                                <span className="rounded-full bg-orange-500 p-2 text-white">
                                                    <IceCreamCone size={17} />
                                                </span>
                                                <span className="text-xs font-extrabold">Cemil.in</span>
                                            </div>
                                            {['Dashboard', 'Produk', 'Topping', 'Stok', 'Laporan'].map((item, index) => (
                                                <div
                                                    key={item}
                                                    className={`mb-3 rounded-lg px-2 py-2 text-[10px] font-semibold sm:text-xs ${
                                                        index === 0
                                                            ? 'bg-orange-500 text-white'
                                                            : 'text-gray-500'
                                                    }`}
                                                >
                                                    {item}
                                                </div>
                                            ))}
                                        </aside>

                                        <div className="p-4 sm:p-5">
                                            <h3 className="mb-4 text-lg font-extrabold">Dashboard</h3>
                                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                                {[
                                                    ['Penjualan Hari Ini', 'Rp120.000'],
                                                    ['Transaksi Hari Ini', '7'],
                                                    ['Produk Terjual', '7'],
                                                ].map(([label, value]) => (
                                                    <div key={label} className="rounded-xl border border-orange-100 bg-white p-3 shadow-sm">
                                                        <p className="text-[9px] text-gray-500 sm:text-[10px]">{label}</p>
                                                        <p className="mt-2 text-sm font-extrabold sm:text-base">{value}</p>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-4 rounded-xl border border-orange-100 bg-white p-4 shadow-sm">
                                                <p className="font-bold">Grafik Penjualan</p>
                                                <div className="mt-5 flex h-32 items-end justify-around gap-2 border-b border-gray-200 px-2">
                                                    {[20, 32, 27, 45, 60, 95].map((height, index) => (
                                                        <div
                                                            key={index}
                                                            className="w-full max-w-8 rounded-t-md bg-orange-500"
                                                            style={{ height: `${height}%` }}
                                                        />
                                                    ))}
                                                </div>
                                                <div className="mt-2 flex justify-around text-[9px] text-gray-400">
                                                    {['01', '02', '03', '04', '05', '06'].map((day) => (
                                                        <span key={day}>{day} Des</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute -bottom-7 -left-5 flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-white bg-orange-500 text-white shadow-xl sm:-left-10 sm:h-36 sm:w-36">
                                    <IceCreamCone size={42} />
                                    <span className="mt-1 font-extrabold">Cemil.in</span>
                                </div>

                                <div className="absolute -right-3 -top-8 rotate-12 text-5xl text-orange-500">✦</div>
                                <div className="absolute -bottom-3 right-5 -rotate-12 text-4xl text-orange-400">✦</div>
                            </div>
                        </div>
                    </section>

                    {/* Fitur */}
                    <section id="fitur" className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
                        <div className="mb-12 text-center">
                            <h2 className="text-3xl font-extrabold sm:text-4xl">
                                Fitur Unggulan
                            </h2>
                            <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-orange-500" />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <article
                                        key={feature.title}
                                        className="rounded-2xl border border-orange-100 bg-white/80 px-5 py-7 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-100"
                                    >
                                        <Icon className="mx-auto text-orange-500" size={43} strokeWidth={1.8} />
                                        <h3 className="mt-5 text-lg font-extrabold">
                                            {feature.title}
                                        </h3>
                                        <p className="mt-3 leading-relaxed text-gray-600">
                                            {feature.description}
                                        </p>
                                    </article>
                                );
                            })}
                        </div>
                    </section>

                    {/* Tentang */}
                    <section id="tentang" className="border-t border-orange-100 bg-white/70 px-6 py-10 text-center">
                        <p className="text-gray-600">
                            Cemil.in — Point of Sale untuk Usaha Es Cemil
                        </p>
                        <p className="mt-2 text-sm text-gray-500">
                            © 2026 Cemil.in. Seluruh hak cipta dilindungi.
                        </p>
                    </section>
                </main>
            </div>
        </>
    );
}
