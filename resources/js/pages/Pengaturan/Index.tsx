import { Head, useForm, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';

type User = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'cashier';
    is_active: boolean;
};

type Props = {
    users: User[];
    taxRate: string;
    cafeName: string;
};

export default function Index({ users, taxRate, cafeName }: Props) {
    const [isUpdatingUser, setIsUpdatingUser] = useState(false);

    // ==========================================
    // 1. FORM PENGATURAN CAFE & PAJAK
    // ==========================================
    const { data, setData, post, processing, errors } = useForm({
        tax_rate: taxRate,
        cafe_name: cafeName,
    });

    const submitSettings = (e: React.FormEvent) => {
        e.preventDefault();
        post('/pengaturan/general');
    };

    // ==========================================
    // 2. FORM TAMBAH USER BARU (ADMIN/KASIR)
    // ==========================================
    const { 
        data: userData, 
        setData: setUserData, 
        post: postUser, 
        processing: processingUser, 
        errors: userErrors, 
        reset: resetUser 
    } = useForm({
        name: '',
        email: '',
        password: '',
        role: 'cashier', // Default-nya kasir
    });

    const submitNewUser = (e: React.FormEvent) => {
        e.preventDefault();
        // Tembak ke route yang udah kita bikin di Controller
        postUser('/pengaturan/users', {
            onSuccess: () => resetUser(), // Kosongkan form kalau sukses
        });
    };

    // ==========================================
    // 3. FUNGSI UPDATE USER (GANTI ROLE / STATUS)
    // ==========================================
    const handleUpdateUser = (user: User, newRole: string, newStatus: boolean) => {
        setIsUpdatingUser(true);
        router.put(`/pengaturan/users/${user.id}`, {
            role: newRole,
            is_active: newStatus,
        }, {
            preserveScroll: true,
            onFinish: () => setIsUpdatingUser(false),
        });
    };

    return (
        <div className="p-6 space-y-8 max-w-5xl mx-auto">
            <Head title="Pengaturan Aplikasi" />
            
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Pengaturan Aplikasi ✩˚｡⋆ </h1>
                <p className="text-muted-foreground mt-1">Kelola informasi cafe dan hak akses pengguna.</p>
            </div>

            {/* KARTU 1: PENGATURAN CAFE & PAJAK */}
            <Card>
                <CardHeader>
                    <CardTitle>Informasi Cafe & Pajak</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submitSettings} className="space-y-4 max-w-md">
                        <div>
                            <Label htmlFor="cafe_name">Nama Cafe</Label>
                            <Input 
                                id="cafe_name"
                                value={data.cafe_name} 
                                onChange={e => setData('cafe_name', e.target.value)} 
                                placeholder="Masukkan nama cafe"
                            />
                            {errors.cafe_name && <p className="text-red-500 text-sm mt-1">{errors.cafe_name}</p>}
                        </div>
                        <div>
                            <Label htmlFor="tax_rate">Pajak (%)</Label>
                            <Input 
                                id="tax_rate"
                                type="number" 
                                value={data.tax_rate} 
                                onChange={e => setData('tax_rate', e.target.value)} 
                                placeholder="Contoh: 10"
                            />
                            {errors.tax_rate && <p className="text-red-500 text-sm mt-1">{errors.tax_rate}</p>}
                        </div>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* KARTU 2: MANAJEMEN USER */}
            <Card>
                <CardHeader>
                    <CardTitle>Manajemen User & Hak Akses</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3">Nama</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Role</th>
                                    <th className="px-6 py-3">Status Akun</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-medium">{user.name}</td>
                                        <td className="px-6 py-4">{user.email}</td>
                                        
                                        {/* Dropdown Ubah Role */}
                                        <td className="px-6 py-4">
                                            <select
                                                value={user.role}
                                                onChange={(e) => handleUpdateUser(user, e.target.value, user.is_active)}
                                                className="border p-1.5 rounded bg-white text-sm"
                                                disabled={isUpdatingUser}
                                            >
                                                <option value="admin">Admin</option>
                                                <option value="cashier">Kasir</option>
                                            </select>
                                        </td>

                                        {/* Tombol Aktif/Nonaktif */}
                                        <td className="px-6 py-4">
                                            <Button
                                                variant={user.is_active ? 'destructive' : 'default'}
                                                size="sm"
                                                onClick={() => handleUpdateUser(user, user.role, !user.is_active)}
                                                disabled={isUpdatingUser}
                                                className={!user.is_active ? 'bg-green-600 hover:bg-green-700' : ''}
                                            >
                                                {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {users.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                                Belum ada data user.
                            </div>
                        )}
                    </div>

                    {/* FORM TAMBAH USER BARU */}
                    <div className="mt-8 border-t pt-6">
                        <h3 className="text-lg font-semibold mb-4">Tambah Pengguna Baru</h3>
                        <form onSubmit={submitNewUser} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                            <div className="md:col-span-1">
                                <Label>Nama</Label>
                                <Input value={userData.name} onChange={e => setUserData('name', e.target.value)} placeholder="Nama Lengkap" required />
                                {userErrors.name && <p className="text-red-500 text-xs mt-1">{userErrors.name}</p>}
                            </div>
                            <div className="md:col-span-1">
                                <Label>Email</Label>
                                <Input type="email" value={userData.email} onChange={e => setUserData('email', e.target.value)} placeholder="email@cafe.com" required />
                                {userErrors.email && <p className="text-red-500 text-xs mt-1">{userErrors.email}</p>}
                            </div>
                            <div className="md:col-span-1">
                                <Label>Password</Label>
                                <Input type="password" value={userData.password} onChange={e => setUserData('password', e.target.value)} placeholder="Min 8 karakter" required />
                                {userErrors.password && <p className="text-red-500 text-xs mt-1">{userErrors.password}</p>}
                            </div>
                            <div className="md:col-span-1">
                                <Label>Role</Label>
                                <select
                                    value={userData.role}
                                    onChange={(e) => setUserData('role', e.target.value)}
                                    className="w-full border p-2 rounded bg-white text-sm h-10 mt-0.5"
                                >
                                    <option value="cashier">Kasir</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="md:col-span-1 flex items-end h-full">
                                <Button type="submit" disabled={processingUser} className="w-full h-10 mt-6">
                                    {processingUser ? 'Menyimpan...' : 'Tambah User'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}