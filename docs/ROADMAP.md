# Roadmap dan Checklist Penilaian — PRM Wonorejo

Dokumen ini memetakan pekerjaan terhadap `docs/TUGAS.md`. Checklist diperbarui saat tahap dikerjakan; tanda `[x]` berarti sudah dibuat atau diverifikasi dan `[ ]` berarti belum selesai.

## Status dan batasan data

- Objek tugas: PRM Wonorejo (mengikuti nama proyek/referensi yang diberikan; pendaftaran objek ke dosen belum diverifikasi).
- Data organisasi, pengurus, kontak, angka, berita, agenda, dan tautan resmi harus dikumpulkan dari sumber yang sah. Konten contoh di desain Stitch adalah placeholder visual, bukan sumber fakta.
- Stack: Django + DRF untuk backend; Vite + React + React Router untuk frontend; SQLite lokal, PostgreSQL produksi.
- Urutan kerja wajib: backend lokal → frontend → Docker → deployment/domain → dokumentasi dan presentasi.

## Checklist penilaian (100 poin)

### A. Backend — 30 poin

- [ ] **API publik & data riil (10):** endpoint profil, pengurus, layanan, berita, agenda, tautan, dan pesan sudah tersedia dan diuji. Dataset PRM Wonorejo yang riil/bersumber belum tersedia; karena itu database belum diisi data organisasi.
- [x] **Konsep DRF & pengujian (12), bagian kode:** ModelSerializer dengan validasi; URL gambar absolut; ViewSet/router; pagination berita 6 item; pencarian judul/isi; filter agenda; custom permission staf; throttling pesan 5/jam; CORS berbasis env; QuerySet berita terbit; slug unik. `seed_data` mengimpor fixture bersumber dan gambar tanpa menyediakan data contoh.
- [x] Minimal 6 APITestCase: **16 test lulus** (hasil verifikasi 2026-12-28), mencakup endpoint publik, berita draf/masa depan, pesan valid/tidak valid dan throttling, JWT/staf, CRUD berita, pagination/search, agenda, CORS, image URL, admin read-only, dan `seed_data`.
- [x] **Autentikasi, kelola & admin:** JWT; CRUD berita khusus staf; pesan hanya bisa dibaca/ditandai; semua model terdaftar admin; Profil singleton/tidak dapat dihapus; PesanMasuk read-only.
- [x] **Konfigurasi lokal:** SECRET_KEY, DEBUG, ALLOWED_HOSTS, CSRF, CORS, DATABASE_URL dari env; `.env.example`; `.env` dan SQLite di-ignore Git. Kunci object storage belum ditambahkan karena layanan produksi belum dipilih.

### B. Frontend — 25 poin

- [x] **Halaman publik (12), struktur dan UI:** beranda, profil, daftar/detail layanan, daftar/detail berita, agenda, kontak, dan 404; responsif; judul/deskripsi per halaman. Data kosong ditampilkan sebagai state kosong yang jelas, tanpa konten organisasi fiktif.
- [x] **Integrasi API (6):** URL dari `VITE_API_URL`; pagination 6 item dan pencarian `q`/`page` di URL; loading/error/empty states; field error kontak; sukses mengosongkan form; gambar dari API dengan fallback; origin dev diselaraskan dengan CORS backend.
- [x] **Dashboard pengurus (7):** login JWT dengan pemeriksaan staf backend; route terproteksi; refresh access token; logout; CRUD berita termasuk upload, draf, dan terbit; baca/detail/tandai pesan. Penjelasan `sessionStorage`, XSS, refresh, dan kedaluwarsa dicatat di README.
- [x] Build dan lint lulus. **22 Playwright E2E lulus** pada desktop Chromium dan profil mobile, termasuk login/refresh, CRUD/upload berita, pesan, 404 slug, form kontak, pencarian URL, console, gambar, serta overflow.

### C. Docker — 10 poin

- [x] Dockerfile backend Python slim mengunci dependensi dari `uv.lock`, memasang Gunicorn, mengumpulkan static, dan menjalankan API sebagai user non-root; WhiteNoise menyajikan static admin.
- [x] Dockerfile frontend multi-stage menjalankan `npm ci` dan Vite build lalu menyajikan asset melalui Nginx; fallback route SPA diuji. `.dockerignore` ada di backend dan frontend.
- [x] `compose.yaml` menyediakan tiga service: PostgreSQL 17 dengan named volume dan `pg_isready`, API yang menunggu DB sehat dan menjalankan migrasi sebelum Gunicorn, media pada named volume, dan web di port 3000 setelah API sehat. `backend/.env` opsional agar clone bersih dapat langsung start.
- [x] Build/start Compose berhasil; API/Swagger, static admin ketika `DEBUG=False`, SPA fallback, login staf, upload/edit/hapus berita, pengelolaan pesan, serta `createsuperuser` terverifikasi. Backend berjalan non-root dan 16 API test lulus di PostgreSQL.
- [x] Simulasi `docker compose down` lalu `docker compose up --build -d` mempertahankan catatan uji database dan file media pada kedua named volume.
- [ ] Impor data dengan `seed_data` dan menampilkan isi organisasi menunggu fixture resmi bersumber dan berizin. Perintah menolak lanjut jika fixture tidak ada; tidak ada data organisasi rekaan yang dimasukkan.

