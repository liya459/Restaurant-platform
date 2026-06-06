#!/usr/bin/env python
"""
Quick script to check restaurants in the database and their distance from user location.
Run: python manage.py shell < check_restaurants.py
Or: python check_restaurants.py (after setting up Django)
"""
import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'restaurant_platform.settings')
django.setup()

from core.models import Restaurant
from core.utils import haversine_distance

user_lat = 24.7136
user_lon = 46.6753
radius_km = 30

print(f"Checking restaurants within {radius_km} km of user location ({user_lat}, {user_lon})")
print("=" * 80)

restaurants = Restaurant.objects.all()

if not restaurants.exists():
    print("❌ No restaurants found in the database!")
    print("You need to create sample restaurants first.")
    print("Run: python manage.py create_sample_restaurants")
else:
    print(f"Total restaurants in DB: {restaurants.count()}\n")
    
    found_nearby = []
    for r in restaurants:
        if r.lat is None or r.lon is None:
            print(f"⚠️  Restaurant '{r.name}' (ID: {r.id}) has missing coordinates (lat={r.lat}, lon={r.lon})")
        else:
            distance = haversine_distance(user_lat, user_lon, r.lat, r.lon)
            status = "✓" if distance <= radius_km else "✗"
            print(f"{status} {r.name:30} | Coords: ({r.lat}, {r.lon}) | Distance: {distance:.2f} km")
            
            if distance <= radius_km:
                found_nearby.append((r.name, distance))
    
    print("\n" + "=" * 80)
    if found_nearby:
        print(f"✓ Found {len(found_nearby)} restaurants within {radius_km} km:")
        for name, dist in sorted(found_nearby, key=lambda x: x[1]):
            print(f"  - {name}: {dist:.2f} km")
    else:
        print(f"❌ No restaurants found within {radius_km} km")
        print("\nSuggestions:")
        print("1. Check if restaurants exist in DB: python manage.py shell")
        print("   >>> from core.models import Restaurant")
        print("   >>> Restaurant.objects.all().count()")
        print("2. Create sample restaurants: python manage.py create_sample_restaurants")
        print("3. Verify restaurant coordinates (lat/lon) are set correctly")
