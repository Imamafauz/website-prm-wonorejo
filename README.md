# Website PRM Wonorejo

Proyek Tugas 2 Pemrograman Web berbasis Framework. Aplikasi memakai backend Django REST Framework dan frontend Vite + React.

## Menjalankan lokal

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

Frontend publik dan dashboard terhubung ke endpoint backend. Pengujian lokal serta status yang belum diverifikasi dicatat di [docs/ROADMAP.md](docs/ROADMAP.md). Docker dan deployment belum disiapkan.
