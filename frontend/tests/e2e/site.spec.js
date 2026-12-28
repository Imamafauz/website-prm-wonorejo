import { expect, test } from '@playwright/test';

const publicPages = [
  ['/', 'Informasi PRM Wonorejo'],
  ['/profil', 'Mengenal PRM Wonorejo'],
  ['/layanan', 'Amal usaha dan pelayanan masyarakat'],
  ['/berita', 'Kabar dan publikasi organisasi'],
  ['/agenda', 'Kegiatan dan jadwal'],
  ['/kontak', 'Sekretariat dan layanan informasi'],
  ['/masuk', 'Masuk pengurus'],
];

test('halaman publik terbuka melalui navigasi langsung dan memiliki judul', async ({ page }) => {
  for (const [path, heading] of publicPages) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading, exact: false }).first()).toBeVisible();
    await expect(page).toHaveTitle(/PRM Wonorejo/);
  }
});

test('route tak dikenal menampilkan halaman 404 buatan sendiri', async ({ page }) => {
  await page.goto('/halaman-yang-tidak-ada');
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
});

test('slug layanan dan berita yang tidak ada menampilkan 404', async ({ page }) => {
  await page.goto('/layanan/slug-yang-tidak-ada');
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
  await page.goto('/berita/slug-yang-tidak-ada');
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
});

test('console browser bersih dan logo organisasi berhasil dimuat', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Informasi PRM Wonorejo' })).toBeVisible();
  const imageFailures = await page.locator('img').evaluateAll((images) => images.filter((image) => !image.complete || image.naturalWidth === 0).length);
  expect(imageFailures).toBe(0);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('dashboard mengarahkan pengunjung tanpa sesi ke halaman masuk', async ({ page }) => {
  await page.goto('/kelola');
  await expect(page).toHaveURL(/\/masuk$/);
  await expect(page.getByRole('heading', { name: 'Masuk pengurus' })).toBeVisible();
});

test('form kontak menampilkan validasi backend di bawah field pesan', async ({ page }) => {
  await page.route('**/api/pesan/', (route) => route.fulfill({
    status: 400,
    contentType: 'application/json',
    body: JSON.stringify({ pesan: ['Pesan harus berisi sedikitnya 20 karakter.'] }),
  }));
  await page.goto('/kontak');
  await page.getByLabel('Nama', { exact: true }).fill('Pengunjung uji');
  await page.getByLabel('Email', { exact: true }).fill('uji@example.org');
  await page.getByLabel('Subjek', { exact: true }).fill('Pertanyaan uji');
  await page.getByLabel('Pesan', { exact: true }).fill('Terlalu pendek.');
  await page.getByRole('button', { name: 'Kirim pesan' }).click();
  await expect(page.getByText('Pesan harus berisi sedikitnya 20 karakter.')).toBeVisible();
  await expect(page.getByLabel('Pesan')).toHaveAttribute('aria-invalid', 'true');
});

test('form kontak mengosongkan field dan menampilkan sukses setelah API menerima pesan', async ({ page }) => {
  await page.route('**/api/pesan/', (route) => route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ id: 1 }) }));
  await page.goto('/kontak');
  await page.getByLabel('Nama', { exact: true }).fill('Pengunjung uji');
  await page.getByLabel('Email', { exact: true }).fill('uji@example.org');
  await page.getByLabel('Subjek', { exact: true }).fill('Pertanyaan uji');
  await page.getByLabel('Pesan', { exact: true }).fill('Pesan uji yang cukup panjang untuk dikirim.');
  await page.getByRole('button', { name: 'Kirim pesan' }).click();
  await expect(page.getByText('Pesan berhasil dikirim. Terima kasih telah menghubungi kami.')).toBeVisible();
  await expect(page.getByLabel('Nama', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('Pesan', { exact: true })).toHaveValue('');
});

test('login menampilkan pesan yang jelas ketika kredensial tidak valid', async ({ page }) => {
  await page.goto('/masuk');
  await page.getByLabel('Nama pengguna').fill('akun-tidak-terdaftar');
  await page.getByLabel('Kata sandi').fill('sandi-tidak-valid');
  await page.getByRole('button', { name: 'Masuk ke dashboard' }).click();
  await expect(page.getByRole('alert')).toContainText(/tidak|sesuai|credential/i);
});

