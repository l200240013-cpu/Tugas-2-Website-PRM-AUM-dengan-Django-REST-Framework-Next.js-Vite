from django.urls import path

from . import views

app_name = "web"

urlpatterns = [
    # PROFIL
    path(
        "profil/",
        views.ProfilDetailView.as_view(),
        name="profil",
    ),

    # PENGURUS
    path(
        "pengurus/",
        views.PengurusListView.as_view(),
        name="pengurus",
    ),

    # LAYANAN
    path(
        "layanan/",
        views.LayananListView.as_view(),
        name="layanan",
    ),
    path(
        "layanan/<slug:slug>/",
        views.LayananDetailView.as_view(),
        name="layanan-detail",
    ),

    # BERITA
    path(
        "berita/",
        views.BeritaListView.as_view(),
        name="berita",
    ),
    path(
        "berita/<slug:slug>/",
        views.BeritaDetailView.as_view(),
        name="berita-detail",
    ),

    # AGENDA
    path(
        "agenda/",
        views.AgendaListView.as_view(),
        name="agenda",
    ),

    # PESAN
    path(
        "pesan/",
        views.PesanCreateView.as_view(),
        name="pesan",
    ),
    path(
        "pesan/admin/",
        views.PesanAdminListView.as_view(),
        name="pesan-admin",
    ),

    # TAUTAN
    path(
        "tautan/",
        views.TautanListView.as_view(),
        name="tautan",
    ),
]
