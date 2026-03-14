<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TableResource;
use App\Models\Table;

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
}
