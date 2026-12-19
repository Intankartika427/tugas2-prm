
import json
from pathlib import Path

from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from organisasi.models import (
    Profil,
    Pengurus,
    Program,
    Berita,
    Agenda,
    TautanTerkait,
    Banner,
    Galeri,
)


class Command(BaseCommand):
    help = "Memasukkan data PRM Palur Utara dari file JSON"

    SEED_MEDIA_DIR = (
        Path(__file__).resolve().parents[3]
        / "data"
        / "seed_media"
    )

    IMAGE_FIELDS = {
        Profil: ["logo"],
        Pengurus: ["foto"],
        Program: ["gambar"],
        Berita: ["foto_sampul"],
        Agenda: ["foto"],
        Banner: ["gambar"],
        Galeri: ["gambar"],
    }

    REQUIRED_KEYS = [
        "profil",
        "pengurus",
        "program",
        "berita",
        "agenda",
        "tautan_terkait",
        "banner",
        "galeri",
    ]

    LIST_KEYS = [
        "pengurus",
        "program",
        "berita",
        "agenda",
        "tautan_terkait",
        "banner",
        "galeri",
    ]

    def handle(self, *args, **options):
        file_path = (
            Path(__file__).resolve().parents[3]
            / "data"
            / "seed_data.json"
        )

        if not file_path.exists():
            raise CommandError(
                f"File data tidak ditemukan: {file_path}"
            )

        try:
            with file_path.open("r", encoding="utf-8") as file:
                data = json.load(file)
        except json.JSONDecodeError as error:
            raise CommandError(
                f"Format JSON tidak valid: {error}"
            )

        self.validate_data(data)

        try:
            with transaction.atomic():
                self.seed_profil(data["profil"])

                self.seed_image_items(
                    Pengurus,
                    data["pengurus"],
                    ["nama", "jabatan", "periode"],
                    "Pengurus",
                )

                self.seed_image_items(
                    Program,
                    data["program"],
                    ["nama"],
                    "Program",
                )

                self.seed_image_items(
                    Berita,
                    data["berita"],
                    ["judul"],
                    "Berita",
                )

                self.seed_image_items(
                    Agenda,
                    data["agenda"],
                    ["nama", "waktu_mulai"],
                    "Agenda",
                )

                self.seed_items(
                    TautanTerkait,
                    data["tautan_terkait"],
                    ["url"],
                    "Tautan Terkait",
                )

                self.seed_image_items(
                    Banner,
                    data["banner"],
                    ["judul"],
                    "Banner",
                )

                self.seed_image_items(
                    Galeri,
                    data["galeri"],
                    ["judul"],
                    "Galeri",
                )

        except Exception as error:
            raise CommandError(
                f"Gagal memasukkan data: {error}"
            ) from error

        self.stdout.write(
            self.style.SUCCESS(
                "Proses seed data berhasil diselesaikan."
            )
        )

    def validate_data(self, data):
        if not isinstance(data, dict):
            raise CommandError(
                "Isi file JSON harus berupa object."
            )

        for key in self.REQUIRED_KEYS:
            if key not in data:
                raise CommandError(
                    f"Bagian '{key}' belum tersedia di JSON."
                )

        if data["profil"] is not None and not isinstance(
            data["profil"], dict
        ):
            raise CommandError(
                "Bagian 'profil' harus berupa object atau null."
            )

        for key in self.LIST_KEYS:
            if not isinstance(data[key], list):
                raise CommandError(
                    f"Bagian '{key}' harus berupa list."
                )

            for index, item in enumerate(data[key]):
                if not isinstance(item, dict):
                    raise CommandError(
                        f"Data '{key}' nomor {index + 1} harus berupa object."
                    )

    def resolve_image(self, image_path):
        if not image_path:
            return None

        media_root = self.SEED_MEDIA_DIR.resolve()
        source_path = (media_root / image_path).resolve()

        if not source_path.is_relative_to(media_root):
            raise CommandError("Path foto tidak valid.")

        if not source_path.is_file():
            raise CommandError(
                f"File foto tidak ditemukan: {source_path}"
            )

        return source_path

    def prepare_image_defaults(self, model, item):
        defaults = item.copy()
        image_files = {}

        for field_name in self.IMAGE_FIELDS.get(model, []):
            image_path = defaults.pop(field_name, None)

            if image_path:
                source_path = self.resolve_image(image_path)
                image_files[field_name] = source_path

        return defaults, image_files

    def seed_profil(self, data):
        if data is None:
            self.stdout.write(
                "Profil: dilewati (belum ada data)."
            )
            return

        defaults, image_files = self.prepare_image_defaults(
            Profil,
            data,
        )

        instance, created = Profil.objects.update_or_create(
            pk=1,
            defaults=defaults,
        )

        for field_name, source_path in image_files.items():
            with source_path.open("rb") as image_file:
                getattr(instance, field_name).save(
                    source_path.name,
                    File(image_file),
                    save=True,
                )

        if created:
            self.stdout.write("Profil: berhasil dibuat.")
        else:
            self.stdout.write("Profil: berhasil diperbarui.")

    def seed_image_items(self, model, items, lookup_fields, label):
        created_count = 0
        updated_count = 0

        for item in items:
            defaults, image_files = self.prepare_image_defaults(
                model,
                item,
            )

            lookup = {
                field: item[field]
                for field in lookup_fields
            }

            instance, created = model.objects.update_or_create(
                **lookup,
                defaults=defaults,
            )

            for field_name, source_path in image_files.items():
                with source_path.open("rb") as image_file:
                    getattr(instance, field_name).save(
                        source_path.name,
                        File(image_file),
                        save=True,
                    )

            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            f"{label}: {created_count} data baru, "
            f"{updated_count} data diperbarui."
        )

    def seed_items(self, model, items, lookup_fields, label):
        created_count = 0
        updated_count = 0

        for item in items:
            lookup = {
                field: item[field]
                for field in lookup_fields
            }

            defaults = {
                key: value
                for key, value in item.items()
                if key not in lookup_fields
            }

            _, created = model.objects.update_or_create(
                **lookup,
                defaults=defaults,
            )

            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            f"{label}: {created_count} data baru, "
            f"{updated_count} data diperbarui."
        )
