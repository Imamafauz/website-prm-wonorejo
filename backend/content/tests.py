from io import BytesIO, StringIO
import tempfile
import json
from datetime import timedelta
from pathlib import Path

from django.contrib.auth import get_user_model
from django.contrib.admin.sites import AdminSite
from django.core.cache import cache
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import RequestFactory, override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from .admin import PesanMasukAdmin, ProfilAdmin
from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait


class BackendAPITests(APITestCase):
    def setUp(self):
        cache.clear()
        self.media_dir = tempfile.TemporaryDirectory()
        self.media_override = override_settings(MEDIA_ROOT=Path(self.media_dir.name))
        self.media_override.enable()
        self.addCleanup(self.media_override.disable)
        self.addCleanup(self.media_dir.cleanup)
        self.profile = Profil.objects.create(nama="PRM Uji", jenis=Profil.Jenis.PRM)
        self.member = Pengurus.objects.create(nama="Nama Uji", jabatan="Jabatan Uji", urutan=1)
        self.service = Layanan.objects.create(nama="Layanan Uji")
        self.article = Berita.objects.create(
            judul="Berita Uji",
            isi="Isi berita yang digunakan sebagai materi pengujian API.",
            status=Berita.Status.TERBIT,
            tanggal_terbit=timezone.now() - timedelta(minutes=1),
        )
        self.agenda = Agenda.objects.create(
            nama_kegiatan="Agenda Uji",
            waktu_mulai=timezone.now() + timedelta(days=1),
            tempat="Lokasi Uji",
        )
        self.related = TautanTerkait.objects.create(nama="Tautan Uji", url="https://example.org")
        self.valid_message = {
            "nama": "Pengunjung Uji",
            "email": "pengunjung@example.org",
            "subjek": "Pertanyaan kegiatan",
            "pesan": "Saya ingin memperoleh informasi kegiatan yang akan datang.",
        }

    def staff_token(self):
        user = get_user_model().objects.create_user(
            username="staf-uji", password="kata-sandi-kuat-uji-2026", is_staff=True
        )
        response = self.client.post(
            "/api/auth/token/",
            {"username": user.username, "password": "kata-sandi-kuat-uji-2026"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return response.data["access"]

    def test_public_endpoints_and_swagger_are_available(self):
        urls = (
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            "/api/berita/",
            "/api/agenda/?waktu=akan-datang",
            "/api/agenda/?waktu=selesai",
            "/api/tautan/",
            "/api/schema/",
            "/api/docs/",
        )
        for url in urls:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, status.HTTP_200_OK)
        profile_response = self.client.get("/api/profil/")
        self.assertIsInstance(profile_response.data, dict)

    def test_cors_allows_only_configured_frontend_origin(self):
        allowed = self.client.get("/api/", HTTP_ORIGIN="http://localhost:5173")
        blocked = self.client.get("/api/", HTTP_ORIGIN="https://origin-tidak-diizinkan.example")
        self.assertEqual(allowed["Access-Control-Allow-Origin"], "http://localhost:5173")
        self.assertNotIn("Access-Control-Allow-Origin", blocked)

    def test_public_news_hides_drafts_and_future_articles(self):
        draft = Berita.objects.create(judul="Berita Draf Uji", isi="Isi cukup untuk pengujian.")
        future = Berita.objects.create(
            judul="Berita Masa Depan Uji",
            isi="Isi cukup untuk pengujian.",
            status=Berita.Status.TERBIT,
            tanggal_terbit=timezone.now() + timedelta(days=1),
        )
        response = self.client.get("/api/berita/")
        slugs = [item["slug"] for item in response.data["results"]]
        self.assertIn(self.article.slug, slugs)
        self.assertNotIn(draft.slug, slugs)
        self.assertNotIn(future.slug, slugs)

    def test_draft_and_future_news_detail_return_404(self):
        draft = Berita.objects.create(judul="Draf Detail Uji", isi="Isi berita uji.")
        future = Berita.objects.create(
            judul="Jadwal Detail Uji",
            isi="Isi berita uji.",
            status=Berita.Status.TERBIT,
            tanggal_terbit=timezone.now() + timedelta(days=1),
        )
        self.assertEqual(self.client.get(f"/api/berita/{draft.slug}/").status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(self.client.get(f"/api/berita/{future.slug}/").status_code, status.HTTP_404_NOT_FOUND)

    def test_valid_contact_message_is_created(self):
        response = self.client.post("/api/pesan/", self.valid_message, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)
        self.assertEqual(PesanMasuk.objects.get().pesan, self.valid_message["pesan"])

    def test_invalid_contact_message_returns_field_errors(self):
        response = self.client.post(
            "/api/pesan/", {**self.valid_message, "pesan": "Terlalu pendek."}, format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("pesan", response.data)

    def test_contact_message_is_throttled_after_five_requests(self):
        statuses = [
            self.client.post("/api/pesan/", {**self.valid_message, "email": f"u{i}@example.org"}, format="json").status_code
            for i in range(6)
        ]
        self.assertEqual(statuses, [201, 201, 201, 201, 201, 429])

    def test_manage_news_requires_authentication(self):
        response = self.client.get("/api/kelola/berita/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_staff_token_can_create_news_and_non_staff_is_forbidden(self):
        token = self.staff_token()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        created = self.client.post(
            "/api/kelola/berita/",
            {"judul": "Berita Baru Uji", "isi": "Isi berita baru untuk menguji pembuatan konten.", "status": "DRAF"},
            format="json",
        )
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Berita.objects.filter(slug="berita-baru-uji").exists())

        self.client.credentials()
        user = get_user_model().objects.create_user(username="non-staf-uji", password="kata-sandi-kuat-uji-2026")
        token_response = self.client.post(
            "/api/auth/token/", {"username": user.username, "password": "kata-sandi-kuat-uji-2026"}, format="json"
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token_response.data['access']}")
        forbidden = self.client.get("/api/kelola/berita/")
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

    def test_slug_is_unique_and_search_and_pagination_work(self):
        repeated = Berita.objects.create(judul="Berita Uji", isi="Isi duplikat untuk uji slug.")
        self.assertNotEqual(repeated.slug, self.article.slug)
        for index in range(7):
            Berita.objects.create(
                judul=f"Kabar pengujian {index}",
                isi="Pengujian pencarian berita.",
                status=Berita.Status.TERBIT,
                tanggal_terbit=timezone.now() - timedelta(days=index + 2),
            )
        paginated = self.client.get("/api/berita/")
        self.assertEqual(paginated.data["count"], 8)
        self.assertEqual(len(paginated.data["results"]), 6)
        searched = self.client.get("/api/berita/?search=pengujian")
        self.assertEqual(searched.data["count"], 8)

    def test_uploaded_news_image_is_returned_as_absolute_url(self):
        image_buffer = BytesIO()
        Image.new("RGB", (1, 1), color="white").save(image_buffer, format="PNG")
        from django.core.files.uploadedfile import SimpleUploadedFile

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.staff_token()}")
        response = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita dengan gambar uji",
                "isi": "Isi berita yang menyertakan berkas gambar untuk pengujian.",
                "status": "DRAF",
                "gambar_sampul": SimpleUploadedFile("uji.png", image_buffer.getvalue(), content_type="image/png"),
            },
            format="multipart",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED, response.data)
        self.assertTrue(response.data["gambar_sampul"].startswith("http://testserver/media/berita/"))

    def test_agenda_filter_returns_upcoming_and_past_in_requested_order(self):
        old = Agenda.objects.create(
            nama_kegiatan="Agenda Lama Uji", waktu_mulai=timezone.now() - timedelta(days=1)
        )
        upcoming = self.client.get("/api/agenda/?waktu=akan-datang")
        completed = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual([item["id"] for item in upcoming.data], [self.agenda.id])
        self.assertEqual([item["id"] for item in completed.data], [old.id])
        self.assertEqual(self.client.get("/api/agenda/?waktu=salah").status_code, 400)

    def test_staff_can_mark_message_read_but_cannot_edit_message_content(self):
        message = PesanMasuk.objects.create(**self.valid_message)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.staff_token()}")
        response = self.client.patch(f"/api/kelola/pesan/{message.id}/tandai-dibaca/", {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        message.refresh_from_db()
        self.assertTrue(message.sudah_dibaca)
        update = self.client.patch(
            f"/api/kelola/pesan/{message.id}/", {"pesan": "Diubah oleh API kelola"}, format="json"
        )
        self.assertEqual(update.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

    def test_seed_command_refuses_to_invent_missing_organization_data(self):
        with tempfile.TemporaryDirectory() as folder:
            missing_fixture = Path(folder) / "seed_data.json"
            with self.assertRaises(CommandError):
                call_command("seed_data", file=str(missing_fixture))

    def test_seed_command_imports_explicitly_sourced_fixture_and_image(self):
        Profil.objects.all().delete()
        Pengurus.objects.all().delete()
        Layanan.objects.all().delete()
        Berita.objects.all().delete()
        Agenda.objects.all().delete()
        TautanTerkait.objects.all().delete()
        fixture_dir = Path(self.media_dir.name)
        image_path = fixture_dir / "gambar-uji.png"
        Image.new("RGB", (1, 1), color="white").save(image_path, format="PNG")
        source = {"rujukan": "Sumber sintetis untuk automated test", "tanggal_akses": "2026-12-28"}
        payload = {
            "sources": {key: source for key in ("profil", "pengurus", "layanan", "berita", "agenda", "tautan")},
            "profil": {"nama": "PRM Uji", "jenis": "PRM", "gambar_utama": "gambar-uji.png"},
            "pengurus": [{"nama": "Anggota Uji", "jabatan": "Jabatan Uji", "foto": "gambar-uji.png"}],
            "layanan": [{"nama": "Layanan Uji", "gambar": "gambar-uji.png"}],
            "berita": [{
                "judul": "Berita Uji",
                "isi": "Isi berita untuk uji import fixture bersumber.",
                "gambar_sampul": "gambar-uji.png",
            }],
            "agenda": [{"nama_kegiatan": "Agenda Uji", "waktu_mulai": "2027-01-01T10:00:00+07:00"}],
            "tautan": [{"nama": "Tautan Uji", "url": "https://example.org"}],
        }
        fixture_path = fixture_dir / "seed_data.json"
        fixture_path.write_text(json.dumps(payload), encoding="utf-8")
        call_command("seed_data", file=str(fixture_path), stdout=StringIO())
        self.assertEqual(Profil.objects.get().nama, "PRM Uji")
        self.assertTrue(Profil.objects.get().gambar_utama.name.startswith("profil/"))
        self.assertEqual(Berita.objects.get().slug, "berita-uji")
        self.assertTrue(Berita.objects.get().gambar_sampul.name.startswith("berita/"))

    def test_admin_keeps_profile_singleton_and_messages_read_only(self):
        request = RequestFactory().get("/admin/")
        profile_admin = ProfilAdmin(Profil, AdminSite())
        message_admin = PesanMasukAdmin(PesanMasuk, AdminSite())
        self.assertFalse(profile_admin.has_add_permission(request))
        self.assertFalse(profile_admin.has_delete_permission(request, self.profile))
        self.assertFalse(message_admin.has_add_permission(request))
        self.assertFalse(message_admin.has_delete_permission(request))
        self.assertEqual(
            set(message_admin.get_readonly_fields(request)),
            {"nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"},
        )
