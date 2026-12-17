from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.filters import SearchFilter
from .throttles import PesanMasukThrottle

from .pagination import BeritaPagination
from .models import (
    Profil,
    Pengurus,
    Program,
    Berita,
    Agenda,
    PesanMasuk,
    TautanTerkait,
    Banner,
    Galeri,
)

from .serializers import (
    ProfilSerializer,
    PengurusSerializer,
    ProgramSerializer,
    BeritaSerializer,
    AgendaSerializer,
    PesanMasukSerializer,
    TautanTerkaitSerializer,
    BannerSerializer,
    GaleriSerializer,
)

from .permissions import (
    IsAdminOrReadOnly,
    IsAdminOrCreateOnly,
)


@api_view(["GET"])
def health_check(request):
    return Response({
        "status": "success",
        "message": "API PRM Palur Utara berjalan dengan baik.",
    })


class ProfilViewSet(viewsets.ModelViewSet):
    queryset = Profil.objects.all()
    serializer_class = ProfilSerializer
    permission_classes = [IsAdminOrReadOnly]


class PengurusViewSet(viewsets.ModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [IsAdminOrReadOnly]


class ProgramViewSet(viewsets.ModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    permission_classes = [IsAdminOrReadOnly]


class BeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all()
    serializer_class = BeritaSerializer
    permission_classes = [IsAdminOrReadOnly]

    pagination_class = BeritaPagination
    filter_backends = [SearchFilter]
    search_fields = ["judul", "ringkasan"]

    def get_queryset(self):
        queryset = Berita.objects.all()

        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(status=Berita.Status.PUBLISHED)

        return queryset


class AgendaViewSet(viewsets.ModelViewSet):
    queryset = Agenda.objects.all()
    serializer_class = AgendaSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()

        if waktu == "akan_datang":
            queryset = queryset.filter(waktu_mulai__gte=sekarang)

        elif waktu == "selesai":
            queryset = queryset.filter(waktu_mulai__lt=sekarang)

        return queryset


class PesanMasukViewSet(viewsets.ModelViewSet):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    permission_classes = [IsAdminOrCreateOnly]
    throttle_classes = [PesanMasukThrottle]

class TautanTerkaitViewSet(viewsets.ModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [IsAdminOrReadOnly]

class BannerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Banner.objects.filter(aktif=True)
    serializer_class = BannerSerializer


class GaleriViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Galeri.objects.filter(aktif=True)
    serializer_class = GaleriSerializer