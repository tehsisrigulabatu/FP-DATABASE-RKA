<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\StockLog;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class PosController extends Controller
{
    // Tampilkan halaman kasir
    public function index()
    {
        // Ambil menu yang aktif aja, beserta kategorinya
        $menuItems = MenuItem::with('category')->where('is_active', true)->get();

        $taxRate = Setting::where('key', 'tax_rate')->first()?->value ?? 10; // Default 10% kalau belum ada setting
        $cafeName = Setting::where('key', 'cafe_name')->first()?->value ?? 'Kafe Imut';

        return Inertia::render('Kasir/Index', [
            'menuItems' => $menuItems,
            'taxRate' => (float) $taxRate,
            'cafeName' => $cafeName,
        ]);
    }

    // Proses transaksi
    public function store(Request $request)
    {
        // Validasi input dari keranjang
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.menu_id' => 'required|exists:menu_items,menu_id',
            'items.*.quantity' => 'required|integer|min:1',
            'order_type' => 'required|in:dine-in,takeaway',
            'tax_rate' => 'required|numeric|min:0',
            'payment_method' => 'required|in:cash,qris,transfer',
            'paid_amount' => 'required|numeric|min:0',
            'reference_number' => 'nullable|string|max:100',
        ]);

        try {
            DB::beginTransaction(); // Mulai transaksi database

            // 1. Hitung Total Harga
            $totalPrice = 0;
            foreach ($request->items as $item) {
                $menu = MenuItem::find($item['menu_id']);
                $totalPrice += $menu->price * $item['quantity'];
            }
            
            // Hitung pajak dan grand total
            $taxAmount = $totalPrice * ($request->tax_rate / 100);
            $grandTotal = $totalPrice + $taxAmount;

            // Cek uang cukup
            if ($request->paid_amount < $grandTotal) {
                return back()->withErrors(['paid_amount' => 'Uang yang dibayarkan kurang!']);
            }

            $lastQueue = \App\Models\Order::whereDate('created_at', \Carbon\Carbon::today())->max('queue_number');
            $nextQueue = $lastQueue ? $lastQueue + 1 : 1;

            // 2. Buat Order
            $order = Order::create([
                'user_id' => Auth::id(), // Kasir yang sedang login
                'queue_number' => $nextQueue, // Nomor antrean berikutnya
                'order_type' => $request->order_type,
                'tax_rate' => $request->tax_rate,
            ]);

            // 3. Simpan Item & Kurangi Stok
            foreach ($request->items as $item) {
                $menu = MenuItem::find($item['menu_id']);
                
                // Simpan order item
                OrderItem::create([
                    'order_id' => $order->order_id,
                    'menu_id' => $menu->menu_id,
                    'quantity' => $item['quantity'],
                    'sold_price' => $menu->price,
                ]);

                // Kurangi stok fisik menu
                $menu->decrement('physical_stock', $item['quantity']);

                // Catat di log stok
                StockLog::create([
                    'menu_id' => $menu->menu_id,
                    'user_id' => Auth::id(),
                    'order_id' => $order->order_id,
                    'change_qty' => -$item['quantity'], // minus karena stok keluar
                    'change_type' => 'sold',
                    'note' => 'Terjual via Kasir',
                ]);
            }

            // 4. Simpan Pembayaran
            Payment::create([
                'order_id' => $order->order_id,
                'payment_method' => $request->payment_method,
                'paid_amount' => $request->paid_amount,
                'change_amount' => $request->paid_amount - $grandTotal,
                'reference_number' => $request->reference_number,
            ]);

            DB::commit(); 

            $orderWithDetails = Order::with(['orderItems.menuItem', 'payment', 'user'])->find($order->order_id);
            $cafeName = Setting::where('key', 'cafe_name')->first()?->value ?? 'Kafe Imut';
            $orderWithDetails->setAttribute('cafe_name', $cafeName);

            return redirect()->back()
                ->with('success', 'Transaksi Berhasil!')
                ->with('receipt', $orderWithDetails); // Kirim data order untuk struk


        } catch (\Exception $e) {
            DB::rollBack(); // Batalkan semua kalau ada error
            return back()->withErrors(['error' => 'Terjadi kesalahan: ' . $e->getMessage()]);
        }
    }
}