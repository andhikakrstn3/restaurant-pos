<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TableResource;
use App\Models\Table;
use Illuminate\Http\Request;

class TableController extends Controller
{
    public function index()
    {
        $tables = Table::with('currentOrder')->orderBy('number')->get();
        return TableResource::collection($tables);
    }

    public function show(Table $table): TableResource
    {
        $table->load('currentOrder.items.menuItem');
        return new TableResource($table);
    }

    public function update(Request $request, Table $table)
    {
        $validated = $request->validate([
            'status' => 'required|in:available,occupied,reserved,inactive',
        ]);

        if ($table->status === 'occupied' && $table->currentOrder) {
            return response()->json([
                'message' => 'Cannot change status of a table with an active order. Close the order first.',
            ], 422);
        }

        $table->update($validated);

        return new TableResource($table->load('currentOrder'));
    }
}
