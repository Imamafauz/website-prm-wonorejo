from rest_framework.permissions import BasePermission


class IsStaffMember(BasePermission):
    """Hanya akun yang sudah terautentikasi dan ditandai sebagai staf."""

    message = "Endpoint ini hanya dapat digunakan oleh staf pengurus."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff)
