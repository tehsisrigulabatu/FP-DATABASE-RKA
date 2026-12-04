import { Head, Link, useForm } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Edit({ category }: { category: any }) {
    const { data, setData, put, processing, errors } = useForm({
        category_name: category.category_name,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(`/categories/${category.category_id}`, {
            onError: (err) => console.log("Error validasi:", err),
        });
    };

    return (
        <div className="p-6 max-w-md">
            <Head title="Edit Kategori" />
            <h1 className="text-2xl font-bold mb-4">Edit Kategori</h1>

            <form onSubmit={submit} className="space-y-4">
                
                {/* 1. INPUT NAMA KATEGORI (Ini dibenerin biar nggak manggil categories.map) */}
                <div>
                    <Label>Nama Kategori</Label>
                    <Input
                        type="text"
                        value={data.category_name}
                        onChange={(e) => setData("category_name", e.target.value)}
                    />
                    {errors.category_name && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.category_name}
                        </p>
                    )}
                </div>

                <div className="flex space-x-2 pt-4">
                    <Button type="submit" disabled={processing}>
                        {processing ? "Menyimpan..." : "Update"}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/categories">Batal</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}