# Frontend PRM Wonorejo

Frontend menggunakan Vite, React, React Router, Tailwind CSS, dan Lucide React. Seluruh data konten dibaca dari API Django; tidak ada dummy organisasi di dalam aplikasi.

## Menjalankan lokal (PowerShell)

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

API lokal dijalankan terpisah dari folder `backend`:

```powershell
uv run python manage.py runserver
```

`VITE_API_URL` dibaca saat Vite dijalankan/build. `.env` tidak di-commit.

## Verifikasi frontend

Dengan API lokal aktif, jalankan:

```powershell
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

Suite E2E memeriksa halaman publik, 404, route dashboard tanpa sesi, form kontak, dan overflow seluler. Pengujian alur staf penuh (login, refresh JWT, CRUD berita/upload, dan pengelolaan pesan) memerlukan `PRMW_QA_USERNAME`, `PRMW_QA_PASSWORD`, serta `PRMW_QA_IMAGE` di environment lokal. Gunakan akun dan gambar sementara; test melewati alur ini jika variabel tidak tersedia.

Untuk menjalankan suite terhadap stack Docker yang sudah hidup di port 3000, atur `PLAYWRIGHT_DOCKER=1` sebelum `npm run test:e2e`. Di PowerShell, gunakan `$env:PLAYWRIGHT_DOCKER = '1'`. Untuk alur staf penuh, set tiga variabel akun/gambar di atas juga.

## Login dan token

JWT access token dan refresh token disimpan di `sessionStorage` dengan tab/browser session. Ini mempertahankan sesi saat halaman dimuat ulang, tetapi skrip berbahaya yang berjalan karena XSS dapat membaca token; karena itu teks API dirender sebagai teks dan konten berita tidak diproses sebagai HTML. Token juga dibersihkan saat logout.

Saat access token kedaluwarsa, request yang menerima 401 mencoba menukar refresh token melalui `/api/auth/token/refresh/` satu kali lalu mengulang request. Jika refresh token kedaluwarsa/ditolak, token dibersihkan dan pengguna harus login kembali. Login menguji akses staf ke endpoint kelola; backend tetap menjadi otoritas izin.

## Halaman

Publik: beranda, profil, layanan/detail, berita/detail dengan pencarian dan pagination, agenda, kontak, login, dan 404. Dashboard staf: ringkasan, CRUD berita termasuk upload multipart dan status draf/terbit, serta baca/tandai pesan.

Logo Muhammadiyah lokal berasal dari `File:Muhammadiyah.svg` di Wikimedia Commons dan footer mencantumkan atribusi CC BY-SA 4.0. Gambar organisasi/pengurus/berita hanya muncul jika API mengembalikan file yang sudah dimasukkan pengurus.
