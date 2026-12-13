
from datetime import date

from django.contrib.auth import get_user_model

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Berita, PesanMasuk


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
