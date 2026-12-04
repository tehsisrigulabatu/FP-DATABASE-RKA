<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\MenuItemController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SettingController;
use App\Models\Setting;

// Halaman Depan
// Route::inertia('/', 'welcome')->name('home');

Route::get('/', function () {
    // Ambil nama cafe dari database, kalau belum ada pakai default
    $cafeName = Setting::where('key', 'cafe_name')->first()?->value ?? 'Cafe Kita';
    
    return \Inertia\Inertia::render('welcome', [
        'cafeName' => $cafeName
    ]);
})->name('home');


Route::middleware(['auth'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    
    // 2. Kasir POS (Admin & Kasir bisa akses)
    Route::get('/kasir', [PosController::class, 'index'])->name('kasir.index');
    Route::post('/kasir', [PosController::class, 'store'])->name('kasir.store');
    
});

Route::middleware(['auth', 'isAdmin'])->group(function () {
    
    // CRUD Menu & Kategori (Cuma Admin yang boleh masuk)
    Route::resource('menu-items', MenuItemController::class);
    Route::resource('categories', CategoryController::class);
    
    Route::get('/pengaturan', [SettingController::class, 'index'])->name('pengaturan.index');
    Route::post('/pengaturan/general', [SettingController::class, 'updateSettings'])->name('pengaturan.update');
    Route::post('/pengaturan/users', [SettingController::class, 'storeUser'])->name('pengaturan.users.store');
    Route::put('/pengaturan/users/{user}', [SettingController::class, 'updateUser'])->name('pengaturan.users.update');
});

require __DIR__.'/settings.php';