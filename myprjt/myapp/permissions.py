# myapp/permissions.py
from rest_framework import permissions

class IsAdminUser(permissions.BasePermission):
    """
    Allows access only to users with the 'admin' role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'

class IsHRUser(permissions.BasePermission):
    """
    Allows access only to users with the 'hr' role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'hr'

class IsManagementUser(permissions.BasePermission):
    """
    Allows access only to users with the 'management' role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'management'

class IsTeamLeadUser(permissions.BasePermission):
    """
    Allows access only to users with the 'teamlead' role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'teamlead'

class IsStaffUser(permissions.BasePermission):
    """
    Allows access only to users with the 'staff' role.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'staff'

class IsAdminOrHR(permissions.BasePermission):
    """
    Allows access only to users with 'admin' or 'hr' roles.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role in ['admin', 'hr']

class IsAssignedStaffOnly(permissions.BasePermission):
    """
    Custom permission to only allow the assigned staff of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any authenticated request
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions are only allowed to the staff member who is assigned to the task.
        return obj.assigned_to == request.user

class IsTeamLeadOrAdmin(permissions.BasePermission):
    """
    Custom permission to allow Team Leads to manage tasks they create/assign,
    and Admins to manage all tasks.
    """
    def has_permission(self, request, view):
        # Allow if admin or teamlead
        return request.user and request.user.is_authenticated and \
               (request.user.role == 'admin' or request.user.role == 'teamlead')

    def has_object_permission(self, request, view, obj):
        # Allow read permissions (GET, HEAD, OPTIONS) for anyone with permission
        if request.method in permissions.SAFE_METHODS:
            return True

        # Write permissions (PUT, PATCH, DELETE) are only allowed to:
        # 1. The admin user (can do anything)
        # 2. The teamlead user who assigned the task
        return request.user.role == 'admin' or obj.assigned_by == request.user