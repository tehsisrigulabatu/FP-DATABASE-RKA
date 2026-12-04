import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, FolderOpen } from 'lucide-react';

type Category = {
    category_id: number;
    category_name: string;
};

type Props = {
    categories: Category[];
};

export default function Index({ categories }: Props) {
    const { delete: destroy } = useForm();

    const handleDelete = (id: number) => {
        if (confirm('Yakin mau hapus kategori ini? Data menu yang terkait mungkin akan error.')) {
            destroy(`/categories/${id}`);
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            <Head title="Daftar Kategori" />
            
            {/* Header dengan Tombol Tambah */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Kategori Menu ✎✧˚ ༘ ⋆｡˚📝</h1>
                    <p className="text-muted-foreground mt-1">
                        Kelola daftar kategori untuk mengelompokkan menu cafe.
                    </p>
                </div>
                <Button asChild className="bg-pink-200 hover:bg-pink-700">
                    <Link href="/categories/create">
                        <Plus className="mr-2 h-4 w-4" /> Tambah Kategori
                    </Link>
                </Button>
            </div>

            {/* Card Tabel */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Data Kategori</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3 font-semibold w-24">ID</th>
                                    <th className="px-6 py-3 font-semibold">Nama Kategori</th>
                                    <th className="px-6 py-3 font-semibold text-right w-48">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {categories.length > 0 ? (
                                    categories.map((cat) => (
                                        <tr key={cat.category_id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-6 py-4 font-medium text-muted-foreground">
                                                #{cat.category_id}
                                            </td>
                                            <td className="px-6 py-4 font-medium">
                                                {cat.category_name}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end space-x-2">
                                                    {/* Tombol Edit */}
                                                    <Button variant="outline" size="sm" asChild>
                                                        <Link href={`/categories/${cat.category_id}/edit`}>
                                                            <Edit className="h-4 w-4 mr-1" /> Edit
                                                        </Link>
                                                    </Button>
                                                    
                                                    {/* Tombol Hapus
                                                    <Button 
                                                        variant="destructive" 
                                                        size="sm" 
                                                        onClick={() => handleDelete(cat.category_id)}
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-1" /> Hapus
                                                    </Button> */}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    /* Tampilan Kalau Data Kosong */
                                    <tr>
                                        <td colSpan={3} className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                <FolderOpen className="h-12 w-12 text-gray-300 mb-3" />
                                                <p>Belum ada kategori yang ditambahkan.</p>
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