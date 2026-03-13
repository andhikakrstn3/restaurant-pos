<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Pelayan Satu',
            'email' => 'pelayan@pos.com',
            'password' => bcrypt('password'),
            'role' => 'pelayan',
        ]);

        User::create([
            'name' => 'Kasir Satu',
            'email' => 'kasir@pos.com',
            'password' => bcrypt('password'),
            'role' => 'kasir',
        ]);
    }
}
