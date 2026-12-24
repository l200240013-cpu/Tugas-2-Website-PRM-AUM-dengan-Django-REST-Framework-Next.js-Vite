from django.utils import timezone
from rest_framework import filters, mixins, viewsets
from rest_framework.exceptions import NotFound
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    Pesan,
    Profil,
    Tautan,
    TenagaPendidik,
)
from .pagination import BeritaPagination
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanKelolaSerializer,
    PesanSerializer,
    ProfilSerializer,
    TautanSerializer,
    TenagaPendidikSerializer
)
from .throttles import PesanThrottle


# ==================================================
# PUBLIK (TANPA LOGIN, HANYA BACA)
# ==================================================

class ProfilViewSet(viewsets.GenericViewSet):
    """Profil organisasi: satu objek, bukan daftar."""

    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [AllowAny]

    def list(self, request):
        profil = self.get_queryset().first()
        if profil is None:
            raise NotFound("Profil belum tersedia.")
        return Response(self.get_serializer(profil).data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class TenagaPendidikViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TenagaPendidik.objects.all()
    serializer_class = TenagaPendidikSerializer
    permission_classes = [AllowAny]



class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        queryset = Layanan.objects.all()

        kategori = self.request.query_params.get("kategori")

        if kategori:
            queryset = queryset.filter(kategori=kategori)

        return queryset



class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]
    lookup_field = "slug"

    def get_queryset(self):
        # Dihitung setiap permintaan, supaya berita baru langsung tampil.
        return Berita.objects.terbit()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()
        if waktu == "akan-datang":
            return qs.filter(waktu_mulai__gte=sekarang).order_by("waktu_mulai")
        if waktu == "selesai":
            return qs.filter(waktu_mulai__lt=sekarang).order_by("-waktu_mulai")
        return qs


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tautan.objects.all()
    serializer_class = TautanSerializer
    permission_classes = [AllowAny]


class PesanViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Formulir kontak: hanya bisa mengirim pesan (POST)."""

    queryset = Pesan.objects.all()
    serializer_class = PesanSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanThrottle]


# ==================================================
# KELOLA (KHUSUS STAF, BUTUH TOKEN)
# ==================================================

class BeritaKelolaViewSet(viewsets.ModelViewSet):
    """CRUD berita, termasuk draf dan unggah gambar sampul."""

    queryset = Berita.objects.all()
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaffUser]


class PesanKelolaViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Daftar pesan masuk dan penanda sudah dibaca (PATCH)."""

    queryset = Pesan.objects.all()
    serializer_class = PesanKelolaSerializer
    permission_classes = [IsStaffUser]
    http_method_names = ["get", "patch", "head", "options"]