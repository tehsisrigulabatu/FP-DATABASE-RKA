<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SettingController extends Controller
{
    public function index()
    {
        $users = User::orderBy('created_at', 'desc')->get();
        
        // Ambil setting, kalau belum ada di database, kasih nilai default
        $taxRate = Setting::where('key', 'tax_rate')->first()?->value ?? '10';
        $cafeName = Setting::where('key', 'cafe_name')->first()?->value ?? 'Isi di sini';

        return Inertia::render('Pengaturan/Index', [
            'users' => $users,
            'taxRate' => $taxRate,
            'cafeName' => $cafeName
        ]);
    }

    public function updateSettings(Request $request)
    {
        $request->validate([
            'tax_rate' => 'required|numeric|min:0',
            'cafe_name' => 'required|string|max:100'
        ]);

        // Simpan atau Update ke database
        Setting::updateOrCreate(['key' => 'tax_rate'], ['value' => $request->tax_rate]);
        Setting::updateOrCreate(['key' => 'cafe_name'], ['value' => $request->cafe_name]);

        return back()->with('success', 'Pengaturan berhasil disimpan!');
    }

    public function storeUser(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:8',
            'role' => 'required|in:admin,cashier'
        ]);

        \App\Models\User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => \Illuminate\Support\Facades\Hash::make($request->password),
            'role'=> $request->role,
            'is_active' => true
        ]);

        return back()->with('success', 'akun berhasil dibuat');
    }

    // Pindahin fungsi update user dari UserController ke sini
    public function updateUser(Request $request, User $user)
    {
        $request->validate([
            'role' => 'required|in:admin,cashier',
            'is_active' => 'required|boolean',
        ]);

        if ($user->is($request->user()) && $request->is_active == false) {
            return back()->with('error', 'Kamu tidak bisa menonaktifkan akunmu sendiri!');
        }

        $user->update([
            'role' => $request->role,
            'is_active' => $request->is_active,
        ]);

        return back()->with('success', 'Data user berhasil diupdate!');
    }
}