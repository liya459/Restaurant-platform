from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class IsRestaurantOwner(permissions.BasePermission):
    """Allow modifications only if request.user.id == restaurant.owner_id or is staff"""

    def has_object_permission(self, request, view, obj):
        # obj may be Restaurant or MenuItem
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_staff:
            return True
        # Restaurant
        if hasattr(obj, 'owner_id'):
            return obj.owner_id == user.id
        # MenuItem -> check its restaurant
        if hasattr(obj, 'restaurant'):
            return getattr(obj.restaurant, 'owner_id', None) == user.id
        return False


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_staff:
            return True
        # Fallback: try to match owner_id
        owner_id = getattr(obj, 'owner_id', None)
        if owner_id is not None:
            return owner_id == user.id
        return False


class IsAdmin(permissions.BasePermission):
    """Allow access only to admin/staff users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
