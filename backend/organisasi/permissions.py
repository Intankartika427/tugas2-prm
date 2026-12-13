
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):
    """
    Semua pengunjung boleh membaca data.
    Hanya admin yang boleh menambah, mengubah, atau menghapus data.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class IsAdminOrCreateOnly(BasePermission):
    """
    Semua pengunjung boleh mengirim pesan.
    Hanya admin yang boleh membaca dan mengelola pesan masuk.
    """

    def has_permission(self, request, view):
        if getattr(view, "action", None) == "create":
            return True

        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
