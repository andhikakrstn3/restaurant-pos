<?php

namespace Database\Seeders;

use App\Models\MenuItem;
use Illuminate\Database\Seeder;

class MenuItemSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            // Appetizers
            ['name' => 'Spring Rolls', 'description' => 'Crispy vegetable spring rolls with sweet chili sauce', 'price' => 35000, 'category' => 'appetizers'],
            ['name' => 'Chicken Satay', 'description' => 'Grilled chicken skewers with peanut sauce', 'price' => 40000, 'category' => 'appetizers'],
            ['name' => 'Soup of the Day', 'description' => 'Chef special daily soup', 'price' => 28000, 'category' => 'appetizers'],

            // Main Course
            ['name' => 'Nasi Goreng Special', 'description' => 'Indonesian fried rice with chicken, egg, and vegetables', 'price' => 55000, 'category' => 'main_course'],
            ['name' => 'Grilled Salmon', 'description' => 'Atlantic salmon with lemon butter sauce', 'price' => 120000, 'category' => 'main_course'],
            ['name' => 'Beef Rendang', 'description' => 'Slow-cooked beef in rich coconut curry', 'price' => 75000, 'category' => 'main_course'],
            ['name' => 'Mie Goreng', 'description' => 'Stir-fried noodles with vegetables and chicken', 'price' => 48000, 'category' => 'main_course'],
            ['name' => 'Ayam Bakar', 'description' => 'Grilled chicken with sambal and rice', 'price' => 58000, 'category' => 'main_course'],

            // Desserts
            ['name' => 'Es Cendol', 'description' => 'Traditional Indonesian dessert with coconut milk', 'price' => 22000, 'category' => 'desserts'],
            ['name' => 'Chocolate Lava Cake', 'description' => 'Warm chocolate cake with molten center', 'price' => 45000, 'category' => 'desserts'],
            ['name' => 'Pisang Goreng', 'description' => 'Fried banana with cheese and chocolate', 'price' => 25000, 'category' => 'desserts'],

            // Beverages
            ['name' => 'Es Teh Manis', 'description' => 'Sweet iced tea', 'price' => 10000, 'category' => 'beverages'],
            ['name' => 'Fresh Orange Juice', 'description' => 'Freshly squeezed orange juice', 'price' => 25000, 'category' => 'beverages'],
            ['name' => 'Kopi Susu', 'description' => 'Indonesian milk coffee', 'price' => 22000, 'category' => 'beverages'],
            ['name' => 'Mineral Water', 'description' => 'Bottled mineral water', 'price' => 8000, 'category' => 'beverages'],

            // Salads
            ['name' => 'Gado-Gado', 'description' => 'Indonesian mixed vegetable salad with peanut sauce', 'price' => 35000, 'category' => 'salads'],
            ['name' => 'Caesar Salad', 'description' => 'Romaine lettuce with caesar dressing and croutons', 'price' => 42000, 'category' => 'salads'],
        ];

        foreach ($items as $item) {
            MenuItem::create($item);
        }
    }
}
