import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button'; 
import { Input } from '@/components/ui/input';   
import { Label } from '@/components/ui/label';  

export default function Create() {
    // Hook dari Inertia buat ngirim data ke backend
    const { data, setData, post, processing, errors } = useForm({
        category_name: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/categories'); // Kirim data ke Route store
    };

    return (
        <div className="p-6 max-w-md">
            <Head title="Tambah Kategori" />
            <h1 className="text-2xl font-bold mb-4">Tambah Kategori</h1>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label className="block mb-1">Nama Kategori</Label>
                    <Input
                        type="text"
                        value={data.category_name}
                        onChange={(e) => setData('category_name', e.target.value)}
                        className="w-full border p-2 rounded"
                        placeholder="Contoh: Makanan"
                    />
                    {errors.category_name && <p className="text-red-500 text-sm">{errors.category_name}</p>}
                </div>

                <div className="flex space-x-2">
                    <Button type="submit" disabled={processing} className="bg-green-500 text-white px-4 py-2 rounded">
                        Simpan
                    </Button>
                    <Link href="/categories" className="bg-gray-500 text-white px-4 py-2 rounded">
                        Batal
                    </Link>
                </div>
            </form>
        </div>
    );
}