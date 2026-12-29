# Website PRM Palur Utara

Tugas 2 mata kuliah Pemrograman Web berbasis Framework (TIF1336) 
> Website ini dibuat untuk tugas kuliah, bukan website resmi **Pimpinan Ranting Muhammadiyah (PRM) Palur Utara** . Platform ini dirancang untuk menyajikan informasi organisasi, pengurus, program kerja, berita, agenda kegiatan, galeri, dan informasi terkait lainnya. Selain itu, tersedia halaman pengelolaan yang memungkinkan staf mengatur dan memperbarui konten organisasi.

---

## 1. Identitas Anggota

| No. | Nama | NIM |
| :-: | ---- | --- |
| 1 | Intan Kartika Sari | L200240006 |
| 2 | Zola Icha Shafira | L200240032 |

---

## 2. Profil PRM/AUM

| Informasi | Keterangan |
| --- | --- |
| Nama organisasi | Pimpinan Ranting Muhammadiyah Palur Utara |
| Jenis organisasi | Pimpinan Ranting Muhammadiyah (PRM) |
| Wilayah | Palur Utara, Palur, Mojolaban, Sukoharjo |
| Organisasi induk | PCM Bekonang |

---

## 3. Fitur Website

### Halaman publik

- Beranda dan profil organisasi.
- Informasi pengurus organisasi.
- Informasi program kerja.
- Berita dan artikel kegiatan.
- Agenda kegiatan.
- Galeri dokumentasi.
- Tautan terkait.
- Informasi kontak organisasi.

### Halaman pengelolaan

`https://api.prmpalurutara.shafira.site/admin/`

- Login staf.
- Pengelolaan profil organisasi.
- Pengelolaan data pengurus.
- Pengelolaan program kerja.
- Pengelolaan berita.
- Pengelolaan agenda.
- Pengelolaan galeri dan tautan terkait.

`https://prmpalurutara.shafira.site/kelola/`

- Pengelolaan berita.
- Pengelolaan pesan masuk.

---

## 4. Sumber Data

Data yang ditampilkan pada website berasal dari informasi organisasi dan dokumentasi yang digunakan selama pengembangan.

| No. | Jenis Data | Sumber Data | Keterangan |
| :-: | --- | --- | --- |
| 1 | Profil organisasi | Ketua PRM Palur Utara (Bp. Waluyo) | Informasi identitas dan profil PRM |
| 2 | Data pengurus | Ketua PRM Palur Utara (Bp. Waluyo) | Nama dan jabatan pengurus |
| 3 | Program kerja | Ketua PRM Palur Utara (Bp. Waluyo) | Informasi program organisasi |
| 4 | Berita | Ketua PRM Palur Utara (Bp. Waluyo) | Informasi berita dan kegiatan |
| 5 | Agenda | Ketua PRM Palur Utara (Bp. Waluyo) | Jadwal kegiatan organisasi |
| 6 | Galeri | Ketua PRM Palur Utara (Bp. Waluyo) | Dokumentasi foto kegiatan |
| 7 | Tautan terkait | Internet | Tautan organisasi atau sumber terkait |

**Pengurus yang memberikan izin penggunaan data:** H.Waluyo, S.Pd, M.Pd

**Tanggal pengumpulan data:** 10-12 Desember 2026

---

## 5. Kode yang Digunakan Ulang dari Tugas 1

*Tidak ada kode dari Tugas 1 yang digunakan ulang.*

---

## 6. Kontribusi Anggota

