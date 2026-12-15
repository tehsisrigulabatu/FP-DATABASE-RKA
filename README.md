# ☕ Cafe Point of Sales (POS) System
Aplikasi Point of Sales (POS) berbasis web yang dirancang khusus untuk memenuhi penugasan Final Project Mata Kuliah Basis Data. Aplikasi ini mencakup sistem kasir (transaksi), manajemen menu dan stok, manajemen pengguna (hak akses), hingga pelaporan penjualan secara real-time.

🚀 Teknologi yang Digunakan
Aplikasi ini dibangun menggunakan stack teknologi modern:

Backend: Laravel 11 (PHP)

Frontend: React.js dengan Inertia.js

Styling: Tailwind CSS & Shadcn UI (Laravel Chisel Starter Kit)

Database: MySQL

Autentikasi: Laravel Fortify

Build Tool: Vite

Cara menjalankan
```bash
git clone https://github.com/tehsisrigulabatu/FP-DATABASE-RKA.git
```

Di terminal 1
```bash
npm run dev
```

Di terminal 2
```bash
php artisan serve
```

![](public/images/home.png)
✨ Fitur Utama
1. Sistem Kasir (Point of Sales)
Katalog Menu Interaktif: Menampilkan daftar menu beserta foto, harga, dan sisa stok.

Pencarian & Filter: Fitur pencarian real-time dan filter berdasarkan kategori menu untuk mempercepat proses pemesanan.

Keranjang Belanja: Menghitung subtotal, pajak (otomatis dari sistem), dan total akhir.

![](public/images/cashier.png)

Cetak Struk Digital: Menampilkan pop-up struk pembayaran setelah transaksi berhasil, lengkap dengan detail kembalian.

Nomor Antrean Otomatis: Sistem penomoran antrean yang berurutan setiap harinya.

2. Manajemen Master Data (Khusus Admin)
Manajemen Kategori: Tambah, edit, dan hapus kategori menu (dilengkapi validasi referential integrity).

Manajemen Menu & Stok: Kelola nama menu, harga, foto, dan ketersediaan stok.

Status Ketersediaan: Fitur untuk menonaktifkan menu tertentu tanpa menghapus riwayatnya.

![](public/images/editmenu.png)

3. Manajemen Pengguna & Hak Akses (Role-Based Access Control)
Multi-Role: Pemisahan hak akses antara Admin dan Kasir.

Keamanan Login: Kasir yang dinonaktifkan oleh Admin tidak akan bisa login ke dalam sistem.

Manajemen Akun: Admin dapat menambahkan pengguna baru (Kasir/Admin), serta mengaktifkan/menonaktifkan akun.

4. Dashboard & Pelaporan
Ringkasan Statistik: Menampilkan total pendapatan, total transaksi, dan jumlah kasir aktif.

![](public/images/dashboard.png)

Riwayat Transaksi: Tabel riwayat penjualan yang dapat difilter berdasarkan transaksi milik kasir (jika login sebagai Kasir) atau seluruh transaksi (jika login sebagai Admin).

Cetak Ulang Struk: Fitur untuk melihat kembali detail struk transaksi masa lalu dari halaman Dashboard.
![](public/images/bills.png)

5. Pengaturan Aplikasi (Settings)
Kustomisasi Cafe: Admin dapat mengubah nama cafe yang akan muncul di halaman depan dan struk.

Pengaturan Pajak: Mengatur persentase pajak secara global. Nilai pajak ini dikunci (tidak bisa diubah oleh kasir) demi mencegah manipulasi saat transaksi.

🛡️ Keamanan & Integritas Data
No Hard Delete: Data transaksi dan menu yang sudah memiliki riwayat penjualan tidak dapat dihapus secara permanen untuk menjaga validitas laporan keuangan (Audit Trail).

![](public/images/usermanage.png)

Validasi Ganda: Validasi dilakukan di sisi Frontend (React) dan Backend (Laravel Controller) untuk memastikan data yang masuk bersih.

Proteksi Middleware: Route khusus Admin dilindungi oleh middleware khusus untuk mencegah akses tidak sah.
![](public/images/login.png)
