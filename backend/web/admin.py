from django.contrib import admin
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


# ==================================================
# PROFIL SEKOLAH
# ==================================================

@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "organisasi_induk")
    search_fields = ("nama", "nama_singkat", "organisasi_induk")

    # Hanya boleh ada satu profil
    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    # Profil tidak boleh dihapus melalui admin
    def has_delete_permission(self, request, obj=None):
        return False


# ==================================================
# PENGURUS
# ==================================================

@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_filter = ("periode",)
    ordering = ("urutan", "nama")


# ==================================================
# Tenaga Pendidik
# ==================================================

@admin.register(TenagaPendidik)
class TenagaPendidikAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "urutan")
    list_display_links = ("nama",)
    list_editable = ("urutan",)
    search_fields = ("nama", "jabatan")
    list_filter = ("jabatan",)
    ordering = ("urutan", "nama")



# ==================================================
# LAYANAN / PROGRAM
# ==================================================

@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    search_fields = ("nama", "ringkasan", "deskripsi")
    ordering = ("urutan", "nama")


# ==================================================
# BERITA
# ==================================================

@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = (
        "judul",
        "tanggal_terbit",
        "status",
        "slug",
    )
    search_fields = ("judul", "ringkasan", "isi")
    list_filter = ("status", "tanggal_terbit")
    ordering = ("-tanggal_terbit",)
    readonly_fields = ("tanggal_terbit",)


# ==================================================
# AGENDA
# ==================================================

@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama", "waktu_mulai", "tempat")
    search_fields = ("nama", "tempat")
    list_filter = ("waktu_mulai",)
    ordering = ("waktu_mulai",)


# ==================================================
# PESAN MASUK
# ==================================================

@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = (
        "nama",
        "email",
        "subjek",
        "waktu_kirim",
        "sudah_dibaca",
    )
    search_fields = ("nama", "email", "subjek", "pesan")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    list_editable = ("sudah_dibaca",)
    readonly_fields = ("waktu_kirim",)
    ordering = ("-waktu_kirim",)


# ==================================================
# TAUTAN TERKAIT
# ==================================================

@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama", "url")
    ordering = ("urutan", "nama")


