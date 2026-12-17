from django.db import models
from django.core.exceptions import ValidationError
from django.utils.text import slugify

class Profil(models.Model):
    nama_organisasi = models.CharField(max_length=200)
    jenis_organisasi = models.CharField(max_length=100)
    organisasi_induk = models.CharField(max_length=200, blank=True)
    tagline = models.CharField(max_length=255, blank=True)
    deskripsi = models.TextField(blank=True)

    logo = models.ImageField(
        upload_to="profil/",
        blank=True,
        null=True,
    )

    email = models.EmailField(blank=True)
    alamat = models.TextField(blank=True)
    nomor_telepon = models.CharField(max_length=20, blank=True)
    jam_pelayanan = models.CharField(max_length=200, blank=True)

    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True)

    statistik_1_label = models.CharField(max_length=100, blank=True)
    statistik_1_nilai = models.CharField(max_length=100, blank=True)

    statistik_2_label = models.CharField(max_length=100, blank=True)
    statistik_2_nilai = models.CharField(max_length=100, blank=True)

    statistik_3_label = models.CharField(max_length=100, blank=True)
    statistik_3_nilai = models.CharField(max_length=100, blank=True)

    def save(self, *args, **kwargs):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Profil organisasi hanya boleh memiliki satu data.")
        super().save(*args, **kwargs)
    def __str__(self):
        return self.nama_organisasi

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"


class Pengurus(models.Model):
    nama = models.CharField(max_length=200)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=20)
    foto = models.ImageField(
        upload_to="pengurus/",
        blank=True,
        null=True,
    )
    urutan = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Pengurus"
        verbose_name_plural = "Data Pengurus"

class Program(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=255, blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(
        upload_to="program/",
        blank=True,
        null=True,
    )
    urutan = models.PositiveIntegerField(default=0)

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.nama) or "program"
            self.slug = base_slug[:220]

            counter = 1
            while Program.objects.filter(slug=self.slug).exclude(pk=self.pk).exists():
                suffix = f"-{counter}"
                self.slug = f"{base_slug[:220 - len(suffix)]}{suffix}"
                counter += 1

        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Program"
        verbose_name_plural = "Program"

class BeritaQuerySet(models.QuerySet):
    def published(self):
        return self.filter(status=Berita.Status.PUBLISHED)

    def drafts(self):
        return self.filter(status=Berita.Status.DRAFT)


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def published(self):
        return self.get_queryset().published()

    def drafts(self):
        return self.get_queryset().drafts()

class Berita(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"
    
    objects = BeritaManager()

    judul = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    ringkasan = models.TextField(blank=True)
    isi = models.TextField(blank=True)
    foto_sampul = models.ImageField(
        upload_to="berita/",
        blank=True,
        null=True,
    )
    tanggal = models.DateField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.judul) or "berita"
            self.slug = base_slug[:280]

            counter = 1
            while Berita.objects.filter(slug=self.slug).exclude(pk=self.pk).exists():
                suffix = f"-{counter}"
                self.slug = f"{base_slug[:280 - len(suffix)]}{suffix}"
                counter += 1

        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul

    class Meta:
        ordering = ["-tanggal", "-created_at"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"


class Agenda(models.Model):
    nama = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=255, blank=True)
    deskripsi = models.TextField(blank=True)
    foto = models.ImageField(
        upload_to="agenda/",
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.nama

    class Meta:
        ordering = ["waktu_mulai"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

class PesanMasuk(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()

    tanggal_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.nama} - {self.subjek}"

    class Meta:
        ordering = ["-tanggal_kirim"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField(max_length=500)
    urutan = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.nama

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"



class Banner(models.Model):
    judul = models.CharField(max_length=200, blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="banner/")
    urutan = models.PositiveIntegerField(default=0)
    aktif = models.BooleanField(default=True)

    def __str__(self):
        return self.judul or f"Banner {self.pk}"

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Banner Beranda"
        verbose_name_plural = "Banner Beranda"


class Galeri(models.Model):
    judul = models.CharField(max_length=200)
    keterangan = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="galeri/")
    tanggal = models.DateField(blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)
    aktif = models.BooleanField(default=True)

    def __str__(self):
        return self.judul

    class Meta:
        ordering = ["urutan", "-id"]
        verbose_name = "Foto Galeri"
        verbose_name_plural = "Galeri Foto"
