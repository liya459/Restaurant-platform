import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant_platform.settings')
django.setup()
from django.contrib.auth import get_user_model
User = get_user_model()
username = 'admin'
email = 'admin@example.com'
password = 'adminpass'
if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username=username, email=email, password=password)
    print(f'Created superuser: {username}/{password}')
else:
    print('Superuser already exists')
