from rest_framework import serializers

from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    Pesan,
    Tautan,
    TenagaPendidik,
)

BATAS_GAMBAR = 4 * 1024 * 1024  # 4 MB


# ==================================================
# SERIALIZER PROFIL SEKOLAH
# ==================================================

class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profil
        fields = "__all__"


# ==================================================
# SERIALIZER PENGURUS
# ==================================================

class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = "__all__"


# ==================================================
# SERIALIZER Tenaga Pendidik
# ==================================================

class TenagaPendidikSerializer(serializers.ModelSerializer):
    class Meta:
        model = TenagaPendidik
        fields = "__all__"

# ==================================================
# SERIALIZER LAYANAN / PROGRAM
# ==================================================

class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = "__all__"


# ==================================================
# SERIALIZER BERITA (PUBLIK, HANYA BACA)
# ==================================================

class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
        ]
        read_only_fields = fields


# ==================================================
# SERIALIZER BERITA (KELOLA, KHUSUS STAF)
# ==================================================

class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = "__all__"
        read_only_fields = ("slug",)

    def validate_gambar_sampul(self, value):
        if value and value.size > BATAS_GAMBAR:
            raise serializers.ValidationError("Ukuran gambar maksimal 4 MB.")
        return value


# ==================================================
# SERIALIZER AGENDA
# ==================================================

class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"


# ==================================================
# SERIALIZER PESAN MASUK (PUBLIK, KIRIM PESAN)
# ==================================================

class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "subjek", "pesan"]

    def validate_pesan(self, value):
        value = value.strip()
        if len(value) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value


# ==================================================
# SERIALIZER PESAN MASUK (KELOLA, KHUSUS STAF)
# ==================================================

class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = "__all__"
        read_only_fields = (
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
        )


# ==================================================
# SERIALIZER TAUTAN TERKAIT
# ==================================================

class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tautan
        fields = "__all__"