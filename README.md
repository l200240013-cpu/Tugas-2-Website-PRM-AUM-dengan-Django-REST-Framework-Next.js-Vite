# Website SD Islam Program Khusus Muhammadiyah Delanggu

Tugas 2 mata kuliah Pemrograman Web berbasis Framework (TIF1336).

> Website ini dibuat untuk tugas kuliah, bukan website resmi SD IPK Muhammadiyah Delanggu.

## Anggota

| Nama | NIM | Akun commit |
| --- | --- | --- |
| Reyhan Surya Putra | L200240013 | L2413Reyhan, Resovelt|
| Danang Estu Sambodo | L200240051 | Danang Estu |

## Objek yang dipilih

| | |
| --- | --- |
| Nama | SD Islam Program Khusus Muhammadiyah Delanggu |
| Jenis | AUM pendidikan |
| Wilayah | Delanggu, Klaten, Jawa Tengah |
| Organisasi induk | Pimpinan Cabang Muhammadiyah Delanggu |
| Alamat | Jl. Raya Delanggu Utara, Ciran, Gatak, Delanggu, Klaten 57471 |

## Sumber data

| Data | Sumber | Tanggal diambil |
| --- | --- | --- |
| Profil, sejarah, visi, misi | Administrasi SD IPK Muhammadiyah Delanggu | 23 Desember 2026 |
| Angka penting (tahun berdiri, ruang kelas, akreditasi) | Administrasi SD IPK Muhammadiyah Delanggu | 9 Desember 2026 |
| Pengurus dan komite | Administrasi SD IPK Muhammadiyah Delanggu | 9 Desember 2026 |
| Guru dan tenaga kependidikan | Administrasi SD IPK Muhammadiyah Delanggu | 23 Desember 2026 |
| Layanan/program | Administrasi SD IPK Muhammadiyah Delanggu | 9 Desember 2026 |
| Berita | Administrasi SD IPK Muhammadiyah Delanggu | 23 Desember 2026 |
| Foto sekolah, berita, program | Administrasi SD IPK Muhammadiyah Delanggu | 23 Desember 2026 |
| Logo sekolah | Administrasi SD IPK Muhammadiyah Delanggu | 23 Desember 2026 |
| Agenda | Administrasi SD IPK Muhammadiyah Delanggu | 23 Desember 2026 |

**Izin penggunaan data :** Walimin, S.Pd.I. M.Pd Guru - PAI (Kelas I, IV, VI)



## Kode yang dipakai ulang

Tidak ada 

## Kontribusi

| Anggota | Kontribusi (berdasarkan riwayat commit) | Commit |
| --- | --- | --- |
| Reyhan | Setup proyek dan DRF, model, ViewSet/Router, JWT, permission, pagination, throttle, test API, persiapan produksi, Supabase Storage | 28 ( L2413Reyhan, Resovelt) |
| Danang | Admin, serializer, views dan URL awal, seed data dan media, setup Vite/React, navbar, komponen, persiapan deploy, Docker, halaman frontend | 22 |

## Teknologi

- **Backend:** Django 6, Django REST Framework, Simple JWT, drf-spectacular, django-cors-headers, WhiteNoise, Gunicorn, dikelola dengan uv
- **Frontend:** Vite, React 19, React Router
- **Database:** SQLite (lokal), PostgreSQL (Docker dan produksi)
- **Media:** Supabase Storage (protokol S3, `django-storages`)

## Arsitektur

```mermaid
flowchart LR
    B[Browser] --> FE["Frontend Vite + React<br/>Vercel<br/>https://sd-ipk-muhammadiyah-delanggu.danangestu.my.id/"]
    B -->|REST + Bearer token| API["API Django + DRF<br/><br/>api.sd-ipk-muhammadiyah-delanggu.danangestu.my.id"]
    API --> DB[("PostgreSQL<br/>")]
    API --> S[("Supabase Storage")]
``` 

Frontend diunduh browser dari Vercel, lalu browser memanggil API secara langsung.

## Menjalankan di laptop

Kebutuhan: Python 3.12+, uv, dan Node.js 22 LTS.

```bash
git clone https://github.com/l200240013-cpu/Tugas-2-Website-PRM-AUM-dengan-Django-REST-Framework-Next.js-Vite.git
cd Tugas-2-Website-PRM-AUM-dengan-Django-REST-Framework-Next.js-Vite
```

