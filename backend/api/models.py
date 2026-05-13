from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('manager', 'Property Manager'),
        ('staff', 'Maintenance Staff'),
        ('resident', 'Resident'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='resident')

    def is_manager(self):
        return self.role == 'manager'

    def is_staff_member(self):
        return self.role == 'staff'

    def is_resident(self):
        return self.role == 'resident'

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class MaintenanceRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    CATEGORY_CHOICES = [
        ('plumbing', 'Plumbing'),
        ('electrical', 'Electrical'),
        ('hvac', 'HVAC'),
        ('structural', 'Structural'),
        ('appliance', 'Appliance'),
        ('other', 'Other'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='other')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    priority = models.CharField(max_length=10, choices=[('low','Low'),('medium','Medium'),('high','High')], default='medium')

    created_by = models.ForeignKey(
        User, on_delete=models.CASCADE,
        related_name='created_requests',
        limit_choices_to={'role': 'resident'}
    )
    assigned_to = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='assigned_requests',
        limit_choices_to={'role': 'staff'}
    )

    unit_number = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} - {self.status}"
