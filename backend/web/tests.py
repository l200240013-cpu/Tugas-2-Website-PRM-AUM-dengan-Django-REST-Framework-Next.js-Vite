from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Agenda, Berita, Pesan, Profil

User = get_user_model()

DATA_PESAN_VALID = {
    "nama": "Budi",
    "email": "budi@example.com",
    "subjek": "Tanya pendaftaran",
    "pesan": "Saya ingin menanyakan jadwal pendaftaran siswa baru.",
}


class ApiTestCase(APITestCase):
    def setUp(self):
        # Throttle memakai cache; kosongkan agar antar-test tidak saling memengaruhi.
        cache.clear()
        Profil.objects.create(
            nama="SD Contoh",
            nama_singkat="SD Contoh",
            organisasi_induk="PCM Contoh",
            tentang="Tentang sekolah.",
            alamat="Jl. Contoh No. 1",
        )

    def buat_berita(self, judul, status="terbit", selisih_hari=-1):
        return Berita.objects.create(
            judul=judul,
            ringkasan="Ringkasan",
            isi="Isi berita",
            status=status,
            tanggal_terbit=timezone.now() + timedelta(days=selisih_hari),
        )

    def login(self, username, password):
        respons = self.client.post(
            "/api/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(respons.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {respons.data['access']}")

    # 1
    def test_semua_endpoint_publik_200(self):
        daftar = [
            "/api/profil/",
            "/api/pengurus/",
            "/api/tenaga-pendidik/",
            "/api/layanan/",
            "/api/berita/",
            "/api/agenda/",
            "/api/tautan/",
        ]
        for url in daftar:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)

    # 2
    def test_berita_draf_dan_masa_depan_tidak_tampil(self):
        terbit = self.buat_berita("Berita Terbit")
        draf = self.buat_berita("Berita Draf", status="draf")
        depan = self.buat_berita("Berita Masa Depan", selisih_hari=1)

        daftar = self.client.get("/api/berita/")
        judul = [item["judul"] for item in daftar.data["results"]]
        self.assertEqual(judul, ["Berita Terbit"])

        self.assertEqual(self.client.get(f"/api/berita/{terbit.slug}/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/berita/{draf.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/berita/{depan.slug}/").status_code, 404)

    # 3
    def test_kirim_pesan_valid_201_dan_tersimpan(self):
        respons = self.client.post("/api/pesan/", DATA_PESAN_VALID, format="json")
        self.assertEqual(respons.status_code, 201)
        self.assertEqual(Pesan.objects.count(), 1)

    # 4
    def test_kirim_pesan_tidak_valid_400(self):
        data = {**DATA_PESAN_VALID, "pesan": "Halo"}
        respons = self.client.post("/api/pesan/", data, format="json")
        self.assertEqual(respons.status_code, 400)
        self.assertIn("pesan", respons.data)
        self.assertEqual(Pesan.objects.count(), 0)

    # 5
    def test_kelola_berita_tanpa_token_401(self):
        respons = self.client.get("/api/kelola/berita/")
        self.assertEqual(respons.status_code, 401)

    # 6
    def test_staf_bisa_buat_berita_nonstaf_ditolak(self):
        User.objects.create_user("staf", password="rahasia123", is_staff=True)
        User.objects.create_user("biasa", password="rahasia123")
        data = {
            "judul": "Berita Baru",
            "ringkasan": "Ringkasan",
            "isi": "Isi berita",
            "status": "terbit",
        }

        self.login("staf", "rahasia123")
        respons = self.client.post("/api/kelola/berita/", data, format="json")
        self.assertEqual(respons.status_code, 201)
        self.assertTrue(Berita.objects.filter(judul="Berita Baru").exists())

        self.login("biasa", "rahasia123")
        respons = self.client.post("/api/kelola/berita/", data, format="json")
        self.assertEqual(respons.status_code, 403)

    # 7
    def test_slug_tetap_unik_untuk_judul_sama(self):
        a = self.buat_berita("Judul Sama")
        b = self.buat_berita("Judul Sama")
        self.assertNotEqual(a.slug, b.slug)

    # 8
    def test_filter_agenda_berdasarkan_waktu(self):
        sekarang = timezone.now()
        Agenda.objects.create(nama="Sudah Lewat", waktu_mulai=sekarang - timedelta(days=2), tempat="Aula")
        Agenda.objects.create(nama="Akan Datang", waktu_mulai=sekarang + timedelta(days=2), tempat="Aula")

        akan = self.client.get("/api/agenda/?waktu=akan-datang")
        self.assertEqual([a["nama"] for a in akan.data], ["Akan Datang"])

        selesai = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual([a["nama"] for a in selesai.data], ["Sudah Lewat"])