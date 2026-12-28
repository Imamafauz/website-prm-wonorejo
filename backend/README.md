# Backend PRM Wonorejo

Backend menggunakan Django 6, Django REST Framework, JWT, drf-spectacular, dan uv. `uv.lock` mengunci dependency untuk lingkungan lokal dan deployment.

## Pengembangan lokal (PowerShell)

```powershell
uv sync
Copy-Item .env.example .env
# Buat SECRET_KEY lokal acak sebelum run; jangan commit backend/.env.
uv run python manage.py migrate
uv run python manage.py runserver
```

Swagger: `http://127.0.0.1:8000/api/docs/`. Admin: `http://127.0.0.1:8000/admin/`.

Pada Docker Compose, API memakai PostgreSQL, berjalan dengan `DEBUG=False`, menyajikan static admin lewat WhiteNoise, dan menjalankan migrasi otomatis sebelum Gunicorn. MEDIA file lokal disajikan untuk kebutuhan Compose dan disimpan pada volume `uploaded_media`; deployment sebaiknya mengonfigurasi object storage.

## API yang disediakan

- Publik: `/api/profil/`, `/api/pengurus/`, `/api/layanan/`, `/api/berita/`, `/api/agenda/`, `/api/tautan/`, dan `POST /api/pesan/`.
- JWT: `POST /api/auth/token/` dan `/api/auth/token/refresh/`.
- Staf: CRUD `/api/kelola/berita/`; baca dan `PATCH /api/kelola/pesan/<id>/tandai-dibaca/`.
- Schema dan Swagger: `/api/schema/` dan `/api/docs/`.

Token API dikirim melalui header `Authorization: Bearer <access-token>`. CORS, host, CSRF, secret, dan `DATABASE_URL` diatur melalui environment.

## Data organisasi dan seed

Belum ada fixture data resmi/berizin PRM Wonorejo di repo. `seed_data` sengaja tidak menyediakan konten contoh. Setelah data dan sumbernya diverifikasi, siapkan `backend/data/seed_data.json` atau berikan `--file`; fixture wajib punya objek `sources` dengan `rujukan` dan `tanggal_akses` (YYYY-MM-DD) bagi profil dan setiap kelompok data yang diisi. Field gambar boleh berisi path relatif terhadap folder fixture. Perintah hanya mengimpor bila tabel konten masih kosong:

```powershell
uv run python manage.py seed_data --file data/seed_data.json
```

Jangan menggunakan nama, foto, alamat, angka, berita, atau agenda contoh dari Google Stitch sebagai data nyata. Catat sumber dan izin di README repo utama.
