#!/usr/bin/env python
"""
Setup script to initialize database and create admin user
Run this once to set up your development environment
"""
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant_platform.settings')
sys.path.insert(0, os.path.dirname(__file__))

django.setup()

from django.core.management import call_command
from core.models import CustomUser

print("=" * 60)
print("LIYA BITES - SETUP SCRIPT")
print("=" * 60)

# Step 1: Run migrations
print("\n[1/3] Running migrations...")
try:
    call_command('migrate', verbosity=1)
    print("✅ Migrations completed")
except Exception as e:
    print(f"❌ Migration error: {e}")
    sys.exit(1)

# Step 2: Create admin user
print("\n[2/3] Creating admin user...")
username = 'admin'
email = 'admin@example.com'
password = 'admin123'

try:
    admin_user = CustomUser.objects.filter(username=username).first()
    if admin_user:
        print(f"⚠️  Admin user '{username}' already exists")
    else:
        admin_user = CustomUser.objects.create_superuser(
            username=username,
            email=email,
            password=password
        )
        print(f"✅ Created admin user: {username}")
except Exception as e:
    print(f"❌ Admin creation error: {e}")
    sys.exit(1)

# Step 3: Summary
print("\n[3/3] Setup complete!")
print("=" * 60)
print("\n📋 Login Credentials:")
print(f"  Username: {username}")
print(f"  Password: {password}")
print(f"  Email: {email}")
print("\n🔗 API Endpoints:")
print(f"  Login: POST http://localhost:8000/api/token/")
print(f"  Admin: http://localhost:5173/admin")
print("\n✅ Ready to go! Start servers:")
print("  Backend: python manage.py runserver")
print("  Frontend: npm run dev")
print("=" * 60)
