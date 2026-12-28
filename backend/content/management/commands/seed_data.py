import json
from datetime import date
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.core.files import File
from django.db import transaction

from content.models import Agenda, Berita, Layanan, Pengurus, Profil, TautanTerkait


class Command(BaseCommand):
    help = "Impor konten organisasi dari JSON yang mencantumkan sumber data riil."

    def add_arguments(self, parser):
        parser.add_argument(
            "--file",
            dest="file_path",
            default=str(settings.BASE_DIR / "data" / "seed_data.json"),
            help="Jalur fixture JSON bersumber (default: backend/data/seed_data.json).",
        )

    def handle(self, *args, **options):
        fixture_path = Path(options["file_path"]).expanduser().resolve()
        if not fixture_path.is_file():
            raise CommandError(
                f"Fixture {fixture_path} tidak ditemukan. Isi data hanya setelah sumber resmi/izin diverifikasi; "
                "contoh visual Stitch tidak boleh dipakai sebagai data organisasi."
            )
        try:
            payload = json.loads(fixture_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise CommandError(f"Fixture tidak dapat dibaca sebagai JSON: {exc}") from exc
        self._validate_sources(payload)

        models = (Profil, Pengurus, Layanan, Berita, Agenda, TautanTerkait)
        if any(model.objects.exists() for model in models):
            raise CommandError("Database konten tidak kosong. seed_data hanya mengisi database konten yang kosong.")

        with transaction.atomic():
            profile_data = payload.get("profil")
            if not isinstance(profile_data, dict):
                raise CommandError("Properti 'profil' wajib berupa objek JSON.")
            profile = Profil(**self._model_fields(Profil, profile_data))
            self._attach_image(profile, "gambar_utama", profile_data, fixture_path.parent)
            profile.full_clean()
            profile.save()

            collections = (
                ("pengurus", Pengurus, "foto"),
                ("layanan", Layanan, "gambar"),
                ("berita", Berita, "gambar_sampul"),
                ("agenda", Agenda, None),
                ("tautan", TautanTerkait, None),
            )
            for key, model, image_field in collections:
                rows = payload.get(key, [])
                if not isinstance(rows, list):
                    raise CommandError(f"Properti '{key}' harus berupa daftar JSON.")
                for row in rows:
                    if not isinstance(row, dict):
                        raise CommandError(f"Setiap item di '{key}' harus berupa objek JSON.")
                    instance = model(**self._model_fields(model, row))
                    if image_field:
                        self._attach_image(instance, image_field, row, fixture_path.parent)
                    instance.full_clean()
                    instance.save()

        self.stdout.write(self.style.SUCCESS("Konten bersumber berhasil diimpor."))
        self.stdout.write("Sumber yang dicatat dalam fixture:")
        for key, source in payload["sources"].items():
            self.stdout.write(f"- {key}: {source['rujukan']} (diakses {source['tanggal_akses']})")

    @staticmethod
    def _validate_sources(payload):
        if not isinstance(payload, dict):
            raise CommandError("Fixture teratas harus berupa objek JSON.")
        sources = payload.get("sources")
        if not isinstance(sources, dict) or not sources:
            raise CommandError("Cantumkan objek 'sources' dengan rujukan dan tanggal_akses untuk setiap data.")
        required_keys = {"profil"} | {key for key in ("pengurus", "layanan", "berita", "agenda", "tautan") if payload.get(key)}
        missing = required_keys - set(sources)
        if missing:
            raise CommandError(f"Sumber belum dicantumkan untuk: {', '.join(sorted(missing))}.")
        for key, source in sources.items():
            if not isinstance(source, dict) or not source.get("rujukan") or not source.get("tanggal_akses"):
                raise CommandError(f"Sumber '{key}' wajib punya rujukan dan tanggal_akses.")
            try:
                date.fromisoformat(source["tanggal_akses"])
            except (TypeError, ValueError) as exc:
                raise CommandError(f"tanggal_akses untuk '{key}' harus berformat YYYY-MM-DD.") from exc

    @staticmethod
    def _model_fields(model, values):
        allowed = {
            field.name for field in model._meta.concrete_fields
            if not field.primary_key
            and not getattr(field, "auto_now", False)
            and not getattr(field, "auto_now_add", False)
        }
        unknown = set(values) - allowed
        if unknown:
            raise CommandError(f"Field tidak dikenal untuk {model.__name__}: {', '.join(sorted(unknown))}")
        return {key: value for key, value in values.items() if key in allowed}

    @staticmethod
    def _attach_image(instance, field_name, values, base_dir):
        image_path = values.get(field_name)
        if not image_path:
            return
        resolved = (base_dir / image_path).resolve()
        if not resolved.is_relative_to(base_dir.resolve()):
            raise CommandError(f"Path gambar '{image_path}' harus berada dalam folder fixture.")
        if not resolved.is_file():
            raise CommandError(f"File gambar '{image_path}' tidak ditemukan.")
        with resolved.open("rb") as image_file:
            getattr(instance, field_name).save(resolved.name, File(image_file), save=False)