### D. Deployment dan domain — 20 poin

- [ ] **Backend & database produksi (8):** API/admin di HTTPS, PostgreSQL terisi data riil, DEBUG=False, 404 benar.
- [ ] **Domain & HTTPS (6):** frontend pada domain pribadi/subdomain sendiri; DNS tercatat; aktif saat penilaian.
- [ ] **Media permanen (3):** object storage mempertahankan gambar setelah redeploy.
- [ ] **Rahasia & environment (3):** rahasia hanya di environment platform; CORS dibatasi ke domain FE.

### E. Dokumentasi dan presentasi — 15 poin

- [ ] **Dokumentasi & video (5):** README berisi sumber data/tanggal, izin dan kredit, arsitektur, cara jalan, akun/env tanpa rahasia, token, serta video demo yang mencakup rubrik.
- [ ] **Presentasi (10):** demo produksi lancar; arsitektur dan keputusan kode dapat dijelaskan semua anggota. Kehadiran merupakan syarat nilai.

## Bonus (maksimum +15)

- [ ] Backend (termasuk DB atau media) berjalan pada akun AWS/GCP sendiri (+5).
- [ ] Frontend juga berjalan di AWS/GCP (+2).
- [ ] API pada subdomain sendiri dengan HTTPS (+2).
- [ ] GitHub Actions menjalankan test backend dan build frontend setiap push (+3).
- [ ] Persetujuan tertulis PRM/AUM untuk memakai website (+5).
- [ ] Website pada domain resmi milik PRM/AUM dengan HTTPS (+3).

## Tahapan kerja

1. **Backend lokal (selesai):** uv, Django 6.x, DRF 3.17+, SQLite/env, CORS, JWT, Swagger, migrasi dan system check. API dan admin sudah merespons lokal.
2. **Backend fitur (kode selesai, data organisasi tertunda):** tujuh model, admin, serializer, permission, endpoint publik/kelola, importer `seed_data`, serta 16 API test selesai dan lulus. Belum ada fixture organisasi riil karena sumber dan izin belum diberikan/diverifikasi.
3. **Frontend (implementasi dan pengujian lokal selesai):** Vite + React mengikuti design system Stitch; API dan dashboard terintegrasi; lint/build bersih; 22 E2E lulus. Menunggu fixture resmi agar konten nyata tampil.
4. **Docker (implementasi dan verifikasi lokal selesai):** image backend/frontend dan Compose tiga service; API test di PostgreSQL, alur dashboard, admin static, SPA fallback, serta persistensi DB/media lulus. Fixture organisasi untuk demo seed masih menunggu sumber/izin.
5. **Deployment:** tentukan domain/platform tanpa pembelian layanan tanpa persetujuan; siapkan PostgreSQL, storage, env, HTTPS, DNS, dan verifikasi produksi.
6. **Penyerahan:** README, bukti sumber/izin, video demo, riwayat commit kontribusi, dan persiapan presentasi.

## Risiko dan keputusan yang perlu dipantau

- Jangan memakai isi contoh desain Stitch (nama, nomor kontak, alamat, angka, berita, agenda, atau foto) sebagai data riil.
- Jadwal tugas menyebut tenggat 29 Desember 2026; rencana domain perlu segera dipastikan karena verifikasi DNS dapat memakan waktu.
- Python 3.13 dan Node.js 26.13.1 tersedia; [Node.js 26 berstatus Active LTS](https://github.com/nodejs/Release) menurut jadwal resmi.
- Domain, sumber data PRM Wonorejo, izin penggunaan aset, serta platform produksi belum terkonfirmasi.

## Catatan perubahan

- 2026-12-28: fondasi backend dan endpoint Bagian A dibuat; migration/check lulus; 16 APITestCase lulus; schema OpenAPI valid. Seed organisasi menunggu data bersumber/izin.
- 2026-12-29: frontend publik dan dashboard selesai; npm install, lint, build berhasil; 22 Playwright E2E desktop/mobile lulus termasuk alur staf aktual dengan akun sementara yang dihapus setelah test. Data organisasi tetap menunggu sumber/izin.
- 2026-12-29: Dockerfile backend/frontend, Nginx SPA fallback, `.dockerignore`, dan Compose PostgreSQL 17 selesai. Build dan tiga service sehat; 16 API test lulus di PostgreSQL; 22 E2E Docker lulus; migration startup, `DEBUG=False`, non-root, admin static, upload media, createsuperuser, dan persistensi volume diverifikasi. Konten seed tetap tertunda karena fixture bersumber belum tersedia.
