<?php

namespace Database\Seeders;

use App\Models\Table;
use Illuminate\Database\Seeder;

class TableSeeder extends Seeder
{
    public function run(): void
    {
        for ($i = 1; $i <= 20; $i++) {
            Table::create([
                'number' => $i,
                'capacity' => match (true) {
                    $i <= 8 => 2,
                    $i <= 14 => 4,
                    $i <= 18 => 6,
                    default => 8,
                },
                'status' => match ($i) {
                    17, 18 => 'reserved',
                    19, 20 => 'inactive',
                    default => 'available',
                },
            ]);
        }
    }
}
