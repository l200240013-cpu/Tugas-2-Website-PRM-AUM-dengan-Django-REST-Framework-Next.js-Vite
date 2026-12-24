from django.contrib import admin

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

admin.site.site_header = "Admin Website SD IPK Muhammadiyah Delanggu"
admin.site.site_title = "Admin SD IPK"
admin.site.index_title = "Kelola konten website"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "organisasi_induk")
    search_fields = ("nama", "nama_singkat", "organisasi_induk")

    # Hanya boleh ada satu baris Profil
    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    # Profil tidak boleh dihapus
    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_filter = ("periode",)


@admin.register(TenagaPendidik)
class TenagaPendidikAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "jabatan")
    list_filter = ("jabatan",)


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "kategori", "slug", "urutan")
    search_fields = ("nama", "ringkasan", "deskripsi")
    list_filter = ("kategori",)
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "tanggal_terbit", "status", "slug")
    search_fields = ("judul", "ringkasan", "isi")
    list_filter = ("status",)
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama", "waktu_mulai", "tempat")
    search_fields = ("nama", "tempat")
    list_filter = ("waktu_mulai",)


@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ("nama", "email", "subjek", "waktu_kirim", "sudah_dibaca")
    search_fields = ("nama", "email", "subjek", "pesan")
    list_filter = ("sudah_dibaca", "waktu_kirim")

    # Pesan masuk baca-saja: tidak bisa ditambah atau diubah dari admin
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    search_fields = ("nama", "url")