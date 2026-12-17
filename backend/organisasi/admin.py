
from django.contrib import admin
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

admin.site.site_header = "Admin PRM Palur Utara"
admin.site.site_title = "PRM Palur Utara"
admin.site.index_title = "Pengelolaan Website PRM Palur Utara"

@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama_organisasi", "jenis_organisasi", "organisasi_induk")

    def has_add_permission(self, request):
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    list_display_links = ("nama",)
    list_editable = ("urutan",)
    search_fields = ("nama", "jabatan")
    ordering = ("urutan", "nama")


@admin.register(Program)
class ProgramAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    list_display_links = ("nama",)
    list_editable = ("urutan",)
    search_fields = ("nama", "ringkasan")
    prepopulated_fields = {"slug": ("nama",)}
    ordering = ("urutan", "nama")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "tanggal", "status")
    list_filter = ("status", "tanggal")
    search_fields = ("judul", "ringkasan", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama", "waktu_mulai", "tempat")
    list_filter = ("waktu_mulai",)
    search_fields = ("nama", "tempat", "deskripsi")
    date_hierarchy = "waktu_mulai"


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = (
        "nama",
        "email",
        "subjek",
        "tanggal_kirim",
        "sudah_dibaca",
    )

    list_filter = ("sudah_dibaca", "tanggal_kirim")

    search_fields = ("nama", "email", "subjek", "pesan")

    date_hierarchy = "tanggal_kirim"

    readonly_fields = (
        "nama",
        "email",
        "subjek",
        "pesan",
        "tanggal_kirim",
        "sudah_dibaca",
    )

    actions = [
        "tandai_sudah_dibaca",
        "tandai_belum_dibaca",
    ]

    @admin.action(description="Tandai sebagai sudah dibaca")
    def tandai_sudah_dibaca(self, request, queryset):
        jumlah = queryset.update(sudah_dibaca=True)

        self.message_user(
            request,
            f"{jumlah} pesan berhasil ditandai sudah dibaca.",
        )

    @admin.action(description="Tandai sebagai belum dibaca")
    def tandai_belum_dibaca(self, request, queryset):
        jumlah = queryset.update(sudah_dibaca=False)

        self.message_user(
            request,
            f"{jumlah} pesan berhasil ditandai belum dibaca.",
        )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    list_display_links = ("nama",)
    list_editable = ("urutan",)
    search_fields = ("nama",)
    ordering = ("urutan", "nama")

@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ("judul", "urutan", "aktif")
    list_editable = ("urutan", "aktif")
    search_fields = ("judul", "deskripsi")
    ordering = ("urutan", "id")


@admin.register(Galeri)
class GaleriAdmin(admin.ModelAdmin):
    list_display = ("judul", "tanggal", "urutan", "aktif")
    list_editable = ("urutan", "aktif")
    list_filter = ("aktif", "tanggal")
    search_fields = ("judul", "keterangan")
    ordering = ("urutan", "-id")