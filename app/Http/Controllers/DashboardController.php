<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // $orders = Order::all(); 
        if ($user->role === 'admin') {
        // Tambahkan 'orderItems.menuItem'
            $orders = Order::with(['user', 'payment', 'orderItems.menuItem'])
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
        // Tambahkan 'orderItems.menuItem'
            $orders = Order::with(['user', 'payment', 'orderItems.menuItem'])
                ->where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->get();
     }


        return Inertia::render('Dashboard', [
            'orders' => $orders,
            'isAdmin' => $user->role === 'admin',
            'cafeName' => $cafeName = \App\Models\Setting::where('key', 'cafe_name')->first()?->value ?? 'Kafe Imut',
        ]);
    }
}