| No. | Nama Anggota | Kontribusi/Pekerjaan |
| :-: | --- | --- |
| 1 | Intan | **BACKEND:**<br>1. Setup dan konfigurasi backend<br>2. Model dan database<br>3. Serializer dan endpoint API<br>4. JWT Authentication dan permission<br>5. Pagination dan search berita<br>6. Pengujian fitur2<br>7. Menguji integrasi backend<br><br>**FRONTEND:**<br>1. Halaman Berita: Daftar berita, pencarian, pagination, dan halaman detail berita<br>2. Halaman Agenda: Daftar agenda, pemisahan agenda mendatang dan selesai, informasi tanggal dan Lokasi<br>3. Halaman Kontak: Informasi kontak dan formular pesan yang terhubung ke API<br>4. Halaman Login: Form login dan autentikasi menggunakan JWT<br>5. Dashboard Kelola: Halaman khusus staf untuk mengelola berita dan pesan masuk<br>6. Proteksi halaman: Membatasi akses dashboard untuk pengguna yang sudah login dan berhak<br>7. Percantik halaman beranda dan profil<br><br>**DOCKER & DEPLOYMENT**<br>PPT, Video Demo, README |
| 2 | Zola | **BACKEND:**<br>1. Filter agenda berdasarkan waktu<br>2. Throttling atau pembatasan pengiriman pesan<br>3. Management command seed_data<br>4. Penyempurnaan konfigurasi Django admin<br>5. Pengujian fitur2<br>6. Menguji integrasi backend<br><br>**FRONTEND:**<br>1. Homepage: Hero section, statistik, profil singkat, berita terbaru, galeri, agenda, dan footer<br>2. Halamn Profil: Menampilkan identitas, deskripsi, sejarah, visi, misi<br>3. Halaman pengurus: Menampilkan 14 data pengurus, jabatan, periode, foto atau placeholder<br>4. Halaman Layanan/Program: Menampilkan daftar program, dan informasi masing2 program<br>5. Desain dan responsivitas: Merapikan tampilan halaman yang dikerjakan agar konsisten di desktop dan hp<br>6. Percantik header halaman beranda<br><br>**DOCKER & DEPLOYMENT**<br>PPT, Video Demo, README |

---

## 7. Teknologi yang Digunakan

| Bagian | Teknologi |
| --- | --- |
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL (Supabase) |
| Object Storage | Supabase Storage (S3-compatible) |
| API Documentation | drf-spectacular / Swagger UI |
| Containerization | Docker dan Docker Compose |
| Frontend Hosting | Vercel |
| Backend Hosting | Vercel |
| Domain dan DNS | Hostinger |
| Version Control | Git dan GitHub |

---

## 8. Arsitektur Sistem

Arsitektur website menggunakan pola frontend, backend API, database, dan object storage.

```mermaid
flowchart TD
    A[Browser / Pengguna] --> B[Frontend React + Vite]
    B --> C[Backend Django REST Framework]
    C --> D[(PostgreSQL - Supabase)]
    C --> E[Supabase Storage]

    B -. Hosting .-> F[Vercel Frontend]
    C -. Hosting .-> G[Vercel Backend]
    F -. Domain .-> H[prmpalurutara.shafira.site]
    G -. Domain .-> I[api.prmpalurutara.shafira.site]
```

### Alur sistem

1. Pengguna mengakses website melalui browser.
2. Frontend React menampilkan halaman website.
3. Frontend mengambil data dari backend melalui REST API.
4. Backend Django REST Framework memproses permintaan dan mengambil atau menyimpan data ke PostgreSQL.
5. File gambar dan media disimpan menggunakan Supabase Storage.
6. Frontend dan backend diakses melalui domain masing-masing.

---

## 9. Persyaratan Menjalankan Project

Pastikan perangkat telah memiliki:

- Git.
- Python sesuai versi yang digunakan project.
- uv.
- Node.js dan npm.
- Docker Desktop dan Docker Compose.

---

## 10. Menjalankan Project Tanpa Docker

### A. Clone repository

```bash
git clone https://github.com/Intankartika427/tugas2-prm.git
cd tugas2-prm
```

### B. Menjalankan backend

Masuk ke folder backend:

```bash
cd backend
```

Install dependency:

```bash
uv sync --locked
```

Salin `.env.example` menjadi `.env`, kemudian sesuaikan konfigurasi untuk lingkungan lokal.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Jalankan migrasi database:

