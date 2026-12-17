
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

class AbsoluteImageURLField(serializers.ImageField):
    def to_representation(self, value):
        url = super().to_representation(value)

        if url and self.context.get("request"):
            return self.context["request"].build_absolute_uri(url)

        return url
    
class ProfilSerializer(serializers.ModelSerializer):
    logo = AbsoluteImageURLField(required=False, allow_null=True)
    class Meta:
        model = Profil
        fields = "__all__"


class PengurusSerializer(serializers.ModelSerializer):
    foto = AbsoluteImageURLField(required=False, allow_null=True)
    class Meta:
        model = Pengurus
        fields = "__all__"


class ProgramSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageURLField(required=False, allow_null=True)
    class Meta:
        model = Program
        fields = "__all__"


class BeritaSerializer(serializers.ModelSerializer):
    foto_sampul = AbsoluteImageURLField(required=False, allow_null=True)
    class Meta:
        model = Berita
        fields = "__all__"


class AgendaSerializer(serializers.ModelSerializer):
    foto = AbsoluteImageURLField(required=False, allow_null=True)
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
        read_only_fields = ["id", "tanggal_kirim"]

    def validate_nama(self, value):
        if not value.strip():
            raise serializers.ValidationError("Nama tidak boleh kosong.")
        return value.strip()

    def validate_subjek(self, value):
        if not value.strip():
            raise serializers.ValidationError("Subjek tidak boleh kosong.")
        return value.strip()

    def validate_pesan(self, value):
        if not value.strip():
            raise serializers.ValidationError("Pesan tidak boleh kosong.")
        return value.strip()
    def validate_sudah_dibaca(self, value):
        request = self.context.get("request")

        if request and not (
            request.user.is_authenticated and request.user.is_staff
        ):
            if value:
                raise serializers.ValidationError(
                    "Pengunjung tidak dapat mengubah status pesan."
                )

        return value

class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = "__all__"

class BannerSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageURLField(required=False, allow_null=True)
    class Meta:
        model = Banner
        fields = "__all__"


class GaleriSerializer(serializers.ModelSerializer):
    gambar = AbsoluteImageURLField(required=False, allow_null=True)
    class Meta:
        model = Galeri
        fields = "__all__"