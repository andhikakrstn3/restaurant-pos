<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MenuItemController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\TableController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

// Public routes
Route::get('/tables', [TableController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Menu Items
    Route::apiResource('menu-items', MenuItemController::class);

    // Tables
    Route::get('/tables/{table}', [TableController::class, 'show']);
    Route::put('/tables/{table}', [TableController::class, 'update']);

    // Orders
    Route::apiResource('orders', OrderController::class)->except(['update', 'destroy']);
    Route::post('/orders/{order}/items', [OrderController::class, 'addItem']);
    Route::put('/orders/{order}/items/{orderItem}', [OrderController::class, 'updateItem']);
    Route::delete('/orders/{order}/items/{orderItem}', [OrderController::class, 'removeItem']);
    Route::put('/orders/{order}/close', [OrderController::class, 'close']);
    Route::get('/orders/{order}/receipt', [OrderController::class, 'receipt']);
});
