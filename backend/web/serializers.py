
from rest_framework import serializers

from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    Pesan,
    Tautan,
)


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
# SERIALIZER LAYANAN / PROGRAM
# ==================================================

class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = "__all__"


# ==================================================
# SERIALIZER BERITA
# ==================================================

class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = "__all__"


# ==================================================
# SERIALIZER AGENDA
# ==================================================

class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"


# ==================================================
# SERIALIZER PESAN MASUK
# ==================================================

class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = "__all__"
        read_only_fields = ("waktu_kirim", "sudah_dibaca")


# ==================================================
# SERIALIZER TAUTAN TERKAIT
# ==================================================

class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tautan
        fields = "__all__"
