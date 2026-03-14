<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddOrderItemRequest;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Table;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with(['table', 'user', 'items.menuItem']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        return OrderResource::collection($query->latest()->get());
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $table = Table::findOrFail($request->table_id);

        if ($table->status === 'occupied') {
            return response()->json(['message' => 'Table is already occupied'], 422);
        }

        $order = Order::create([
            'table_id' => $request->table_id,
            'user_id' => $request->user()->id,
            'status' => 'open',
            'notes' => $request->notes,
        ]);

        $table->update(['status' => 'occupied']);

        $order->load(['table', 'user', 'items.menuItem']);

        return response()->json(new OrderResource($order), 201);
    }

    public function show(Order $order): OrderResource
    {
        $order->load(['table', 'user', 'items.menuItem']);
        return new OrderResource($order);
    }

    public function addItem(AddOrderItemRequest $request, Order $order): JsonResponse
    {
        if ($order->status === 'closed') {
            return response()->json(['message' => 'Cannot add items to a closed order'], 422);
        }

        $menuItem = MenuItem::findOrFail($request->menu_item_id);

        $existingItem = $order->items()->where('menu_item_id', $menuItem->id)->first();

        if ($existingItem) {
            $newQuantity = $existingItem->quantity + $request->quantity;
            $existingItem->update([
                'quantity' => $newQuantity,
                'subtotal' => $menuItem->price * $newQuantity,
            ]);
        } else {
            $order->items()->create([
                'menu_item_id' => $menuItem->id,
                'quantity' => $request->quantity,
                'unit_price' => $menuItem->price,
                'subtotal' => $menuItem->price * $request->quantity,
                'notes' => $request->notes,
            ]);
        }

        $order->load(['table', 'user', 'items.menuItem']);

        return response()->json(new OrderResource($order));
    }

    public function updateItem(Request $request, Order $order, OrderItem $orderItem): JsonResponse
    {
        if ($order->status === 'closed') {
            return response()->json(['message' => 'Cannot modify a closed order'], 422);
        }

        $request->validate(['quantity' => 'required|integer|min:1']);

        $orderItem->update([
            'quantity' => $request->quantity,
            'subtotal' => $orderItem->unit_price * $request->quantity,
        ]);

        $order->load(['table', 'user', 'items.menuItem']);

        return response()->json(new OrderResource($order));
    }

    public function removeItem(Order $order, OrderItem $orderItem): JsonResponse
    {
        if ($order->status === 'closed') {
            return response()->json(['message' => 'Cannot modify a closed order'], 422);
        }

        $orderItem->delete();
        $order->load(['table', 'user', 'items.menuItem']);

        return response()->json(new OrderResource($order));
    }

    public function close(Order $order): JsonResponse
    {
        if ($order->status === 'closed') {
            return response()->json(['message' => 'Order is already closed'], 422);
        }

        $totalAmount = $order->items()->sum('subtotal');

        $order->update([
            'status' => 'closed',
            'total_amount' => $totalAmount,
            'closed_at' => now(),
        ]);

        $order->table->update(['status' => 'available']);
        $order->load(['table', 'user', 'items.menuItem']);

        return response()->json(new OrderResource($order));
    }

    public function receipt(Order $order)
    {
        $order->load(['table', 'user', 'items.menuItem']);

        $pdf = app('dompdf.wrapper');
        $pdf->loadView('receipt', ['order' => $order]);

        return $pdf->download("receipt-order-{$order->id}.pdf");
    }
}
