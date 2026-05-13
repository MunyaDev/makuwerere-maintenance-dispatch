from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.decorators import method_decorator
from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User, MaintenanceRequest
from .serializers import MaintenanceRequestSerializer, UserSerializer, StaffSerializer
from .permissions import MaintenanceRequestPermission, IsManager


@api_view(['GET'])
@permission_classes([AllowAny])
def get_csrf_token(request):
    """Return CSRF token. Frontend calls this on load."""
    token = get_token(request)
    return Response({'csrfToken': token})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response({'error': 'Username and password are required.'}, status=400)

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response({'error': 'Invalid credentials.'}, status=401)

        if not user.is_active:
            return Response({'error': 'Account is disabled.'}, status=403)

        login(request, user)
        return Response({
            'user': UserSerializer(user).data,
            'message': 'Login successful.'
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request)
        return Response({'message': 'Logged out successfully.'})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class StaffListView(generics.ListAPIView):
    """Returns list of staff users for manager assignment dropdown."""
    permission_classes = [IsAuthenticated, IsManager]
    serializer_class = StaffSerializer

    def get_queryset(self):
        return User.objects.filter(role='staff').order_by('username')


class MaintenanceRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, MaintenanceRequestPermission]
    serializer_class = MaintenanceRequestSerializer

    def get_queryset(self):
        user = self.request.user

        if user.role == 'manager':
            return MaintenanceRequest.objects.select_related(
                'created_by', 'assigned_to'
            ).all()

        if user.role == 'staff':
            # ONLY requests assigned to this staff member
            return MaintenanceRequest.objects.select_related(
                'created_by', 'assigned_to'
            ).filter(assigned_to=user)

        if user.role == 'resident':
            # ONLY requests created by this resident
            return MaintenanceRequest.objects.select_related(
                'created_by', 'assigned_to'
            ).filter(created_by=user)

        return MaintenanceRequest.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != 'resident':
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only residents can create maintenance requests.")
        serializer.save(created_by=user, status='pending')

    def update(self, request, *args, **kwargs):
        user = request.user
        instance = self.get_object()

        if user.role == 'resident':
            return Response(
                {'error': 'Residents cannot modify requests.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if user.role == 'staff':
            # Staff can only update status of assigned requests
            if instance.assigned_to != user:
                return Response(
                    {'error': 'You can only update requests assigned to you.'},
                    status=status.HTTP_403_FORBIDDEN
                )

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        user = request.user
        if user.role != 'manager':
            return Response(
                {'error': 'Only managers can delete requests.'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['patch'], url_path='assign')
    def assign(self, request, pk=None):
        """Dedicated endpoint for manager to assign a request to staff."""
        user = request.user
        if user.role != 'manager':
            return Response({'error': 'Only managers can assign requests.'}, status=403)

        instance = self.get_object()
        if instance.status != 'pending':
            return Response({'error': 'Only pending requests can be assigned.'}, status=400)

        staff_id = request.data.get('assigned_to')
        if not staff_id:
            return Response({'error': 'assigned_to is required.'}, status=400)

        try:
            staff = User.objects.get(pk=staff_id, role='staff')
        except User.DoesNotExist:
            return Response({'error': 'Staff member not found.'}, status=404)

        instance.assigned_to = staff
        instance.status = 'in_progress'
        instance.save()

        return Response(MaintenanceRequestSerializer(instance, context={'request': request}).data)
