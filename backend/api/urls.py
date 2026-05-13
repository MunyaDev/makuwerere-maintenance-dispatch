from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'requests', views.MaintenanceRequestViewSet, basename='requests')

urlpatterns = [
    path('csrf/', views.get_csrf_token),
    path('auth/login/', views.LoginView.as_view()),
    path('auth/logout/', views.LogoutView.as_view()),
    path('auth/me/', views.MeView.as_view()),
    path('staff/', views.StaffListView.as_view()),
    path('', include(router.urls)),
]
