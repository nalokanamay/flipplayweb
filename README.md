# FlipPlay

Katalog media dengan backend Laravel 13 + JWT (`flipplay-demo/flipplay-api`) dan frontend HTML/JS (`flipplay-demo/flipplay-web`). Database bawaan: SQLite.

## Instalasi dan Menjalankan

Kebutuhan: PHP 8.4.1+, Composer, VS Code Live Server.

### Backend
```bash
cd flipplay-demo/flipplay-api
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```
Langkah `cp`, `key:generate`, dan `jwt:secret` hanya untuk instalasi baru (jika `.env` belum ada).

### Frontend
Buka folder `flipplay-demo/flipplay-web` dengan Live Server (port 5500). Alamat API ada di `config.js`. Jika port berbeda, set `FRONTEND_URLS` di `.env` backend.

## Akun Demo
| Role | Email | Password |
|---|---|---|
| user | user@flipplay.test | password123 |
| creator | creator@flipplay.test | password123 |

## Fitur dan Cara Penggunaan
| Fitur | Cara pakai |
|---|---|
| Daftar media | Buka `index.html` |
| Daftar akun | Buka `register.html` (role user) |
| Login dan logout | Menu Masuk / Keluar |
| Creator Studio: tambah, ubah, hapus, upload cover | Login sebagai creator, buka Creator Studio |
| Arsipkan dan kembalikan media | Login creator, Creator Studio, tombol Arsipkan / Kembalikan. Media arsip tidak tampil di katalog |
| Saring status | Creator Studio, pilihan "Saring status" (Semua, Aktif, Diarsipkan) |
| Cari media | API: `GET /api/media?search=` |
| Koleksi pengguna | API: `/api/users/{user}/collection` (lihat, tambah, hapus) |

## Pengujian API
Import `flipplay-demo/FlipPlay.postman_collection.json` ke Postman, jalankan `php artisan db:seed` dulu, lalu jalankan request berurutan. Pada request upload, pilih file di tab Body.

## Fitur Baru (UAP): Arsip Konten
Creator dapat menarik sementara konten dari katalog pengguna tanpa menghapus datanya, lalu mengembalikannya.

- `PATCH /api/creator/media/{id}/archive`
- `PATCH /api/creator/media/{id}/restore`
- `GET /api/creator/media?status=active|archived`

## Kendala / Belum Selesai
Tidak ada.
