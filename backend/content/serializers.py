from rest_framework import serializers

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait


class AbsoluteImageField(serializers.ImageField):
    """Representasikan file media sebagai URL yang bisa dipakai FE lintas domain."""

    def to_representation(self, value):
        result = super().to_representation(value)
        request = self.context.get("request")
        if result and request:
            return request.build_absolute_uri(result)
        return result


class ProfilSerializer(serializers.ModelSerializer):
    gambar_utama = AbsoluteImageField(required=False, allow_null=True)

    class Meta:
        model = Profil
        exclude = ("id",)
        read_only_fields = ("diperbarui_pada",)

    def validate_nama(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nama organisasi wajib diisi.")
        return value.strip()


class PengurusSerializer(serializers.ModelSerializer):
    foto = AbsoluteImageField(required=False, allow_null=True)

    class Meta:
        model = Pengurus
        fields = "__all__"

    def validate_jabatan(self, value):
        if not value.strip():
            raise serializers.ValidationError("Jabatan wajib diisi.")
        return value.strip()


class LayananSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageField(required=False, allow_null=True)

    class Meta:
        model = Layanan
        fields = "__all__"

    def validate_nama(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nama layanan wajib diisi.")
        return value.strip()


class BeritaSerializer(serializers.ModelSerializer):
    gambar_sampul = AbsoluteImageField(required=False, allow_null=True)

    class Meta:
        model = Berita
        fields = "__all__"
        read_only_fields = ("dibuat_pada", "diperbarui_pada")

    def validate_judul(self, value):
        if not value.strip():
            raise serializers.ValidationError("Judul berita wajib diisi.")
        return value.strip()


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"

    def validate_nama_kegiatan(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nama kegiatan wajib diisi.")
        return value.strip()


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ("id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca")
        read_only_fields = ("id", "waktu_kirim", "sudah_dibaca")

    def validate_nama(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nama wajib diisi.")
        return value.strip()

    def validate_subjek(self, value):
        if not value.strip():
            raise serializers.ValidationError("Subjek wajib diisi.")
        return value.strip()

    def validate_pesan(self, value):
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Pesan harus berisi sedikitnya 20 karakter.")
        return cleaned


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = "__all__"

    def validate_nama(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nama tautan wajib diisi.")
        return value.strip()


class TandaiPesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ("sudah_dibaca",)
