#!/usr/bin/env python
import os
import django
import requests

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant_platform.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()
owners = list(User.objects.filter(username__startswith='owner_'))

print('Testing token endpoint for all owner accounts:')
print('=' * 80)

failed = []
for u in owners:
    username = u.username
    try:
        response = requests.post(
            'http://127.0.0.1:8000/api/token/',
            json={'username': username, 'password': 'owner@123'},
            timeout=5
        )
        if response.status_code == 200:
            data = response.json()
            if 'access' in data and 'refresh' in data:
                print(f'✓ {username:25} | Status 200 | Tokens received')
            else:
                print(f'✗ {username:25} | Status 200 | Missing tokens in response: {list(data.keys())}')
                failed.append((username, 'No tokens', response.text))
        else:
            print(f'✗ {username:25} | Status {response.status_code} | {response.text[:100]}')
            failed.append((username, response.status_code, response.text))
    except Exception as e:
        print(f'✗ {username:25} | Error | {str(e)[:60]}')
        failed.append((username, 'Exception', str(e)))

print('=' * 80)
if failed:
    print(f'\n{len(failed)} FAILED - Details:')
    for username, issue, details in failed:
        print(f'\n{username}:')
        print(f'  Issue: {issue}')
        print(f'  Details: {details[:200]}')
else:
    print(f'\n✓ All {len(owners)} owners can log in successfully!')
