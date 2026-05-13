from rest_framework import serializers
from .models import User, MaintenanceRequest


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role']
        read_only_fields = ['id']


class StaffSerializer(serializers.ModelSerializer):
    """Minimal serializer for staff assignment dropdown."""
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class MaintenanceRequestSerializer(serializers.ModelSerializer):
    created_by_detail = UserSerializer(source='created_by', read_only=True)
    assigned_to_detail = StaffSerializer(source='assigned_to', read_only=True)
    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role='staff'),
        allow_null=True,
        required=False
    )

    class Meta:
        model = MaintenanceRequest
        fields = [
            'id', 'title', 'description', 'category', 'status', 'priority',
            'unit_number', 'created_by', 'created_by_detail',
            'assigned_to', 'assigned_to_detail',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def validate(self, data):
        request = self.context.get('request')
        user = request.user if request else None

        if user and user.role == 'staff':
            # Staff can only update status
            allowed_fields = {'status'}
            provided_fields = set(data.keys())
            disallowed = provided_fields - allowed_fields
            if disallowed:
                raise serializers.ValidationError(
                    f"Maintenance staff can only update status. Cannot modify: {', '.join(disallowed)}"
                )
            # Staff can only set in_progress or completed
            if 'status' in data and data['status'] not in ['in_progress', 'completed']:
                raise serializers.ValidationError(
                    "Staff can only set status to 'in_progress' or 'completed'."
                )

        if user and user.role == 'manager':
            # Manager can assign, but only to staff users
            if 'assigned_to' in data and data.get('assigned_to'):
                if data['assigned_to'].role != 'staff':
                    raise serializers.ValidationError("Can only assign to Maintenance Staff users.")
            # Manager can only assign pending requests
            if self.instance and 'assigned_to' in data:
                if self.instance.status != 'pending':
                    raise serializers.ValidationError("Can only assign requests that are still Pending.")

        return data
