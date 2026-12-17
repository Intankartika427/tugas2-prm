
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views


router = DefaultRouter()

router.register("profil", views.ProfilViewSet)
router.register("pengurus", views.PengurusViewSet)
router.register("layanan", views.ProgramViewSet, basename="layanan")
router.register("berita", views.BeritaViewSet)
router.register("agenda", views.AgendaViewSet)
router.register("pesan", views.PesanMasukViewSet)
router.register("tautan", views.TautanTerkaitViewSet)
router.register("banner", views.BannerViewSet)
router.register("galeri", views.GaleriViewSet)
router.register(
    "kelola/berita",
    views.KelolaBeritaViewSet,
    basename="kelola-berita",
)

router.register(
    "kelola/pesan",
    views.KelolaPesanViewSet,
    basename="kelola-pesan",
)

urlpatterns = [
    path("health/", views.health_check, name="health-check"),
    path("", include(router.urls)),
]
