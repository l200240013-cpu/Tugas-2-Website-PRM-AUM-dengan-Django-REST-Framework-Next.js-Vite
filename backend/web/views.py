from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    Pesan,
    Tautan,
)

from .serializers import (
    ProfilSerializer,
    PengurusSerializer,
    LayananSerializer,
    BeritaSerializer,
    AgendaSerializer,
    PesanSerializer,
    TautanSerializer,
)


# ==================================================
# PROFIL SEKOLAH
# ==================================================

class ProfilDetailView(generics.RetrieveAPIView):
    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]
    def get_object(self):
        return Profil.objects.first()


# ==================================================
# PENGURUS
# ==================================================

class PengurusListView(generics.ListAPIView):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


# ==================================================
# LAYANAN / PROGRAM
# ==================================================

class LayananListView(generics.ListAPIView):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]


class LayananDetailView(generics.RetrieveAPIView):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


# ==================================================
# BERITA
# ==================================================

class BeritaListView(generics.ListAPIView):
    queryset = Berita.objects.terbit()
    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]


class BeritaDetailView(generics.RetrieveAPIView):
    queryset = Berita.objects.terbit()
    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


# ==================================================
# AGENDA
# ==================================================

class AgendaListView(generics.ListAPIView):
    queryset = Agenda.objects.all()
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]


# ==================================================
# PESAN MASUK
# ==================================================

class PesanCreateView(generics.CreateAPIView):
    queryset = Pesan.objects.all()
    serializer_class = PesanSerializer
    permission_classes = [AllowAny]


class PesanAdminListView(generics.ListAPIView):
    queryset = Pesan.objects.all()
    serializer_class = PesanSerializer
    permission_classes = [IsAdminUser]


# ==================================================
# TAUTAN TERKAIT
# ==================================================

class TautanListView(generics.ListAPIView):
    queryset = Tautan.objects.all()
    serializer_class = TautanSerializer
    permission_classes = [AllowAny]
