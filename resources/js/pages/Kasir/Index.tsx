import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Search } from 'lucide-react'; // <-- Tambah import Search

type MenuItem = {
    menu_id: number;
    menu_name: string;
    price: number;
    image: string;
    physical_stock: number;
    category: { category_name: string };
};

type CartItem = MenuItem & { quantity: number };

export default function Index({
    menuItems,
    taxRate,
    cafeName,
}: {
    menuItems: MenuItem[];
    taxRate: number;
    cafeName?: string;
}) {
    const page = usePage();
    const flash = (page.props as any).flash;
    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
    
    // --- 1. STATE UNTUK SEARCH ---
    const [searchQuery, setSearchQuery] = useState<string>('');
    
    const [showReceipt, setShowReceipt] = useState(false);

    const uniqueCategories = ['Semua', ...Array.from(new Set(menuItems.map(item => item.category?.category_name || 'Tanpa Kategori')))];

    // --- 2. GABUNGIN FILTER KATEGORI & SEARCH ---
    const filteredMenuItems = menuItems.filter(item => {
        const matchCategory = selectedCategory === 'Semua' || item.category?.category_name === selectedCategory;
        const matchSearch = item.menu_name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCategory && matchSearch;
    });

    const { data, setData, post, processing, errors } = useForm({
        items: [] as { menu_id: number; quantity: number }[],
        order_type: 'dine-in',
        tax_rate: taxRate,
        payment_method: 'cash',
        paid_amount: '', 
        reference_number: '',
    });

    const addToCart = (menu: MenuItem) => {
        const existing = cart.find((item) => item.menu_id === menu.menu_id);
        let newCart;
        if (existing) {
            newCart = cart.map((item) =>
                item.menu_id === menu.menu_id ? { ...item, quantity: item.quantity + 1 } : item
            );
        } else {
            newCart = [...cart, { ...menu, quantity: 1 }];
        }
        setCart(newCart);
        setData('items', newCart.map((i) => ({ menu_id: i.menu_id, quantity: i.quantity })));
    };

    const removeFromCart = (menuId: number) => {
        const newCart = cart.filter((item) => item.menu_id !== menuId);
        setCart(newCart);
        setData('items', newCart.map((i) => ({ menu_id: i.menu_id, quantity: i.quantity })));
    };

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const taxAmount = subtotal * (data.tax_rate / 100);
    const grandTotal = subtotal + taxAmount;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        post('/kasir', {
            ...data,
            paid_amount: Number(data.paid_amount) || 0, 
            onSuccess: (page: any) => {
                const newFlash = (page.props as any).flash;
                if (newFlash?.receipt) {
                    setShowReceipt(true);
                }
                setCart([]); 
                setData({
                    items: [],
                    order_type: 'dine-in',
                    tax_rate: taxRate,
                    payment_method: 'cash',
                    paid_amount: '',
                    reference_number: '',
                }); 
            },
        } as any);
    };

    const receiptCafeName = (page.props as any).flash?.receipt?.cafe_name || cafeName || (page.props as any).cafeName;

    return (
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Head title="Halaman Kasir" />

            {/* KIRI: Daftar Menu */}
            <div className="md:col-span-2">
                
                {/* HEADER & SEARCH BAR */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                    <h1 className="text-2xl font-bold">Pilih Menu</h1>
                    
                    {/* 3. INPUT SEARCH */}
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Cari menu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 bg-white"
                        />
                    </div>
                </div>
                
                {/* Tombol Filter Kategori */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {uniqueCategories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                                selectedCategory === cat 
                                ? 'bg-pink-600 text-white' 
                                : 'bg-pink-200 text-white hover:bg-pink-100'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredMenuItems.map((menu) => (
                        <Card key={menu.menu_id} className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => addToCart(menu)}>
                            <CardContent className="p-4">
                                <img
                                    src={`/storage/${menu.image}`}
                                    alt={menu.menu_name}
                                    className="w-full h-32 object-cover rounded-md mb-3"
                                />
                                <p className="font-semibold">{menu.menu_name}</p>
                                <p className="text-sm text-gray-500">{menu.category.category_name}</p>
                                <p className="text-blue-600 font-bold mt-2">Rp{Number(menu.price).toLocaleString('id-ID')}</p>
                                <p className="text-xs text-gray-400">Stok: {menu.physical_stock}</p>
                            </CardContent>
                        </Card>
                    ))}
                    
                    {/* State Kalau Menu Nggak Ketemu */}
                    {filteredMenuItems.length === 0 && (
                        <div className="col-span-2 lg:col-span-3 text-center py-10 text-gray-500">
                            Menu "{searchQuery}" tidak ditemukan.
                        </div>
                    )}
                </div>
            </div>

            {/* KANAN: Keranjang & Pembayaran */}
            <div>
                <Card className="sticky top-6">
                    <CardHeader>
                        <CardTitle>Keranjang</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                {cart.map((item) => (
                                    <div key={item.menu_id} className="flex items-center justify-between text-sm border-b pb-1">
                                        <span>{item.menu_name} (x{item.quantity})</span>
                                        <div className="flex items-center gap-2">
                                            <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                                            <button
                                                type="button"
                                                onClick={() => removeFromCart(item.menu_id)}
                                                className="text-red-500 hover:text-red-700"
                                                title="Batalkan item"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {cart.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Belum ada pesanan</p>}
                            </div>

                            <hr />
                            
                            <div className="flex justify-between font-semibold">
                                <span>Subtotal</span>
                                <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                            </div>
                            
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Pajak ({data.tax_rate}%)</span>
                                <span>Rp {taxAmount.toLocaleString('id-ID')}</span>
                            </div>

                            <div className="flex justify-between font-bold text-lg text-blue-600 border-t pt-2">
                                <span>Total</span>
                                <span>Rp {grandTotal.toLocaleString('id-ID')}</span>
                            </div>

                            <hr />

                            <div>
                                <Label>Tipe Pesanan</Label>
                                <select
                                    value={data.order_type}
                                    onChange={(e) => setData('order_type', e.target.value)}
                                    className="w-full border p-2 rounded mt-1"
                                >
                                    <option value="dine-in">Dine In</option>
                                    <option value="takeaway">Takeaway</option>
                                </select>
                            </div>

                            <div>
                                <Label>Metode Bayar</Label>
                                <select
                                    value={data.payment_method}
                                    onChange={(e) => setData('payment_method', e.target.value)}
                                    className="w-full border p-2 rounded mt-1"
                                >
                                    <option value="cash">Cash</option>
                                    <option value="qris">QRIS</option>
                                    <option value="transfer">Transfer</option>
                                </select>
                            </div>

                            <div>
                                <Label>Uang Diterima (Rp)</Label>
                                <Input
                                    type="number"
                                    value={data.paid_amount}
                                    onChange={(e) => setData('paid_amount', e.target.value)} 
                                    placeholder="0"
                                />
                                {errors.paid_amount && <p className="text-red-500 text-sm">{errors.paid_amount}</p>}
                            </div>

                            <Button type="submit" className="w-full" disabled={processing || cart.length === 0}>
                                Proses Pembayaran
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {/* Notifikasi Flash Message */}
            {flash?.success && (
                <div className="fixed bottom-4 right-4 bg-green-500 text-white p-4 rounded shadow-lg z-50">
                    {(page.props as any).flash.success}
                </div>
            )}

            {/* MODAL STRUK PEMBAYARAN */}
            {showReceipt && (page.props as any).flash?.receipt && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <Card className="w-full max-w-sm bg-white shadow-2xl relative">
                        <button
                            onClick={() => setShowReceipt(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <CardContent className="p-6">
                            <div className="text-center mb-6 border-b pb-4 mt-2">
                                {receiptCafeName && <h2 className="text-lg font-bold">{receiptCafeName}</h2>}
                                <p className="text-sm font-medium text-gray-700">Struk Pembayaran</p>
                                <p className="text-sm text-gray-500">Terima kasih telah berbelanja!</p>
                            </div>

                            <div className="text-sm mb-4 space-y-1">    
                                <div className="flex justify-between">
                                    <span>Nomor Antrean:</span>
                                    <span className="font-semibold">#{(page.props as any).flash.receipt.queue_number}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Kasir</span>
                                    <span>{(page.props as any).flash.receipt.user?.name || 'Kasir'}</span>
                                </div>
                            </div>

                            <hr className="my-2 border-dashed" />
                            
                            <div className="space-y-2 mb-4 text-sm max-h-40 overflow-y-auto pr-1">
                                {(page.props as any).flash.receipt.order_items.map((item: any) => (
                                    <div key={item.order_item_id} className="flex justify-between">
                                        <div> 
                                            <p>{item.menu_item.menu_name}</p>
                                            <p className="text-gray-500 text-xs">{item.quantity} x Rp{Number(item.sold_price).toLocaleString('id-ID')}</p>
                                        </div>
                                        <span className="font-semibold">Rp {(item.quantity * item.sold_price).toLocaleString('id-ID')}</span>
                                    </div>
                                ))}
                            </div>

                            <hr className="my-2 border-dashed" />

                            <div className="space-y-1 text-sm mb-6">
                                <div className="flex justify-between font-bold">
                                    <span>Total</span>
                                    <span>Rp {Number((page.props as any).flash.receipt.payment?.paid_amount).toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>Bayar</span>
                                    <span>Rp {Number((page.props as any).flash.receipt.payment?.paid_amount).toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-green-600 font-bold border-t pt-2 mt-2">
                                    <span>Kembalian</span>
                                    <span>Rp {Number((page.props as any).flash.receipt.payment?.change_amount).toLocaleString('id-ID')}</span>
                                </div>
                            </div>

                            <Button className="w-full" onClick={() => setShowReceipt(false)}>
                                Tutup Struk
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}