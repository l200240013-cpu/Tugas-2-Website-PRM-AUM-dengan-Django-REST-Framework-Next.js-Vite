from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def buat_slug_unik(model, teks, pk=None):
    dasar = slugify(teks)[:200] or "item"
    slug = dasar
    nomor = 2
    qs = model.objects.all()
    if pk:
        qs = qs.exclude(pk=pk)
    while qs.filter(slug=slug).exists():
        slug = f"{dasar}-{nomor}"
        nomor += 1
    return slug


class Profil(models.Model):
    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=60)
    organisasi_induk = models.CharField(
        max_length=200, help_text="PCM/PDM yang menaungi sekolah"
    )
    tagline = models.CharField(max_length=200, blank=True)
    tentang = models.TextField()
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True, help_text="Satu misi per baris")
    alamat = models.TextField()
    telepon = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True)

    angka1_label = models.CharField(max_length=60, blank=True)
    angka1_nilai = models.CharField(max_length=30, blank=True)
    angka2_label = models.CharField(max_length=60, blank=True)
    angka2_nilai = models.CharField(max_length=30, blank=True)
    angka3_label = models.CharField(max_length=60, blank=True)
    angka3_nilai = models.CharField(max_length=30, blank=True)

    class Meta:
        verbose_name = "Profil"
        verbose_name_plural = "Profil"

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=30, help_text='Mis. "2022–2027"')
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"
        ordering = ["urutan", "nama"]

    def __str__(self):
        return f"{self.nama} ({self.jabatan})"



class TenagaPendidik(models.Model):
    nama = models.CharField(max_length=200)
    jabatan = models.CharField(max_length=150)
    foto = models.ImageField(
        upload_to="tenaga_pendidik/",
        blank=True,
    )
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Guru dan Tenaga Kependidikan"
        verbose_name_plural = "Guru dan Tenaga Kependidikan"
        ordering = ["urutan", "nama"]

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"


class Layanan(models.Model):
    KATEGORI_CHOICES = [
    ("unggulan", "Program Unggulan"),
    ("ekstrakurikuler", "Ekstrakurikuler"),
    ("pendidikan", "Program Pendidikan"),
    ("kegiatan", "Kegiatan Sekolah"),
]

    nama = models.CharField(max_length=200)
    kategori = models.CharField(
        max_length=20,
        choices=KATEGORI_CHOICES,
        default="unggulan",
        verbose_name="Kategori",
    )
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Layanan/Program"
        verbose_name_plural = "Layanan/Program"
        ordering = ["urutan", "nama"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Layanan, self.nama, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(status="terbit", tanggal_terbit__lte=timezone.now())


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=250)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)

    objects = BeritaQuerySet.as_manager()

    class Meta:
        verbose_name = "Berita"
        verbose_name_plural = "Berita"
        ordering = ["-tanggal_terbit"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Berita, self.judul, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    nama = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)

    class Meta:
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"
        ordering = ["waktu_mulai"]

    def __str__(self):
        return self.nama


class Pesan(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        verbose_name = "Pesan masuk"
        verbose_name_plural = "Pesan masuk"
        ordering = ["-waktu_kirim"]

    def __str__(self):
        return f"{self.subjek} - {self.nama}"


class Tautan(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Tautan terkait"
        verbose_name_plural = "Tautan terkait"
        ordering = ["urutan", "nama"]

    def __str__(self):
        return self.nama