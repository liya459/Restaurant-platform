from django.core.management.base import BaseCommand
from core.models import Restaurant
from core.utils import haversine_distance


class Command(BaseCommand):
    help = 'List restaurants and distances from a provided lat/lon and show those within radius (km).'

    def add_arguments(self, parser):
        parser.add_argument('lat', type=float, help='Latitude')
        parser.add_argument('lon', type=float, help='Longitude')
        parser.add_argument('--radius', type=float, default=20.0, help='Radius in kilometers (default 20)')

    def handle(self, *args, **options):
        lat = options['lat']
        lon = options['lon']
        radius = options['radius']

        qs = Restaurant.objects.all()
        results = []
        for r in qs:
            d = haversine_distance(lat, lon, r.lat, r.lon)
            results.append((d, r))

        results.sort(key=lambda x: x[0])

        self.stdout.write(f'Restaurants sorted by distance from {lat},{lon} (km):')
        for d, r in results:
            mark = '<-- within radius' if d <= radius else ''
            self.stdout.write(f'{r.id:3d} | {r.name:<30} | {r.lat:.6f},{r.lon:.6f} | {d:6.3f} km {mark}')

        nearby = [r for d, r in results if d <= radius]
        if nearby:
            self.stdout.write('\nRestaurants within %.1f km:' % radius)
            for r in nearby:
                self.stdout.write(f' - {r.id}: {r.name} (@ {r.lat:.6f},{r.lon:.6f})')
        else:
            self.stdout.write(f'\nNo restaurants within {radius} km')
