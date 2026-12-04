import { Head, Link } from '@inertiajs/react';
import { login } from '@/routes';

export default function Welcome({cafeName}: {cafeName: string}) {
    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-white">
            <Head title="Welcome" />

            {/* KIRI: FOTO CAFE */}
            <div className="relative w-full lg:w-3/5 h-[50vh] lg:h-screen bg-gray-900">
                <img
                    src="images/cafe.jpg"
                    className="absolute inset-0 w-full h-full object-cover opacity-100"
                />
            </div>

            {/* KANAN: INFO & TOMBOL LOGIN */}
            <div className="flex w-full lg:w-2/5 items-center justify-center p-8 lg:p-12">
                <div className="w-full max-w-md space-y-6">
                    <h1 className="text-4xl font-extrabold text-gray-900 leading-tight">
                        Sistem Manajemen <br /> <span className="text-pink-300">{cafeName}</span>
                    </h1>
                    <p className="text-gray-500 text-lg">
                        Selamat datang! Silahkan masuk ♡
                    </p>

                    <div className="pt-8">
                        <Link
                            href={login()}
                            className="flex items-center justify-center w-full bg-pink-200 hover:bg-pink-50 text-white font-semibold py-4 rounded-lg transition-colors text-lg shadow-lg shadow-blue-200"
                        >
                            Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}