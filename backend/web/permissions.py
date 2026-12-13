from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Hanya pengguna yang sudah login dan berstatus staf."""

    message = "Hanya staf yang boleh mengakses."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff)