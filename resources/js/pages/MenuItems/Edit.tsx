import { Head, Link, useForm } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Category = {
    category_id: number;
    category_name: string;
};

type Props = {
    menuItem: {
        menu_id: number;
        category_id: number;
        menu_name: string;
        price: number;
        image: string;
        physical_stock: number;
        is_active: boolean;
        note?: string;
    };
    categories: Category[];
};

export default function Edit({ menuItem, categories }: Props) {
    // 1. MASUKIN SEMUA FIELD (Termasuk category_id, image baru, dan note stok)
    const { data, setData, post, transform, processing, errors } = useForm({
        category_id: menuItem.category_id,
        menu_name: menuItem.menu_name,
        price: menuItem.price,
        image: null as File | null,
        physical_stock: menuItem.physical_stock,
        note: "",
        is_active: Boolean(menuItem.is_active), // Paksa jadi boolean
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
        
        transform((formData: any) => ({
            ...formData,
            is_active: formData.is_active ? 1 : 0,
            _method: "put",
        }));

        post(`/menu-items/${menuItem.menu_id}`, {
            forceFormData: true,
            onError: (err: any) => console.log("Error validasi:", err),
        } as any);
    };

    return (
        <div className="p-6 max-w-md">
            <Head title="Edit Menu Item" />
            <h1 className="text-2xl font-bold mb-4">Edit Menu Item</h1>

            <form onSubmit={submit} className="space-y-4">
                {/* 2. INPUT KATEGORI */}
                <div>
                    <Label>Kategori</Label>
                    <select
                        value={data.category_id}
                        onChange={(e) =>
                            setData("category_id", Number(e.target.value))
                        }
                        className="w-full border p-2 rounded mt-1"
                    >
                        <option value="">-- Pilih Kategori --</option>
                        {categories.map((cat) => (
                            <option
                                key={cat.category_id}
                                value={cat.category_id}
                            >
                                {cat.category_name}
                            </option>
                        ))}
                    </select>
                    {errors.category_id && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.category_id}
                        </p>
                    )}
                </div>

                {/* 3. INPUT NAMA MENU */}
                <div>
                    <Label>Nama Menu</Label>
                    <Input
                        type="text"
                        value={data.menu_name}
                        onChange={(e) => setData("menu_name", e.target.value)}
                    />
                    {errors.menu_name && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.menu_name}
                        </p>
                    )}
                </div>

                {/* 4. INPUT HARGA */}
                <div>
                    <Label>Harga (Rp)</Label>
                    <Input
                        type="number"
                        value={data.price}
                        onChange={(e) =>
                            setData("price", Number(e.target.value))
                        }
                    />
                    {errors.price && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.price}
                        </p>
                    )}
                </div>

                {/* FOTO MENU (LAMA & GANTI BARU) */}
                <div>
                    <Label htmlFor="image">Foto Menu (Opsional jika ingin diganti)</Label>
                    {menuItem.image && (
                        <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-1">Foto saat ini:</p>
                            <img
                                src={`/storage/${menuItem.image}`}
                                alt={menuItem.menu_name}
                                className="h-28 w-28 object-cover rounded border"
                            />
                        </div>
                    )}
                    <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                            setData("image", e.target.files?.[0] ?? null)
                        }
                        className="mt-2"
                    />
                    {previewUrl && (
                        <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-1">Preview foto baru:</p>
                            <img
                                src={previewUrl}
                                alt="Preview Foto Baru"
                                className="h-28 w-28 object-cover rounded border"
                            />
                        </div>
                    )}
                    {errors.image && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.image}
                        </p>
                    )}
                </div>

                {/* 5. INPUT STOK */}
                <div>
                    <Label>Stok Fisik</Label>
                    <Input
                        type="number"
                        value={data.physical_stock}
                        onChange={(e) =>
                            setData("physical_stock", Number(e.target.value))
                        }
                    />
                    {errors.physical_stock && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.physical_stock}
                        </p>
                    )}
                </div>

                {/* CATATAN PERUBAHAN STOK (OPSIONAL) */}
                <div>
                    <Label htmlFor="note">Catatan Stok (Opsional)</Label>
                    <Input
                        id="note"
                        type="text"
                        value={data.note}
                        onChange={(e) => setData("note", e.target.value)}
                        placeholder="Contoh: Tumpah, basi, atau restock tambahan"
                    />
                    {errors.note && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.note}
                        </p>
                    )}
                </div>

                {/* 6. CHECKBOX STATUS AKTIF */}
                <div className="flex items-center space-x-2 pt-2">
                    <input
                        type="checkbox"
                        id="is_active"
                        checked={data.is_active}
                        onChange={(e) => setData("is_active", e.target.checked)}
                        className="w-4 h-4"
                    />
                    <Label htmlFor="is_active" className="cursor-pointer">
                        Menu Aktif (Bisa dijual)
                    </Label>
                    {errors.is_active && (
                        <p className="text-red-500 text-sm">
                            {errors.is_active}
                        </p>
                    )}
                </div>

                <div className="flex space-x-2 pt-4">
                    <Button type="submit" disabled={processing}>
                        {processing ? "Menyimpan..." : "Update"}
                    </Button>
                    <Button variant="outline" asChild>
                        <Link href="/menu-items">Batal</Link>
                    </Button>
                </div>
            </form>
        </div>
    );
}