```bash
uv run python manage.py migrate
```

Masukkan data awal:

```bash
uv run python manage.py seed_data
```

Buat akun administrator jika diperlukan:

```bash
uv run python manage.py createsuperuser
```

Jalankan server backend:

```bash
uv run python manage.py runserver
```

Backend lokal dapat diakses melalui:

`http://127.0.0.1:8000/`

Dokumentasi API lokal:

`http://127.0.0.1:8000/api/docs/`

### C. Menjalankan frontend

Buka terminal baru dan masuk ke folder frontend:

```bash
cd frontend
```

Install dependency:

```bash
npm ci
```

Salin `.env.example` menjadi `.env`, lalu sesuaikan alamat API lokal.

```powershell
Copy-Item .env.example .env
```

Contoh konfigurasi:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Jalankan frontend:

```bash
npm run dev
```

Frontend lokal dapat diakses melalui alamat yang ditampilkan oleh Vite, biasanya:

`http://localhost:5173/`

---

## 11. Menjalankan Project dengan Docker

Clone Repository:

```bash
git clone https://github.com/Intankartika427/tugas2-prm.git
cd tugas2-prm
```

Pastikan Docker Desktop sudah berjalan.

Dari folder utama repository, jalankan:

```bash
docker compose up -d --build
```

Menjalankan migrasi:

```bash
docker compose exec api python manage.py migrate
```

Memasukkan data awal:

```bash
docker compose exec api python manage.py seed_data
```

Menghentikan container:

```bash
docker compose down
```

Perintah `docker compose down` tidak menghapus volume database. Hindari menggunakan opsi `-v` apabila ingin mempertahankan data lokal.

### Alamat akses lokal Docker

| Layanan | URL |
| --- | --- |
| Frontend | `http://localhost:3000` |
| Backend | `http://localhost:8000` |
| Dokumentasi API | `http://localhost:8000/api/docs/` |

---

## 12. Environment Variables

### A. Backend

| Variabel | Fungsi |
| --- | --- |
| `DJANGO_SECRET_KEY` | Secret key Django |
| `DJANGO_DEBUG` | Mengatur mode debug |
| `DJANGO_ALLOWED_HOSTS` | Daftar host yang diizinkan |
| `DATABASE_URL` | URL koneksi database |
| `CORS_ALLOWED_ORIGINS` | Daftar origin frontend yang diizinkan |
| `CSRF_TRUSTED_ORIGINS` | Daftar origin tepercaya untuk CSRF |
| `USE_SUPABASE_STORAGE` | Mengaktifkan Supabase Storage |
| `AWS_ACCESS_KEY_ID` | Access key untuk object storage |
| `AWS_SECRET_ACCESS_KEY` | Secret access key untuk object storage |
| `AWS_STORAGE_BUCKET_NAME` | Nama bucket penyimpanan |
| `AWS_S3_ENDPOINT_URL` | Endpoint S3-compatible storage |
| `AWS_S3_REGION_NAME` | Region object storage |
| `AWS_S3_CUSTOM_DOMAIN` | Domain publik media |

### B. Frontend

| Variabel | Fungsi |
| --- | --- |
| `VITE_API_URL` | Alamat API backend yang digunakan frontend |

### C. Penyimpanan token

Website menggunakan mekanisme autentikasi berbasis **JWT (JSON Web Token)** yang terdiri dari access token dan refresh token.

Kedua token disimpan menggunakan `sessionStorage` pada browser. Access token digunakan untuk mengakses endpoint API yang membutuhkan autentikasi dan dikirim melalui HTTP header dengan format `Authorization: Bearer <access_token>`.

Masa berlaku token diatur sebagai berikut:

| Jenis Token | Masa Berlaku |
| --- | --- |
| Access Token | 30 menit |
| Refresh Token | 1 hari (24 jam) |

