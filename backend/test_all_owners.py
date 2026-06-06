#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant_platform.settings')
django.setup()

from django.contrib.auth import authenticate, get_user_model

User = get_user_model()
owners = User.objects.filter(username__startswith='owner_')

print('Testing owner accounts with password "owner@123":')
print('=' * 70)

for u in owners:
    auth_result = authenticate(username=u.username, password='owner@123')
    status = '✓ OK' if auth_result else '✗ FAIL'
    print(f'{status} | {u.username:25} | is_active={u.is_active}')

print('=' * 70)
print(f'Total: {len(list(owners))} owners')
