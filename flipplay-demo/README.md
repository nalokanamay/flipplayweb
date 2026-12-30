# FlipPlay
Katalog media. Backend Laravel 13 + JWT (`flipplay-api`), frontend HTML/JS (`flipplay-web`).

## Menjalankan backend
```bash
cd flipplay-api
composer install
composer require php-open-source-saver/jwt-auth
php artisan vendor:publish --provider="PHPOpenSourceSaver\JWTAuth\Providers\LaravelServiceProvider"
# jika .env belum ada: cp .env.example .env && php artisan key:generate
php artisan jwt:secret
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```

## Menjalankan frontend
Buka folder `flipplay-web` dengan Live Server (port 5500). Alamat API ada di `config.js`.
Jika port berbeda, set `FRONTEND_URLS` di `.env` backend.

## Akun demo
| Role | Email | Password |
|---|---|---|
| user | user@flipplay.test | password123 |
| creator | creator@flipplay.test | password123 |

## Endpoint
| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | /api/auth/register | Tidak | - | Daftar (role user) |
| POST | /api/auth/login | Tidak | - | Login, dapat token |
| GET | /api/auth/me | Bearer | semua | Profil |
| POST | /api/auth/logout | Bearer | semua | Logout |
| GET | /api/media | Tidak | - | Daftar (`?search=`, `?page=`) |
| GET | /api/media/{id} | Tidak | - | Detail |
| GET | /api/creator/media | Bearer | creator | Daftar konten studio |
| GET | /api/creator/media/{id} | Bearer | creator | Detail konten studio |
| POST | /api/creator/media | Bearer | creator | Tambah + cover |
| PUT/PATCH | /api/creator/media/{id} | Bearer | creator | Ubah (multipart: POST + `_method=PATCH`) |
| DELETE | /api/creator/media/{id} | Bearer | creator | Hapus |
| GET | /api/users/{user}/collection | Bearer | diri sendiri | Lihat koleksi |
| POST | /api/users/{user}/collection | Bearer | diri sendiri | Tambah (`media_id`) |
| DELETE | /api/users/{user}/collection/{id} | Bearer | diri sendiri | Hapus dari koleksi |

## Postman
Import `FlipPlay.postman_collection.json`, jalankan berurutan dari atas (`php artisan db:seed` dulu). Pada request upload, pilih file di tab Body.
