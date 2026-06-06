#!/usr/bin/env python
import os
import django
import requests

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant_platform.settings')
django.setup()

# Test 1: Verify user exists and password is correct
from django.contrib.auth import authenticate, get_user_model
User = get_user_model()

username = 'owner_alzahra'
password = 'owner@123'

print(f"Testing login for {username}...")
print("=" * 60)

# Check user exists
try:
    user = User.objects.get(username=username)
    print(f"✓ User found: {user.username} ({user.email})")
    print(f"  is_active: {user.is_active}")
    print(f"  is_staff: {user.is_staff}")
except User.DoesNotExist:
    print(f"✗ User not found in DB: {username}")
    exit(1)

# Test authenticate
auth_user = authenticate(username=username, password=password)
if auth_user:
    print(f"✓ Password authenticated successfully")
else:
    print(f"✗ Password authentication failed")
    exit(1)

# Test 2: Token endpoint
print("\nTesting token endpoint...")
print("=" * 60)
try:
    response = requests.post(
        'http://127.0.0.1:8000/api/token/',
        json={'username': username, 'password': password},
        timeout=5
    )
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
    
    if response.status_code == 200:
        data = response.json()
        if 'access' in data and 'refresh' in data:
            print(f"\n✓ Token obtained successfully!")
            print(f"  Access token: {data['access'][:50]}...")
            print(f"  Refresh token: {data['refresh'][:50]}...")
        else:
            print(f"\n✗ Response missing access/refresh tokens")
    else:
        print(f"\n✗ Token endpoint error: {response.status_code}")
        
except requests.exceptions.ConnectionError:
    print("✗ Cannot connect to backend at http://127.0.0.1:8000/api/token/")
    print("  Make sure Django dev server is running: python manage.py runserver")
except Exception as e:
    print(f"✗ Error: {e}")