test('pencarian berita disinkronkan dengan query URL', async ({ page }) => {
  await page.goto('/berita');
  await page.getByLabel('Cari berita').fill('pengajian warga');
  await page.getByRole('button', { name: 'Cari berita' }).click();
  await expect(page).toHaveURL(/\/berita\?q=pengajian\+warga&page=1|\/berita\?q=pengajian%20warga&page=1/);
});

test('staf dapat login, membuat berita bergambar, mengubah, menghapus, mengelola pesan, lalu logout', async ({ page }, testInfo) => {
  const username = process.env.PRMW_QA_USERNAME;
  const password = process.env.PRMW_QA_PASSWORD;
  const imagePath = process.env.PRMW_QA_IMAGE;
  test.skip(!username || !password || !imagePath, 'Gunakan akun staf lokal sementara untuk menjalankan alur kelola penuh.');

  await page.goto('/masuk');
  await page.getByLabel('Nama pengguna').fill(username);
  await page.getByLabel('Kata sandi').fill(password);
  await page.getByRole('button', { name: 'Masuk ke dashboard' }).click();
  await expect(page).toHaveURL(/\/kelola$/);
  await page.evaluate(() => sessionStorage.setItem('prm_wonorejo_access', 'access-token-yang-kedaluwarsa'));
  await page.goto('/kelola');
  await expect(page.getByRole('heading', { name: 'Selamat datang di ruang pengurus' })).toBeVisible();

  const title = `Uji browser ${testInfo.project.name} ${Date.now()}`;
  await page.goto('/kelola/berita/baru');
  await page.getByLabel('Judul berita').fill(title);
  await page.getByLabel('Ringkasan').fill('Konten pengujian lokal, segera dihapus.');
  await page.getByLabel('Isi berita').fill('Berita ini dibuat otomatis untuk memeriksa integrasi dashboard dan upload gambar.');
  await page.getByLabel('Pilih gambar').setInputFiles(imagePath);
  await page.getByRole('button', { name: 'Simpan berita' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  const articleRow = page.locator('article').filter({ hasText: title });
  await articleRow.getByRole('link', { name: 'Ubah' }).click();
  await page.getByLabel('Judul berita').fill(`${title} diperbarui`);
  await page.getByLabel('Status').selectOption('TERBIT');
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  const updatedRow = page.locator('article').filter({ hasText: `${title} diperbarui` });
  await expect(updatedRow).toContainText('Terbit');
  const accessToken = await page.evaluate(() => sessionStorage.getItem('prm_wonorejo_access'));
  const staffNews = await page.request.get('http://127.0.0.1:8000/api/kelola/berita/', { headers: { Authorization: `Bearer ${accessToken}` } });
  const staffNewsList = await staffNews.json();
  const publishedArticle = staffNewsList.find((item) => item.judul === `${title} diperbarui`);
  expect(publishedArticle?.slug).toBeTruthy();
  await page.goto(`/berita/${publishedArticle.slug}`);
  await expect(page.getByRole('heading', { name: `${title} diperbarui` })).toBeVisible();
  await page.goto('/kelola/berita');
  const articleRowAgain = page.locator('article').filter({ hasText: `${title} diperbarui` });
  page.once('dialog', (dialog) => dialog.accept());
  await articleRowAgain.getByRole('button', { name: 'Hapus' }).click();
  await expect(page.getByText(`${title} diperbarui`)).toHaveCount(0);

  const subject = `Pesan browser ${Date.now()}`;
  const messageResponse = await page.request.post('http://127.0.0.1:8000/api/pesan/', {
    data: { nama: 'Pengujian lokal', email: `${username}@example.org`, subjek: subject, pesan: 'Pesan pengujian browser untuk memeriksa fungsi penandaan sudah dibaca.' },
  });
  expect(messageResponse.status()).toBe(201);
  await page.goto('/kelola/pesan');
  await page.getByRole('button', { name: new RegExp(subject) }).click();
  await page.getByRole('button', { name: 'Tandai sudah dibaca' }).click();
  await expect(page.getByText('Pesan ditandai sudah dibaca.')).toBeVisible();
  await page.getByRole('button', { name: 'Keluar' }).click();
  await expect(page).toHaveURL(/\/masuk$/);
});

test('layout seluler tidak memiliki overflow horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path] of publicPages) {
    await page.goto(path);
    await expect(page.locator('main')).toBeVisible();
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dimensions.content, `overflow horizontal pada ${path}`).toBeLessThanOrEqual(dimensions.viewport);
  }
});
