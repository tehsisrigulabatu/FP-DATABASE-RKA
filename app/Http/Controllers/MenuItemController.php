<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use App\Models\Category;
use App\Models\StockLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class MenuItemController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $menuItems = MenuItem::with('category', 'latestStockLogs')->get();

        return Inertia::render('MenuItems/Index', [
            'menuItems' => $menuItems
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $categories = Category::all();

        return Inertia::render('MenuItems/Create', [
            'categories' => $categories
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,category_id',
            'menu_name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'image' => 'required|image|max:2048',
            'physical_stock' => 'required|integer|min:0',
            'note' => 'nullable|string|max:255',
        ]);

        $menuItem = MenuItem::create([
            'category_id' => $request->category_id,
            'menu_name' => $request->menu_name,
            'price' => $request->price,
            'image' => $request->file('image')->store('menu_images', 'public'),
            'physical_stock' => $request->physical_stock,
            'is_active' => true,
        ]);

        $imagePath = $request->file('image')->store('menu_images', 'public');

        if ((int) $request->physical_stock > 0) {
            $note = trim((string) $request->input('note', ''));
            StockLog::create([
                'menu_id' => $menuItem->menu_id,
                'user_id' => Auth::id(),
                'order_id' => null,
                'change_qty' => (int) $request->physical_stock,
                'change_type' => 'restock',
                'note' => $note !== '' ? $note : 'Menu di-restock',
            ]);
        }

        return redirect()->route('menu-items.index')->with('success', 'Menu item created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(MenuItem $menuItem)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(MenuItem $menuItem)
    {
        $categories = \App\Models\Category::all();
        return Inertia::render('MenuItems/Edit', [
            'menuItem' => $menuItem,
            'categories' => $categories
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, MenuItem $menuItem)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,category_id',
            'menu_name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'image' => 'nullable|image|max:2048',
            'physical_stock' => 'required|integer|min:0',
            'is_active' => 'required|boolean',
            'note' => 'nullable|string|max:255',
        ]);

        $oldStock = (int) $menuItem->physical_stock;
        $newStock = (int) $request->physical_stock;
        $diff = $newStock - $oldStock;

        $imagePath = $menuItem->image; // Default ke gambar lama

        if ($request->hasFile('image')) {
            if ($menuItem->image && Storage::disk('public')->exists($menuItem->image)) {
                Storage::disk('public')->delete($menuItem->image);

            }
            $imagePath = $request->file('image')->store('menu_images', 'public');
        }

        $menuItem->update([
            'category_id' => $request->category_id,
            'menu_name' => $request->menu_name,
            'price' => $request->price,
            'image' => $imagePath,
            'physical_stock' => $request->physical_stock,
            'is_active' => $request->is_active,
        ]);

        if ($diff !== 0) {
            $note = trim((string) $request->input('note', ''));
            if ($diff > 0) {
                StockLog::create([
                    'menu_id' => $menuItem->menu_id,
                    'user_id' => Auth::id(),
                    'order_id' => null,
                    'change_qty' => $diff,
                    'change_type' => 'restock',
                    'note' => $note !== '' ? $note : 'Menu di-restock',
                ]);
            } else {
                StockLog::create([
                    'menu_id' => $menuItem->menu_id,
                    'user_id' => Auth::id(),
                    'order_id' => null,
                    'change_qty' => $diff,
                    'change_type' => 'adjustment',
                    'note' => $note !== '' ? $note : 'Penyesuaian stok menu',
                ]);
            }
        }

        return redirect()->route('menu-items.index')->with('success', 'Menu item updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(MenuItem $menuItem)
    {
        if ($menuItem->image && Storage::disk('public')->exists($menuItem->image)) {
            Storage::disk('public')->delete($menuItem->image);
        }
        $menuItem->delete();

        return redirect()->route('menu-items.index')->with('success', 'Menu item deleted successfully.');
    }
}