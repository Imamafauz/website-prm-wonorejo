from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def unique_slug(instance, source: str, slug_field: str = "slug") -> str:
    """Buat slug stabil yang unik, termasuk saat judul berulang."""
    raw_value = getattr(instance, slug_field, "") or source
    base = slugify(raw_value) or slugify(source) or "konten"
    model = type(instance)
    candidate = base
    suffix = 2
    queryset = model._default_manager.all()
    if instance.pk:
        queryset = queryset.exclude(pk=instance.pk)
    while queryset.filter(**{slug_field: candidate}).exists():
        candidate = f"{base}-{suffix}"
        suffix += 1
    return candidate


class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "PRM", "PRM"
        AUM_PENDIDIKAN = "AUM_PENDIDIKAN", "AUM pendidikan"
        AUM_KESEHATAN = "AUM_KESEHATAN", "AUM kesehatan"
        AUM_SOSIAL = "AUM_SOSIAL", "AUM sosial"
        AUM_EKONOMI = "AUM_EKONOMI", "AUM ekonomi"
        AUM_LAINNYA = "AUM_LAINNYA", "AUM lainnya"

    id = models.PositiveSmallIntegerField(primary_key=True, default=1, editable=False)
    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=80, blank=True)
    jenis = models.CharField(max_length=20, choices=Jenis.choices)
    organisasi_induk = models.CharField(max_length=200, blank=True)
    tagline = models.CharField(max_length=240, blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True, help_text="Satu butir misi per baris.")
    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=160, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True)
    angka_1_label = models.CharField(max_length=80, blank=True)
    angka_1_nilai = models.CharField(max_length=80, blank=True)
    angka_2_label = models.CharField(max_length=80, blank=True)
    angka_2_nilai = models.CharField(max_length=80, blank=True)
    angka_3_label = models.CharField(max_length=80, blank=True)
    angka_3_nilai = models.CharField(max_length=80, blank=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "profil organisasi"
        verbose_name_plural = "profil organisasi"

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=160)
    jabatan = models.CharField(max_length=120)
    periode = models.CharField(max_length=40, blank=True)
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "pengurus"
        verbose_name_plural = "pengurus"

    def __str__(self):
        return f"{self.nama} — {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300, blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "layanan/program"
        verbose_name_plural = "layanan/program"

    def save(self, *args, **kwargs):
        self.slug = unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def sudah_terbit(self):
        return self.filter(status=Berita.Status.TERBIT, tanggal_terbit__lte=timezone.now())


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "DRAF", "Draf"
        TERBIT = "TERBIT", "Terbit"

    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.CharField(max_length=400, blank=True)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)
    dibuat_pada = models.DateTimeField(auto_now_add=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = "berita"
        verbose_name_plural = "berita"

    def save(self, *args, **kwargs):
        self.slug = unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=220, blank=True)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai"]
        verbose_name = "agenda"
        verbose_name_plural = "agenda"

    def __str__(self):
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=160)
    email = models.EmailField()
    subjek = models.CharField(max_length=180)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim", "-id"]
        verbose_name = "pesan masuk"
        verbose_name_plural = "pesan masuk"

    def __str__(self):
        return f"{self.subjek} — {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=160)
    url = models.URLField(max_length=500)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "tautan terkait"
        verbose_name_plural = "tautan terkait"

    def __str__(self):
        return self.nama
