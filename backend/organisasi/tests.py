from django.contrib.admin.sites import AdminSite
from organisasi.admin import ProfilAdmin
from django.core.management import call_command
from .models import Berita, PesanMasuk, Agenda, Program, Profil
from organisasi.management.commands.seed_data import Command as SeedDataCommand
from datetime import date, timedelta
from django.utils import timezone
from django.core.cache import cache

from django.contrib.auth import get_user_model

from rest_framework import status
from rest_framework.test import APITestCase




class HealthCheckTest(APITestCase):
    def test_health_check(self):
        response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "success")
        self.assertEqual(
            response.data["message"],
            "API PRM Palur Utara berjalan dengan baik.",
        )


class APIPermissionTest(APITestCase):
    def setUp(self):
        User = get_user_model()

        self.admin = User.objects.create_user(
            username="admin_test",
            password="password123",
            is_staff=True,
        )
        self.user_biasa = User.objects.create_user(
            username="user_test",
            password="password123",
            is_staff=False,
        )

    def test_pengunjung_dapat_melihat_profil(self):
        Profil.objects.create(
            nama_organisasi="PRM Palur Utara",
            jenis_organisasi="PRM",
        )

        response = self.client.get("/api/profil/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["nama_organisasi"], "PRM Palur Utara")
        self.assertIsInstance(response.data, dict)
    def test_pengunjung_tidak_dapat_menambahkan_profil(self):
        data = {
            "nama_organisasi": "PRM Palur Utara",
            "jenis_organisasi": "PRM",
        }

        response = self.client.post("/api/profil/", data)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_pengunjung_dapat_mengirim_pesan(self):
        data = {
            "nama": "Pengunjung",
            "email": "pengunjung@example.com",
            "subjek": "Pertanyaan",
            "pesan": "Saya ingin bertanya.",
        }

        response = self.client.post("/api/pesan/", data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)

    def test_pengunjung_tidak_dapat_melihat_pesan_masuk(self):
        response = self.client.get("/api/pesan/")

        self.assertIn(
            response.status_code,
            [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN],
        )

    def test_pengunjung_hanya_melihat_berita_terbit(self):
        Berita.objects.create(
            judul="Berita Terbit",
            slug="berita-terbit",
            tanggal=date.today(),
            status=Berita.Status.PUBLISHED,
        )

        Berita.objects.create(
            judul="Berita Draft",
            slug="berita-draft",
            tanggal=date.today(),
            status=Berita.Status.DRAFT,
        )

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(
            response.data["results"][0]["judul"],
            "Berita Terbit",
        )

    def test_admin_dapat_melihat_berita_draft(self):
        Berita.objects.create(
            judul="Berita Draft",
            slug="berita-draft",
            tanggal=date.today(),
            status=Berita.Status.DRAFT,
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data["results"]), 1)
        self.assertEqual(
            response.data["results"][0]["judul"],
            "Berita Draft",
        )

    def test_admin_dapat_melihat_pesan_masuk(self):
        PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya.",
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.get("/api/pesan/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_pagination_berita_enam_per_halaman(self):
        for nomor in range(1, 9):
            Berita.objects.create(
                judul=f"Berita {nomor}",
                slug=f"berita-{nomor}",
                tanggal=date.today(),
                status=Berita.Status.PUBLISHED,
            )

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 8)
        self.assertEqual(len(response.data["results"]), 6)
        self.assertIsNotNone(response.data["next"])

    def test_pencarian_berita_berdasarkan_judul(self):
        Berita.objects.create(
            judul="Kegiatan Pengajian",
            slug="kegiatan-pengajian",
            tanggal=date.today(),
            status=Berita.Status.PUBLISHED,
        )

        Berita.objects.create(
            judul="Kegiatan Olahraga",
            slug="kegiatan-olahraga",
            tanggal=date.today(),
            status=Berita.Status.PUBLISHED,
        )

        response = self.client.get(
            "/api/berita/?search=Pengajian"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["judul"],
            "Kegiatan Pengajian",
        )

    
    def test_pengunjung_tidak_melihat_berita_mendatang(self):
        Berita.objects.create(
            judul="Berita Mendatang",
            slug="berita-mendatang",
            tanggal=date.today() + timedelta(days=7),
            status=Berita.Status.PUBLISHED,
        )

        response = self.client.get("/api/berita/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)

    def test_detail_berita_terbit_dapat_diakses_dengan_slug(self):
        Berita.objects.create(
            judul="Berita Terbit",
            slug="berita-terbit",
            tanggal=date.today(),
            status=Berita.Status.PUBLISHED,
        )

        response = self.client.get("/api/berita/berita-terbit/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["slug"], "berita-terbit")

    def test_detail_berita_draft_menghasilkan_404(self):
        Berita.objects.create(
            judul="Berita Draft",
            slug="berita-draft",
            tanggal=date.today(),
            status=Berita.Status.DRAFT,
        )

        response = self.client.get("/api/berita/berita-draft/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_detail_berita_mendatang_menghasilkan_404(self):
        Berita.objects.create(
            judul="Berita Mendatang",
            slug="berita-mendatang",
            tanggal=date.today() + timedelta(days=7),
            status=Berita.Status.PUBLISHED,
        )

        response = self.client.get("/api/berita/berita-mendatang/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_pencarian_berita_berdasarkan_isi(self):
        Berita.objects.create(
            judul="Berita Kegiatan",
            slug="berita-kegiatan",
            isi="Pelaksanaan pengajian rutin warga.",
            tanggal=date.today(),
            status=Berita.Status.PUBLISHED,
        )

        response = self.client.get("/api/berita/?search=pengajian")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["slug"],
            "berita-kegiatan",
        )


    def test_profil_hanya_boleh_satu_data(self):
        Profil.objects.create(
            nama_organisasi="PRM Palur Utara",
            jenis_organisasi="PRM",
        )

        with self.assertRaises(Exception):
            Profil.objects.create(
                nama_organisasi="Profil Kedua",
                jenis_organisasi="PRM",
            )

        self.assertEqual(Profil.objects.count(), 1)

    def test_admin_tidak_bisa_menambahkan_profil_kedua(self):
        Profil.objects.create(
            nama_organisasi="PRM Palur Utara",
            jenis_organisasi="PRM",
        )

        profil_admin = ProfilAdmin(Profil, AdminSite())

        self.assertFalse(profil_admin.has_add_permission(
            self.admin
        ))

    def test_admin_tidak_bisa_menghapus_profil(self):
        profil = Profil.objects.create(
            nama_organisasi="PRM Palur Utara",
            jenis_organisasi="PRM",
        )

        profil_admin = ProfilAdmin(Profil, AdminSite())

        self.assertFalse(profil_admin.has_delete_permission(
            self.admin,
            profil,
        ))
    def test_detail_layanan_dapat_diakses_dengan_slug(self):
        Program.objects.create(
            nama="Pengajian Rutin",
            slug="pengajian-rutin",
        )

        response = self.client.get("/api/layanan/pengajian-rutin/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["slug"], "pengajian-rutin")


    def test_kelola_berita_tanpa_login_mendapat_401(self):
        response = self.client.get("/api/kelola/berita/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_kelola_berita_user_biasa_mendapat_403(self):
        self.client.force_authenticate(user=self.user_biasa)

        response = self.client.get("/api/kelola/berita/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_dapat_membuat_berita(self):
        self.client.force_authenticate(user=self.admin)

        data = {
            "judul": "Berita dari Staff",
            "ringkasan": "Berita percobaan",
            "isi": "Isi berita percobaan.",
            "tanggal": date.today().isoformat(),
            "status": Berita.Status.PUBLISHED,
        }

        response = self.client.post(
            "/api/kelola/berita/",
            data,
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Berita.objects.count(), 1)

    def test_staff_dapat_menandai_pesan_sudah_dibaca(self):
        pesan = PesanMasuk.objects.create(
            nama="Pengunjung",
            email="pengunjung@example.com",
            subjek="Pertanyaan",
            pesan="Saya ingin bertanya.",
        )

        self.client.force_authenticate(user=self.admin)

        response = self.client.patch(
            f"/api/kelola/pesan/{pesan.pk}/",
            {"sudah_dibaca": True},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)

    def test_login_mendapatkan_token_jwt(self):
        response = self.client.post(
            "/api/auth/token/",
            {
                "username": "admin_test",
                "password": "password123",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_refresh_token_jwt(self):
        login_response = self.client.post(
            "/api/auth/token/",
            {
                "username": "admin_test",
                "password": "password123",
            },
            format="json",
        )

        refresh_response = self.client.post(
            "/api/auth/token/refresh/",
            {"refresh": login_response.data["refresh"]},
            format="json",
        )

        self.assertEqual(refresh_response.status_code, status.HTTP_200_OK)
        self.assertIn("access", refresh_response.data)

class AgendaFilterTest(APITestCase):
    def setUp(self):
        sekarang = timezone.now()

        self.agenda_akan_datang = Agenda.objects.create(
            nama="Agenda Akan Datang",
            waktu_mulai=sekarang + timedelta(days=7),
        )

        self.agenda_selesai = Agenda.objects.create(
            nama="Agenda Selesai",
            waktu_mulai=sekarang - timedelta(days=7),
        )

    def test_filter_agenda_akan_datang(self):
        response = self.client.get(
            "/api/agenda/?waktu=akan-datang"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["nama"],
            "Agenda Akan Datang",
        )

    def test_filter_agenda_selesai(self):
        response = self.client.get(
            "/api/agenda/?waktu=selesai"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["nama"],
            "Agenda Selesai",
        )

    def test_semua_agenda_tampil_tanpa_filter(self):
        response = self.client.get("/api/agenda/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

class PesanMasukThrottleTest(APITestCase):
    def setUp(self):
        cache.clear()

    def test_pengunjung_dibatasi_lima_pesan_per_jam(self):
        for nomor in range(5):
            response = self.client.post(
                "/api/pesan/",
                {
                    "nama": f"Pengunjung {nomor}",
                    "email": f"pengunjung{nomor}@example.com",
                    "subjek": "Tes throttling",
                    "pesan": "Ini pesan untuk pengujian.",
                },
                format="json",
            )
            self.assertEqual(response.status_code, 201)

        response = self.client.post(
            "/api/pesan/",
            {
                "nama": "Pengunjung keenam",
                "email": "keenam@example.com",
                "subjek": "Tes throttling",
                "pesan": "Pesan keenam.",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 429)

    def test_pengunjung_tidak_bisa_mengirim_status_sudah_dibaca(self):
        jumlah_sebelum = PesanMasuk.objects.count()

        response = self.client.post(
            "/api/pesan/",
            {
                "nama": "Pengunjung",
                "email": "pengunjung@example.com",
                "subjek": "Tes pesan",
                "pesan": "Ini pesan percobaan.",
                "sudah_dibaca": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(PesanMasuk.objects.count(), jumlah_sebelum)

class SeedDataTest(APITestCase):
    def test_perintah_seed_data_dapat_dijalankan(self):
        call_command("seed_data")

        self.assertEqual(Program.objects.count(), 0)

    def test_seed_items_memperbarui_data_tanpa_duplikat(self):
        command = SeedDataCommand()

        data_awal = [
            {
                "nama": "Program Tes",
                "slug": "program-tes",
                "ringkasan": "Ringkasan awal",
            }
        ]

        command.seed_items(
            Program,
            data_awal,
            ["slug"],
            "Program",
        )

        self.assertEqual(Program.objects.count(), 1)

        data_diperbarui = [
            {
                "nama": "Program Tes",
                "slug": "program-tes",
                "ringkasan": "Ringkasan diperbarui",
            }
        ]

        command.seed_items(
            Program,
            data_diperbarui,
            ["slug"],
            "Program",
        )

        self.assertEqual(Program.objects.count(), 1)

        program = Program.objects.get(slug="program-tes")
        self.assertEqual(
            program.ringkasan,
            "Ringkasan diperbarui",
        )