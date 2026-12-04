import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// 1. Definisikan tipe data buat Kategori (buat dropdown)
type Category = {
    category_id: number;
    category_name: string;
};

type Props = {
    categories: Category[];
};

export default function Create({ categories }: Props) {
    // 2. Ganti field form-nya sesuai tabel menu_items
    const { data, setData, post, processing, errors } = useForm({
        category_id: '',
        menu_name: '',
        price: '',
        image: null as File | null,
        physical_stock: '',
        note: '',
    });

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!data.image) {
            setPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(data.image);
        setPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [data.image]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/menu-items', {
            forceFormData: true,
        });
    };

    return (
        <div className="p-6 max-w-md">
            <Head title="Tambah Menu" />
            <h1 className="text-2xl font-bold mb-4">Tambah Menu</h1>

            <form onSubmit={submit} className="space-y-4">
                {/* Dropdown Kategori */}
                <div>
                    <Label htmlFor="category_id">Kategori</Label>
                    <select
                        id="category_id"
                        value={data.category_id}
                        onChange={(e) => setData('category_id', e.target.value)}
                        className="w-full border p-2 rounded mt-1"
                    >
                        <option value="">-- Pilih Kategori --</option>
                        {categories.map((cat) => (
                            <option key={cat.category_id} value={cat.category_id}>
                                {cat.category_name}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && <p className="text-red-500 text-sm mt-1">{errors.category_id}</p>}
                </div>

                {/* Nama Menu */}
                <div>
                    <Label htmlFor="menu_name">Nama Menu</Label>
                    <Input
                        id="menu_name"
                        value={data.menu_name}
                        onChange={(e) => setData('menu_name', e.target.value)}
                        placeholder="Contoh: Nasi Goreng"
                    />
                    {errors.menu_name && <p className="text-red-500 text-sm mt-1">{errors.menu_name}</p>}
                </div>

                {/* Harga */}
                <div>
                    <Label htmlFor="price">Harga (Rp)</Label>
                    <Input
                        id="price"
                        type="number"
                        value={data.price}
                        onChange={(e) => setData('price', e.target.value)}
                        placeholder="Contoh: 25000"
                    />
                    {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
                </div>

                {/* Gambar Menu */}
                <div>
                    <Label htmlFor="image">Foto Menu</Label>
                    <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        required
                        onChange={(e) => setData('image', e.target.files?.[0] ?? null)}
                        className="mt-1"
                    />
                    {previewUrl && (
                        <img
                            src={previewUrl}
                            alt="Preview Foto Menu"
                            className="mt-2 h-32 w-32 object-cover rounded border"
                        />
                    )}
                    {errors.image && <p className="text-red-500 text-sm mt-1">{errors.image}</p>}
                </div>

                {/* Stok */}
                <div>
                    <Label htmlFor="physical_stock">Stok Fisik</Label>
                    <Input
                        id="physical_stock"
                        type="number"
                        value={data.physical_stock}
                        onChange={(e) => setData('physical_stock', e.target.value)}
                        placeholder="Contoh: 10"
                    />
                    {errors.physical_stock && <p className="text-red-500 text-sm mt-1">{errors.physical_stock}</p>}
                </div>

                <div>
                    <Label htmlFor="note">Note (Opsional)</Label>
                    <Input
                        id="note"
                        type="text"
                        value={data.note}
                        onChange={(e) => setData('note', e.target.value)}
                        placeholder="Contoh: Alasan perubahan stok..."
                    />
                    {errors.note && <p className="text-red-500 text-sm mt-1">{errors.note}</p>}
                </div>

                <div className="flex space-x-2 pt-2">
                    <Button type="submit" disabled={processing}>
                        Simpan
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/menu-items">Batal</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}