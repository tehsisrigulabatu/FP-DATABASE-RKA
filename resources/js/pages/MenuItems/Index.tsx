import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, Utensils, AlertCircle } from 'lucide-react';

type MenuItem = {
    menu_id: number;
    menu_name: string;
    category_id: number;
    price: number;
    image: string;
    physical_stock: number;
    category?: {
        category_id: number;
        category_name: string;
    };
    latest_stock_logs?: {
        note?: string | null;
    } | null;
    latestStockLogs?: {
        note?: string | null;
    } | null;
    is_active: boolean;
};

type Props = {
    menuItems: MenuItem[];
};

export default function Index({ menuItems }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Yakin mau hapus menu ini? Data transaksi yang terkait mungkin akan terpengaruh.')) {
            destroy(`/menu-items/${id}`);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <Head title="Daftar Menu" />
            
            {/* Header Halaman */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Katalog Menu ᵔ⤙ᵔ ⋆୨୧ ₊ﾟ🥡🥢 ⊹ɞ </h1>
                    <p className="text-muted-foreground mt-1">
                        Kelola daftar menu, harga, stok, dan ketersediaan barang.
                    </p>
                </div>
                <Button asChild className="bg-pink-200 hover:bg-pink-700">
                    <Link href="/menu-items/create">
                        <Plus className="mr-2 h-4 w-4" /> Tambah Menu
                    </Link>
                </Button>
            </div>

            {/* Card Tabel */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Data Menu</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3 font-semibold">Foto</th>
                                    <th className="px-6 py-3 font-semibold">Nama Menu</th>
                                    <th className="px-6 py-3 font-semibold">Kategori</th>
                                    <th className="px-6 py-3 font-semibold">Harga</th>
                                    <th className="px-6 py-3 font-semibold">Stok</th>
                                    <th className="px-6 py-3 font-semibold">Catatan Stok</th>
                                    <th className="px-6 py-3 font-semibold">Status</th>
                                    <th className="px-6 py-3 font-semibold text-right w-48">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {menuItems.length > 0 ? (
                                    menuItems.map((item) => {
                                        const stockNote =
                                            item.latest_stock_logs?.note ??
                                            item.latestStockLogs?.note ??
                                            'Tidak ada catatan';

                                        return (
                                            <tr key={item.menu_id} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4">
                                                    <img
                                                        src={`/storage/${item.image}`}
                                                        alt={item.menu_name}
                                                        className="h-12 w-12 object-cover rounded-md border"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 font-medium">
                                                    {item.menu_name}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-xs font-medium">
                                                        {item.category?.category_name || 'Tanpa Kategori'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-blue-600">
                                                    Rp {Number(item.price).toLocaleString('id-ID')}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-1">
                                                        {item.physical_stock <= 5 && (
                                                            <AlertCircle className="h-4 w-4 text-red-500" />
                                                        )}
                                                        <span className={item.physical_stock <= 5 ? 'text-red-600 font-bold' : ''}>
                                                            {item.physical_stock}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-muted-foreground">
                                                    {stockNote}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {item.is_active ? (
                                                        <span className="bg-green-100 text-green-700 border border-green-200 px-2.5 py-1 rounded-full text-xs font-semibold">Aktif</span>
                                                    ) : (
                                                        <span className="bg-gray-100 text-gray-600 border border-gray-200 px-2.5 py-1 rounded-full text-xs font-semibold">Nonaktif</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end space-x-2">
                                                        {/* Tombol Edit */}
                                                        <Button variant="outline" size="sm" asChild>
                                                            <Link href={`/menu-items/${item.menu_id}/edit`}>
                                                                <Edit className="h-4 w-4 mr-1" /> Edit
                                                            </Link>
                                                        </Button>
                                                        
                                                        {/* Tombol Hapus
                                                        <Button 
                                                            variant="destructive" 
                                                            size="sm" 
                                                            onClick={() => handleDelete(item.menu_id)}
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-1" /> Hapus
                                                        </Button> */}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    /* Tampilan Kalau Data Kosong */
                                    <tr>
                                        <td colSpan={8} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                <Utensils className="h-12 w-12 text-gray-300 mb-3" />
                                                <p>Belum ada menu yang ditambahkan.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}