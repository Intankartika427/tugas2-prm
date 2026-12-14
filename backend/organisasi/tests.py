from django.core.management import call_command
from .models import Berita, PesanMasuk, Agenda, Program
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

    def test_pengunjung_dapat_melihat_profil(self):
        response = self.client.get("/api/profil/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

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
            "/api/agenda/?waktu=akan_datang"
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