Backend:

```bash
cd backend
cp .env.example .env      
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

Frontend (terminal lain, dari folder utama):

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:8000/api/
- Swagger: http://localhost:8000/api/docs/

## Menjalankan dengan Docker

```bash
docker compose up --build
docker compose exec api python manage.py seed_data
docker compose exec api python manage.py createsuperuser
```

- Frontend: http://localhost:8080
- API: http://localhost:8000/api/
- Swagger: http://localhost:8000/api/docs/

## Test

```bash
cd backend
uv run python manage.py test
```

## Endpoint utama

| Endpoint | Akses |
| --- | --- |
| `GET /api/profil/`, `/api/pengurus/`, `/api/tenaga-pendidik/`, `/api/tautan/` | Publik |
| `GET /api/layanan/`, `/api/layanan/<slug>/` | Publik |
| `GET /api/berita/?page=&search=`, `/api/berita/<slug>/` | Publik |
| `GET /api/agenda/?waktu=akan-datang` atau `selesai` | Publik |
| `POST /api/pesan/` (5 per jam per IP) | Publik |
| `POST /api/auth/token/`, `/api/auth/token/refresh/` | Login |
| `/api/kelola/berita/`, `/api/kelola/pesan/` | Staf |

## Produksi

| Layanan | URL | Platform | Alasan |
| --- | --- | --- | --- |
| Frontend | https://sd-ipk-muhammadiyah-delanggu.danangestu.my.id | Vercel | Familiran dengan platformnya |
| API | https://api.sd-ipk-muhammadiyah-delanggu.danangestu.my.id/api/ | Vercel | Familiran dengan platfornnya |
| Dokumentasi API | https://api.sd-ipk-muhammadiyah-delanggu.danangestu.my.id/api/docs/ | Drf | Mudah dipakai |
| Database | - | PostgreSQL | Kapabilitas lengkap |
| Media | - | Supabase Storage | Kompatibel dengan protokol S3 |

## Domain dan DNS

- **Domain:** danangestu.my.id
- **Registrar:** rumahweb

| Tipe | Nama (host) | Nilai (target) | Untuk |
| --- | --- | --- | --- |
| CNAME | sd-ipk-muhammadiyah-delanggu.danangestu.my.id | 30c337027a8a9aec.vercel-dns-017.com | Frontend |
| CNAME | api.sd-ipk-muhammadiyah-delanggu | 79cf805d727936da.vercel-dns-017.com | API |

## Environment variable

Lihat `backend/.env.example` dan `frontend/.env.example`. Nilai rahasia hanya disimpan di `.env` lokal dan dashboard platform.

| Variabel | Kegunaan |
| --- | --- |
| `SECRET_KEY` | Kunci rahasia Django |
| `DEBUG` | `False` di produksi |
| `ALLOWED_HOSTS` | Domain API |
| `CSRF_TRUSTED_ORIGINS` | Domain API dengan `https://` |
| `CORS_ALLOWED_ORIGINS` | Domain frontend yang diizinkan |
| `DATABASE_URL` | Kosong berarti SQLite |
| `SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_REGION` | Lokasi object storage; endpoint kosong berarti folder lokal |
| `SUPABASE_S3_ACCESS_KEY`, `SUPABASE_S3_SECRET_KEY` | Kunci object storage |
| `SUPABASE_S3_BUCKET`, `MEDIA_PUBLIC_DOMAIN` | Bucket dan alamat publik media |
| `VITE_API_URL` | URL API (frontend), ditanam saat build |

## Penyimpanan token

- Access token dan refresh token disimpan di `sessionStorage`. Token bertahan saat halaman di-refresh dan hilang saat tab ditutup.
- **Risiko:** skrip yang berhasil disisipkan (XSS) dapat membaca kedua token. Risiko dikurangi karena React meng-escape teks dan kode tidak memakai `dangerouslySetInnerHTML`.
- Access token berlaku 5 menit dan refresh token 1 hari (bawaan Simple JWT).
- **Saat kedaluwarsa:** jika API membalas 401, frontend meminta access token baru memakai refresh token lalu mengulang permintaan sekali. Jika gagal, token dihapus dan pengguna harus login lagi.

## LINK VIDEO DEMO 
https://drive.google.com/file/d/1___xwwYWpaYX0A7xnTkbA0RdEWr_uv_-/view?usp=sharing