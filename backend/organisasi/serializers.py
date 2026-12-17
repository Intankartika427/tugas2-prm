
from rest_framework import serializers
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


class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profil
        fields = "__all__"


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = "__all__"


class ProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = "__all__"


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = "__all__"


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = "__all__"


class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = [
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "tanggal_kirim",
            "sudah_dibaca",
        ]
        read_only_fields = ["id", "tanggal_kirim", "sudah_dibaca"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = "__all__"

class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = "__all__"


class GaleriSerializer(serializers.ModelSerializer):
    class Meta:
        model = Galeri
        fields = "__all__"