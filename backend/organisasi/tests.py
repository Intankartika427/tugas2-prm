from rest_framework.test import APITestCase
from rest_framework import status


class HealthCheckTest(APITestCase):
    def test_health_check(self):
        response = self.client.get("/api/health/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["status"], "success")
        self.assertEqual(
            response.data["message"],
            "API PRM Palur Utara berjalan dengan baik.",
        )