# Restaurant POS System

Sistem Point of Sale (POS) untuk restoran dengan Laravel backend dan React frontend.

## Tech Stack

- **Backend:** Laravel 12.x (PHP 8.4), MySQL 8.0, Laravel Sanctum
- **Frontend:** React, Material UI, Vite
- **Infrastructure:** Docker Compose

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js & npm

### Setup

```bash
# 1. Clone dan masuk ke directory
git clone <repo-url>
cd restaurant-pos

# 2. Copy environment file
cp backend/.env.example backend/.env

# 3. Start semua services
docker compose up -d

# 4. Generate app key
docker compose exec app php artisan key:generate

# 5. Jalankan migrasi dan seeder
docker compose exec app php artisan migrate --seed

# 6. Install frontend dependencies dan jalankan
cd frontend
npm install
npm run dev
```

### Akses Aplikasi

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:5173   |
| API      | http://localhost:8080   |

### Akun Default

| Role    | Email            | Password |
|---------|------------------|----------|
| Pelayan | pelayan@pos.com  | password |
| Kasir   | kasir@pos.com    | password |

## API Endpoints

### Authentication
| Method | Endpoint       | Description           |
|--------|----------------|-----------------------|
| POST   | /api/login     | Login, returns token  |
| POST   | /api/logout    | Logout (auth)         |
| GET    | /api/user      | Get current user (auth)|

### Menu Items (auth required)
| Method | Endpoint              | Description      |
|--------|-----------------------|------------------|
| GET    | /api/menu-items       | List (search, filter by category) |
| POST   | /api/menu-items       | Create           |
| GET    | /api/menu-items/{id}  | Detail           |
| PUT    | /api/menu-items/{id}  | Update           |
| DELETE | /api/menu-items/{id}  | Delete           |

### Tables
| Method | Endpoint          | Description                          |
|--------|-------------------|--------------------------------------|
| GET    | /api/tables       | List all tables (public)             |
| GET    | /api/tables/{id}  | Detail with current order (auth)     |
| PUT    | /api/tables/{id}  | Update table status (auth)           |

### Orders (auth required)
| Method | Endpoint                            | Description          |
|--------|-------------------------------------|----------------------|
| GET    | /api/orders                         | List (filter status) |
| POST   | /api/orders                         | Open new order       |
| GET    | /api/orders/{id}                    | Detail with items    |
| POST   | /api/orders/{id}/items              | Add item             |
| PUT    | /api/orders/{id}/items/{itemId}     | Update quantity      |
| DELETE | /api/orders/{id}/items/{itemId}     | Remove item          |
| PUT    | /api/orders/{id}/close              | Close & calculate    |
| GET    | /api/orders/{id}/receipt            | Download PDF receipt |

## Fitur

- Login dengan role pelayan/kasir
- Dashboard publik dengan grid meja (warna menunjukkan 4 status: available, occupied, reserved, inactive)
- Manajemen status meja (klik atau klik kanan untuk ubah status)
- Quick Stats menampilkan jumlah meja per status
- CRUD menu items dengan search dan filter kategori
- Buat order dari meja available, tambah/edit/hapus item
- Halaman detail order dengan menu browser dan current order panel
- Close order otomatis menghitung total dan membebaskan meja
- Generate dan download receipt PDF

## Database Schema

- `users` - role: pelayan, kasir
- `tables` - status: available, occupied, reserved, inactive
- `menu_items` - category: appetizers, main_course, desserts, beverages, salads
- `orders` - status: open, closed
- `order_items` - quantity, unit_price, subtotal
