
import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from organisasi.models import (
    Profil,
    Pengurus,
    Program,
    Berita,
    Agenda,
    TautanTerkait,
)


class Command(BaseCommand):
    help = "Memasukkan data PRM Palur Utara dari file JSON"

    REQUIRED_KEYS = [
        "profil",
        "pengurus",
        "program",
        "berita",
        "agenda",
        "tautan_terkait",
    ]

    LIST_KEYS = [
        "pengurus",
        "program",
        "berita",
        "agenda",
        "tautan_terkait",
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

                self.seed_items(
                    Pengurus,
                    data["pengurus"],
                    ["nama", "jabatan", "periode"],
                    "Pengurus",
                )

                self.seed_items(
                    Program,
                    data["program"],
                    ["slug"],
                    "Program",
                )

                self.seed_items(
                    Berita,
                    data["berita"],
                    ["slug"],
                    "Berita",
                )

                self.seed_items(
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

    def seed_profil(self, data):
        if data is None:
            self.stdout.write("Profil: dilewati (belum ada data).")
            return

        Profil.objects.update_or_create(
            pk=1,
            defaults=data,
        )

        self.stdout.write("Profil: berhasil disimpan.")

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
