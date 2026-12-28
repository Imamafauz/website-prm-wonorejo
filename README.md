# Website PRM Wonorejo

Proyek Tugas 2 Pemrograman Web berbasis Framework. Aplikasi memakai backend Django REST Framework dan frontend Vite + React.

## Menjalankan dengan Docker Compose

Dengan Docker Desktop aktif, dari root repo:

```powershell
docker compose up --build
```

Frontend tersedia di `http://localhost:3000`, API di `http://localhost:8000/api/`, dan Swagger di `http://localhost:8000/api/docs/`. Compose memakai PostgreSQL 17, menjalankan migrasi sebelum Gunicorn, dan menyimpan database serta upload pada named volume. `backend/.env` bersifat opsional untuk Compose lokal. API membuat `SECRET_KEY` acak saat startup jika tidak disetel; isi dari environment yang tidak di-commit jika sesi perlu bertahan setelah restart. Password database fallback hanya untuk pengembangan lokal.

Untuk menambah akun staf pertama:

```powershell
docker compose exec api uv run python manage.py createsuperuser
```

Setelah fixture organisasi dengan sumber/izin tersedia, letakkan pada backend dan jalankan `docker compose exec api uv run python manage.py seed_data --file data/seed_data.json`. Tanpa fixture tersebut command sengaja tidak mengisi konten rekaan. Matikan stack dengan `docker compose down`; volume database dan media tetap bertahan. `docker compose down -v` menghapus data persisten.

## Menjalankan lokal tanpa Docker

Backend (terminal pertama):

```powershell
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py runserver
```

Frontend (terminal kedua):

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`. API: `http://127.0.0.1:8000`; Swagger: `http://127.0.0.1:8000/api/docs/`.

## Data organisasi dan sumber

Isi data PRM Wonorejo belum tersedia untuk repo ini. Konten pada desain Google Stitch hanya dipakai sebagai referensi visual, bukan sebagai data nyata. Setelah data dikumpulkan dan diverifikasi, catat sumber serta tanggal pengambilan di tabel berikut dan lampirkan bukti izin secara terpisah (jangan commit dokumen bertanda tangan atau kontak pribadi).

| Data | Sumber resmi/wawancara | Tanggal diambil | Izin/kredit |
|---|---|---|---|
| Belum tersedia | Belum tersedia | — | Belum tersedia |

Jangan menampilkan informasi kontak pribadi, foto, atau data yang belum dipublikasikan/diizinkan. `backend` memiliki management command `seed_data` yang menerima fixture bersumber; command tidak menambahkan data contoh otomatis.

## Token dashboard

Penjelasan penyimpanan token, risiko XSS, refresh, dan kedaluwarsa ada di [frontend/README.md](frontend/README.md). Akun demo staf harus dibagikan secara terpisah dan tidak dimasukkan ke repo.

## Lingkup saat ini

Frontend publik dan dashboard terhubung ke endpoint backend. Pengujian lokal serta status yang belum diverifikasi dicatat di [docs/ROADMAP.md](docs/ROADMAP.md).