Ketika access token kedaluwarsa dan API mengembalikan status HTTP 401, frontend mencoba memperbarui access token menggunakan refresh token melalui endpoint `/auth/token/refresh/`. Jika berhasil, access token baru disimpan dan permintaan API sebelumnya diulangi.

Jika proses refresh gagal, access token dan refresh token dihapus dari `sessionStorage`, kemudian pengguna diarahkan kembali ke halaman login.

Penyimpanan menggunakan `sessionStorage` sehingga token tersedia selama sesi tab browser berlangsung dan tidak disimpan secara permanen seperti `localStorage`.

Token dan kredensial rahasia tidak dicantumkan dalam repository. Konfigurasi deployment dikelola melalui environment variable pada dashboard Vercel.

---

## 13. Deployment Produksi

Website menggunakan Vercel untuk hosting frontend dan backend, Supabase untuk database PostgreSQL dan object storage, serta Hostinger untuk pengelolaan domain dan DNS.

### A. URL Produksi

| Layanan | URL |
| --- | --- |
| Website frontend | `https://prmpalurutara.shafira.site/` |
| Backend API | `https://api.prmpalurutara.shafira.site/` |
| Dokumentasi API | `https://api.prmpalurutara.shafira.site/api/docs/` |

### B. Platform dan Alasan Pemilihan

| Komponen | Platform | Alasan |
| --- | --- | --- |
| Frontend | Vercel | Mendukung deployment frontend dan integrasi dengan GitHub |
| Backend | Vercel | Digunakan untuk deployment aplikasi backend |
| Database | Supabase PostgreSQL | Menyediakan layanan database PostgreSQL terkelola |
| Object Storage | Supabase Storage | Menyimpan file media secara terpisah dari aplikasi |
| Domain dan DNS | Hostinger | Digunakan untuk pengelolaan domain dan record DNS |

### C. Informasi Domain dan DNS

Domain utama:

`shafira.site`

Subdomain yang digunakan:

- `prmpalurutara.shafira.site`
- `api.prmpalurutara.shafira.site`

Pengaturan DNS dilakukan melalui Hostinger DNS Zone Editor.

| Nama/Host | Jenis Record | Target/Value | Keterangan |
| --- | --- | --- | --- |
| prmpalurutara | CNAME | 2b10c9fe7786176e.vercel-dns-017.com | Domain frontend |
| api.prmpalurutara | CNAME | 1e5542fb967f4177.vercel-dns-017.com | Domain backend |

Informasi registrar dan masa aktif domain:

- Registrar: HOSTINGER operations, UAB
- Tanggal pendaftaran: 12 Desember 2026
- Masa aktif domain: 1 Tahun
- Tanggal kedaluwarsa: 11 Desember 2027

---

## 14. Akun Demo untuk Penilaian

Akun demo staf digunakan untuk membantu dosen melakukan pengujian fitur pengelolaan website.

Informasi akun demo tidak dicantumkan di repository publik dan akan disampaikan secara terpisah kepada dosen.

---

## 15. Pengujian

Pengujian dilakukan pada sisi backend dan frontend.

### Backend

Perintah pemeriksaan:

```bash
uv run python manage.py check
```

Menjalankan test:

```bash
uv run python manage.py test
```

### Frontend

Install dependency:

```bash
npm ci
```

Menjalankan pemeriksaan lint:

```bash
npm run lint
```

Membangun aplikasi:

```bash
npm run build
```

---

## 16. Referensi

- Dokumentasi Django: https://docs.djangoproject.com/
- Dokumentasi Django REST Framework: https://www.django-rest-framework.org/
- Dokumentasi React: https://react.dev/
- Dokumentasi Vite: https://vite.dev/
- Dokumentasi Supabase: https://supabase.com/docs
- Dokumentasi Vercel: https://vercel.com/docs
- Dokumentasi Docker: https://docs.docker.com/

---

**Repository GitHub:** https://github.com/Intankartika427/tugas2-prm

**Website Produksi:** https://prmpalurutara.shafira.site/
