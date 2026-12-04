<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class IsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        // Kalau yang login bukan admin, tendang ke halaman kasir
        if (Auth::check() && Auth::user()->role !== 'admin') {
            return redirect('/kasir')->with('error', 'Akses ditolak! Halaman ini hanya untuk Admin.');
        }

        return $next($request);
    }
}