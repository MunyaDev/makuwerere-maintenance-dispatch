from django.core.management.base import BaseCommand
from api.models import User, MaintenanceRequest


class Command(BaseCommand):
    help = 'Seed database with demo users and requests'

    def handle(self, *args, **options):
        manager, _ = User.objects.get_or_create(username='manager1', defaults={'email': 'manager@demo.com', 'role': 'manager', 'first_name': 'Alice', 'last_name': 'Johnson'})
        manager.set_password('password123')
        manager.save()

        staff1, _ = User.objects.get_or_create(username='staff1', defaults={'email': 'staff1@demo.com', 'role': 'staff', 'first_name': 'Bob', 'last_name': 'Smith'})
        staff1.set_password('password123')
        staff1.save()

        staff2, _ = User.objects.get_or_create(username='staff2', defaults={'email': 'staff2@demo.com', 'role': 'staff', 'first_name': 'Carol', 'last_name': 'Davis'})
        staff2.set_password('password123')
        staff2.save()

        res1, _ = User.objects.get_or_create(username='resident1', defaults={'email': 'resident1@demo.com', 'role': 'resident', 'first_name': 'David', 'last_name': 'Lee'})
        res1.set_password('password123')
        res1.save()

        res2, _ = User.objects.get_or_create(username='resident2', defaults={'email': 'resident2@demo.com', 'role': 'resident', 'first_name': 'Emma', 'last_name': 'Wilson'})
        res2.set_password('password123')
        res2.save()

        if not MaintenanceRequest.objects.exists():
            MaintenanceRequest.objects.create(title='Leaking faucet in kitchen', description='The kitchen faucet drips constantly.', category='plumbing', status='pending', priority='medium', unit_number='101', created_by=res1)
            MaintenanceRequest.objects.create(title='Broken heater', description='Heater stopped working.', category='hvac', status='in_progress', priority='high', unit_number='101', created_by=res1, assigned_to=staff1)
            MaintenanceRequest.objects.create(title='Light fixture not working', description='Living room light is out.', category='electrical', status='pending', priority='low', unit_number='204', created_by=res2)
            MaintenanceRequest.objects.create(title='Door lock jammed', description='Front door lock is stuck.', category='structural', status='completed', priority='high', unit_number='204', created_by=res2, assigned_to=staff2)

        self.stdout.write(self.style.SUCCESS('Seed data created! All passwords: password123'))
        self.stdout.write('Users: manager1, staff1, staff2, resident1, resident2')
