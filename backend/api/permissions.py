from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsManager(BasePermission):
    """Allow access only to Property Managers."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'manager')


class IsStaff(BasePermission):
    """Allow access only to Maintenance Staff."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'staff')


class IsResident(BasePermission):
    """Allow access only to Residents."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'resident')


class MaintenanceRequestPermission(BasePermission):
    """
    Row-level permissions for MaintenanceRequest:
    - Manager: full access to all requests
    - Staff: read/update only their assigned requests
    - Resident: create new requests; read/no-edit their own requests
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        # Residents can create (POST) and list (GET)
        # Staff and Managers can list and retrieve
        return True

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.role == 'manager':
            return True  # Full access

        if user.role == 'staff':
            # Staff can only see and modify requests assigned to them
            if obj.assigned_to != user:
                return False
            # Staff cannot reassign (handled in serializer validation)
            return True

        if user.role == 'resident':
            # Residents can only see their own requests, never modify
            if obj.created_by != user:
                return False
            if request.method not in SAFE_METHODS:
                return False  # Hard block on writes
            return True

        return False
