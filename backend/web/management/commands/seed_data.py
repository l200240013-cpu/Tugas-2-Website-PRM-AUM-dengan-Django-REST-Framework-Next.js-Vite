
import json
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.dateparse import parse_datetime

from web.models import (
    Profil,
    Pengurus,
    Layanan,
    Berita,
    Agenda,
    Tautan,
    TenagaPendidik
)


class Command(BaseCommand):
    help = "Mengisi database dan media dari file seed_data.json"

    def handle(self, *args, **options):
        file_json = (
            Path(__file__).resolve().parents[2]
            / "seed"
            / "seed_data.json"
        )

        if not file_json.exists():
            raise CommandError(
                f"File JSON tidak ditemukan: {file_json}"
            )

        try:
            with file_json.open("r", encoding="utf-8") as file:
                data = json.load(file)
        except json.JSONDecodeError as error:
            raise CommandError(
                f"Format JSON tidak valid: {error}"
            )

        if not isinstance(data, dict):
            raise CommandError(
                "Data JSON harus berupa object."
            )

        required_keys = [
            "profil",
            "pengurus",
            "layanan",
            "berita",
            "agenda",
            "tautan",
            "tenaga_pendidik"
        ]

        for key in required_keys:
            if key not in data:
                raise CommandError(
                    f"Bagian '{key}' tidak ditemukan dalam JSON."
                )

        if not isinstance(data["profil"], dict):
            raise CommandError(
                "Bagian profil harus berupa object."
            )

        for key in required_keys[1:]:
            if not isinstance(data[key], list):
                raise CommandError(
                    f"Bagian '{key}' harus berupa list."
                )

        with transaction.atomic():
            if data.get("profil"):
                self.seed_profil(data["profil"])

            self.seed_pengurus(data["pengurus"])
            self.seed_layanan(data["layanan"])
            self.seed_berita(data["berita"])
            self.seed_agenda(data["agenda"])
            self.seed_tautan(data["tautan"])
            self.seed_tenaga_pendidik(data["tenaga_pendidik"])

        self.stdout.write(
            self.style.SUCCESS(
                "Semua seed data berhasil diproses."
            )
        )

    def ambil_foto(self, nama_file):
        """Mencari file foto di dalam folder seed/seed_media.
        Mengembalikan Path jika ditemukan.
        """

        if not nama_file:
            return None

        folder_seed_media = (
            Path(__file__).resolve().parents[2]
            / "seed"
            / "seed_media"
        ).resolve()

        lokasi_foto = (
            folder_seed_media / nama_file
        ).resolve()

        # Mencegah path keluar dari folder seed_media.
        if not lokasi_foto.is_relative_to(folder_seed_media):
            raise CommandError(
                f"Lokasi foto tidak valid: {nama_file}"
            )

        if not lokasi_foto.is_file():
            raise CommandError(
                f"Foto tidak ditemukan: {lokasi_foto}"
            )

        return lokasi_foto

    
    def simpan_foto(self, objek, field, nama_file):
        """
        Menghubungkan foto lokal ke ImageField.
        Jika foto yang sama sudah tersimpan, tidak mengunggah ulang.
        Jika nama_file kosong, foto lama dipertahankan.
        """

        foto = self.ambil_foto(nama_file)

        if foto is None:
            return

        image_field = getattr(objek, field)

        nama_foto_baru = foto.name

        # Jika foto yang sama sudah terpasang, lewati.
        if image_field.name and image_field.name.endswith(
            f"/{nama_file}"
        ):
            return

        with foto.open("rb") as file:
            image_field.save(
                foto.name,
                File(file),
                save=False,
            )

        objek.save(update_fields=[field])

        

    def seed_profil(self, data):
        profil = Profil.objects.first()

        if profil is None:
            profil = Profil()

        fields = [
            "nama",
            "nama_singkat",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "angka1_label",
            "angka1_nilai",
            "angka2_label",
            "angka2_nilai",
            "angka3_label",
            "angka3_nilai",
        ]

        for field in fields:
            if field in data:
                setattr(profil, field, data[field])

        profil.save()

        self.simpan_foto(
            profil,
            "gambar_utama",
            data.get("gambar_utama"),
        )

        self.stdout.write("Profil berhasil diproses.")

    def seed_pengurus(self, daftar):
        for item in daftar:
            if not item.get("nama") or not item.get("jabatan"):
                raise CommandError(
                    "Pengurus harus memiliki nama dan jabatan."
                )

            pengurus, _ = Pengurus.objects.update_or_create(
                nama=item["nama"],
                jabatan=item["jabatan"],
                periode=item.get("periode", ""),
                defaults={
                    "urutan": item.get("urutan", 0),
                },
            )

            self.simpan_foto(
                pengurus,
                "foto",
                item.get("foto"),
            )

        self.stdout.write("Pengurus berhasil diproses.")


    def seed_tenaga_pendidik(self, daftar):
        for item in daftar:
            if not item.get("nama") or not item.get("jabatan"):
                raise CommandError(
                    "Tenaga pendidik harus memiliki nama dan jabatan."
                )

            tenaga_pendidik, _ = TenagaPendidik.objects.update_or_create(
                nama=item["nama"],
                defaults={
                    "jabatan": item["jabatan"],
                    "urutan": item.get("urutan", 0),
                },
            )

            self.simpan_foto(
                tenaga_pendidik,
                "foto",
                item.get("foto"),
            )

        self.stdout.write(
            "Guru dan tenaga kependidikan berhasil diproses."
        )

    
    def seed_layanan(self, daftar):
        kategori_valid = {
            pilihan[0]
            for pilihan in Layanan.KATEGORI_CHOICES
        }

        for item in daftar:
            if not item.get("nama"):
                raise CommandError(
                    "Layanan harus memiliki nama."
                )

            kategori = item.get("kategori", "unggulan")

            if kategori not in kategori_valid:
                raise CommandError(
                    f"Kategori layanan tidak valid: {kategori}"
                )

            layanan, _ = Layanan.objects.update_or_create(
                nama=item["nama"],
                defaults={
                    "kategori": kategori,
                    "ringkasan": item.get("ringkasan", ""),
                    "deskripsi": item.get("deskripsi", ""),
                    "urutan": item.get("urutan", 0),
                },
            )

            self.simpan_foto(
                layanan,
                "gambar",
                item.get("gambar"),
            )

        self.stdout.write("Layanan berhasil diproses.")


    def seed_berita(self, daftar):
        for item in daftar:
            if not item.get("judul"):
                raise CommandError(
                    "Berita harus memiliki judul."
                )

            defaults = {
                "ringkasan": item.get("ringkasan", ""),
                "isi": item.get("isi", ""),
                "status": item.get("status", "draf"),
            }

            if item.get("tanggal_terbit"):
                tanggal = parse_datetime(
                    item["tanggal_terbit"]
                )

                if tanggal is None:
                    raise CommandError(
                        "Format tanggal berita tidak valid."
                    )

                defaults["tanggal_terbit"] = tanggal

            berita, _ = Berita.objects.update_or_create(
                judul=item["judul"],
                defaults=defaults,
            )

            self.simpan_foto(
                berita,
                "gambar_sampul",
                item.get("gambar_sampul"),
            )

        self.stdout.write("Berita berhasil diproses.")

    def seed_agenda(self, daftar):
        for item in daftar:
            if not item.get("nama") or not item.get("waktu_mulai"):
                raise CommandError(
                    "Agenda harus memiliki nama dan waktu mulai."
                )

            waktu = parse_datetime(
                item["waktu_mulai"]
            )

            if waktu is None:
                raise CommandError(
                    "Format waktu agenda tidak valid."
                )

            Agenda.objects.update_or_create(
                nama=item["nama"],
                waktu_mulai=waktu,
                defaults={
                    "tempat": item.get("tempat", ""),
                    "keterangan": item.get("keterangan", ""),
                },
            )

        self.stdout.write("Agenda berhasil diproses.")

    def seed_tautan(self, daftar):
        for item in daftar:
            if not item.get("nama") or not item.get("url"):
                raise CommandError(
                    "Tautan harus memiliki nama dan URL."
                )

            Tautan.objects.update_or_create(
                url=item["url"],
                defaults={
                    "nama": item["nama"],
                    "urutan": item.get("urutan", 0),
                },
            )

        self.stdout.write("Tautan berhasil diproses.")
