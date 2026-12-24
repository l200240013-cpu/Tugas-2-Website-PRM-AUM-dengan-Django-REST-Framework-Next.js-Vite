from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

app_name = "web"

router = DefaultRouter()
router.register("profil", views.ProfilViewSet, basename="profil")
router.register("pengurus", views.PengurusViewSet, basename="pengurus")
router.register("tenaga-pendidik",views.TenagaPendidikViewSet,basename="tenaga-pendidik")
router.register("layanan", views.LayananViewSet, basename="layanan")
router.register("berita", views.BeritaViewSet, basename="berita")
router.register("agenda", views.AgendaViewSet, basename="agenda")
router.register("tautan", views.TautanViewSet, basename="tautan")
router.register("pesan", views.PesanViewSet, basename="pesan")
router.register("kelola/berita", views.BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/pesan", views.PesanKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("", include(router.urls)),
]