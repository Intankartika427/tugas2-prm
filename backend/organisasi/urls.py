
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views


router = DefaultRouter()

router.register("profil", views.ProfilViewSet)
router.register("pengurus", views.PengurusViewSet)
router.register("program", views.ProgramViewSet)
router.register("berita", views.BeritaViewSet)
router.register("agenda", views.AgendaViewSet)
router.register("pesan", views.PesanMasukViewSet)
router.register("tautan", views.TautanTerkaitViewSet)
router.register("banner", views.BannerViewSet)
router.register("galeri", views.GaleriViewSet)

urlpatterns = [
    path("health/", views.health_check, name="health-check"),
    path("", include(router.urls)),
]
