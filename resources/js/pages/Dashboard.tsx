import { Head } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Receipt, TrendingUp, Users, X } from 'lucide-react'; // <-- Tambah import X
import { useState } from 'react';
import { Button } from '@/components/ui/button'; // <-- Tambah import Button

// Tipe data disesuaikan dengan hasil query dari Controller
type Order = {
    order_id: number;
    queue_number: number;
    order_type: string;
    tax_rate?: number;
    tax_amount?: number;
    subtotal?: number;
    grand_total?: number;
    total_amount?: number;
    cafe_name?: string;
    created_at: string;
    user?: { name: string } | null;
    payment?: { payment_method: string; paid_amount: number; change_amount: number } | null;
    order_items?: { order_item_id: number; quantity: number; sold_price: number; menu_item: { menu_name: string } | null }[];
};

export default function Dashboard({
    orders,
    isAdmin,
    cafeName,
}: {
    orders: Order[];
    isAdmin: boolean;
    cafeName?: string;
}) {
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    
    // 1. Hitung total pendapatan (hanya hitung yang udah bayar)
    const totalRevenue = orders.reduce((sum, order) => {
        return sum + (order.payment ? Number(order.payment.paid_amount) : 0);
    }, 0);

    // 2. Hitung total transaksi
    const totalTransactions = orders.length;

    // 3. Hitung total kasir yang unik (kalau yang login Admin)
    const uniqueCashiers = new Set(orders.map(order => order.user?.name)).size;

    const selectedCafeName = selectedOrder?.cafe_name || cafeName;
    const selectedItems = selectedOrder?.order_items ?? [];
    const selectedSubtotal =
        selectedOrder?.subtotal !== undefined
            ? Number(selectedOrder.subtotal)
            : selectedItems.reduce(
                  (sum, item) => sum + Number(item.quantity) * Number(item.sold_price),
                  0
              );
    const selectedTaxRate =
        selectedOrder?.tax_rate !== undefined
            ? Number(selectedOrder.tax_rate)
            : selectedOrder?.tax_amount !== undefined && selectedSubtotal > 0
              ? Math.round((Number(selectedOrder.tax_amount) / selectedSubtotal) * 100)
              : selectedOrder?.payment && selectedSubtotal > 0
                ? Math.max(
                      0,
                      Math.round(
                          ((Number(selectedOrder.payment.paid_amount) -
                              Number(selectedOrder.payment.change_amount) -
                              selectedSubtotal) /
                              selectedSubtotal) *
                              100
                      )
                  )
                : 0;
    const selectedTaxAmount =
        selectedOrder?.tax_amount !== undefined
            ? Number(selectedOrder.tax_amount)
            : selectedSubtotal * (selectedTaxRate / 100);
    const selectedGrandTotal =
        selectedOrder?.grand_total !== undefined
            ? Number(selectedOrder.grand_total)
            : selectedOrder?.total_amount !== undefined
              ? Number(selectedOrder.total_amount)
              : selectedSubtotal + selectedTaxAmount;

    return (
        <div className="p-6 space-y-6">
            <Head title="Dashboard" />
            
            {/* Header Judul */}
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    {isAdmin ? 'Dashboard Admin ♡ ₊⁺ ✦ 📓 ⸝⸝ ‧₊˚ ☕️.' : 'Dashboard Kasir ♡ ⁺‧₊˚ ୭'}
                </h1>
                <p className="text-muted-foreground mt-1">
                    {isAdmin 
                        ? 'Pantau seluruh aktivitas penjualan dan transaksi kasir.' 
                        : 'Berikut adalah riwayat transaksi yang Anda layani.'}
                </p>
            </div>

            {/* Ringkasan Statistik */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            Rp {totalRevenue.toLocaleString('id-ID')}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Transaksi</CardTitle>
                        <Receipt className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalTransactions}</div>
                    </CardContent>
                </Card>

                {/* Card Kasir cuma muncul kalau yang login Admin */}
                {isAdmin && (
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Kasir Aktif</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{uniqueCashiers}</div>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Tabel Riwayat Transaksi */}
            <Card>
                <CardHeader>
                    <CardTitle>Riwayat Penjualan Terakhir</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto rounded-md border">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3 font-semibold">No. Antrean</th>
                                    <th className="px-6 py-3 font-semibold">Tipe Pesanan</th>
                                    {isAdmin && <th className="px-6 py-3 font-semibold">Kasir</th>}
                                    <th className="px-6 py-3 font-semibold">Metode Bayar</th>
                                    <th className="px-6 py-3 font-semibold text-right">Total Bayar</th>
                                    <th className="px-6 py-3 font-semibold text-right">Kembalian</th>
                                    <th className="px-6 py-3 font-semibold">Waktu</th>
                                    <th className="px-6 py-3 font-semibold text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {orders.map((order) => (
                                    <tr key={order.order_id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-6 py-4 font-medium">
                                            #{order.queue_number}
                                        </td>
                                        <td className="px-6 py-4 capitalize">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                order.order_type === 'dine-in' 
                                                ? 'bg-blue-100 text-blue-700' 
                                                : 'bg-pink-100 text-pink-700'
                                            }`}>
                                                {order.order_type.replace('-', ' ')}
                                            </span>
                                        </td>
                                        {isAdmin && (
                                            <td className="px-6 py-4">
                                                {order.user?.name || 'Unknown'}
                                            </td>
                                        )}
                                        <td className="px-6 py-4 uppercase font-medium text-xs">
                                            {order.payment?.payment_method || '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right font-semibold">
                                            {order.payment 
                                                ? `Rp ${Number(order.payment.paid_amount).toLocaleString('id-ID')}` 
                                                : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-right text-green-600 font-semibold">
                                            {order.payment ? `Rp ${Number(order.payment.change_amount).toLocaleString('id-ID')}` : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-muted-foreground">
                                            {new Date(order.created_at).toLocaleString('id-ID', {
                                                dateStyle: 'medium',
                                                timeStyle: 'short'
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {/* Tombol Lihat Struk (Pakai Button Chisel) */}
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                Struk
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {/* State Kalau Kosong */}
                        {orders.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                <Receipt className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                                <p>Belum ada transaksi yang tercatat.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* ========================================== */}
            {/* MODAL STRUK PEMBAYARAN DI DASHBOARD */}
            {/* ========================================== */}
            {selectedOrder && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <Card className="w-full max-w-sm bg-white shadow-2xl relative">
                        <button
                            onClick={() => setSelectedOrder(null)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                        >
                            <X className="h-6 w-6" />
                        </button>

                        <CardContent className="p-6">
                            <div className="text-center mb-6 border-b pb-4 mt-2">
                                {selectedCafeName && <h2 className="text-lg font-bold">{selectedCafeName}</h2>}
                                <p className="text-sm font-medium text-gray-700">Struk Pembayaran</p>
                                <p className="text-sm text-gray-500">Terima kasih telah berbelanja!</p>
                            </div>

                            <div className="text-sm mb-4 space-y-1">    
                                <div className="flex justify-between">
                                    <span>Nomor Antrean:</span>
                                    <span className="font-semibold">#{selectedOrder.queue_number}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Kasir</span>
                                    <span>{selectedOrder.user?.name || 'Kasir'}</span>
                                </div>
                            </div>

                            <hr className="my-2 border-dashed" />
                            
                            <div className="space-y-2 mb-4 text-sm max-h-40 overflow-y-auto pr-1">
                                {selectedItems.map((item) => (
                                    <div key={item.order_item_id} className="flex justify-between">
                                        <div> 
                                            <p>{item.menu_item?.menu_name || 'Menu Dihapus'}</p>
                                            <p className="text-gray-500 text-xs">{item.quantity} x Rp{Number(item.sold_price).toLocaleString('id-ID')}</p>
                                        </div>
                                        <span className="font-semibold">Rp {(item.quantity * item.sold_price).toLocaleString('id-ID')}</span>
                                    </div>
                                ))}
                            </div>

                            <hr className="my-2 border-dashed" />

                            <div className="space-y-1 text-sm mb-6">
                                <div className="flex justify-between text-gray-500">
                                    <span>Subtotal</span>
                                    <span>Rp {selectedSubtotal.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>Pajak ({selectedTaxRate}%)</span>
                                    <span>Rp {selectedTaxAmount.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between font-bold pt-1">
                                    <span>Total</span>
                                    <span>Rp {selectedGrandTotal.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>Bayar</span>
                                    <span>Rp {Number(selectedOrder.payment?.paid_amount).toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-green-600 font-bold border-t pt-2 mt-2">
                                    <span>Kembalian</span>
                                    <span>Rp {Number(selectedOrder.payment?.change_amount).toLocaleString('id-ID')}</span>
                                </div>
                            </div>

                            <Button className="w-full" onClick={() => setSelectedOrder(null)}>
                                Tutup Struk
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}