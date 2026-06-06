from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Restaurant, MenuItem
from decimal import Decimal

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample restaurants with owners for testing'

    def handle(self, *args, **options):
        # Restaurants near Riyadh (User location: 24.7136, 46.6753)
        # Creating multiple groups with slight variations to show variety within 30 km radius
        
        riyadh_lat = 24.7136
        riyadh_lon = 46.6753
        
        # Group 1: Downtown Riyadh (around user location)
        group1_data = [
            {
                'name': 'Al-Zahra Restaurant',
                'username': 'owner_alzahra',
                'email': 'owner@alzahra.com',
                'password': 'owner@123',
                'gst_number': 'GST01AB1234C001',
                'lat': 24.7136,
                'lon': 46.6753,
            },
            {
                'name': 'Biryani Palace',
                'username': 'owner_biryani',
                'email': 'owner@biryanipalace.com',
                'password': 'owner@123',
                'gst_number': 'GST02AB1234C002',
                'lat': 24.7150,
                'lon': 46.6780,
            },
            {
                'name': 'Arabian Nights Kitchen',
                'username': 'owner_arabian',
                'email': 'owner@arabiannights.com',
                'password': 'owner@123',
                'gst_number': 'GST03AB1234C003',
                'lat': 24.7100,
                'lon': 46.6720,
            },
            {
                'name': 'Royal Feast',
                'username': 'owner_royalfeast',
                'email': 'owner@royalfeast.com',
                'password': 'owner@123',
                'gst_number': 'GST04AB1234C004',
                'lat': 24.7180,
                'lon': 46.6800,
            },
            {
                'name': 'Spice Garden',
                'username': 'owner_spicegarden',
                'email': 'owner@spicegarden.com',
                'password': 'owner@123',
                'gst_number': 'GST05AB1234C005',
                'lat': 24.7050,
                'lon': 46.6680,
            },
        ]

        # Group 2: Northern Riyadh (within 20-30 km)
        group2_data = [
            {
                'name': 'Kerela Cuisine House',
                'username': 'owner_kerela',
                'email': 'owner@kerelahouse.com',
                'password': 'owner@123',
                'gst_number': 'GST06AB1234C006',
                'lat': 24.8136,
                'lon': 46.6753,
            },
            {
                'name': 'Spicy Coast Restaurant',
                'username': 'owner_spicycoast',
                'email': 'owner@spicycoast.com',
                'password': 'owner@123',
                'gst_number': 'GST07AB1234C007',
                'lat': 24.8050,
                'lon': 46.7050,
            },
            {
                'name': 'Coconut Grove Eatery',
                'username': 'owner_coconutgrove',
                'email': 'owner@coconutgrove.com',
                'password': 'owner@123',
                'gst_number': 'GST08AB1234C008',
                'lat': 24.8200,
                'lon': 46.6500,
            },
            {
                'name': 'Seafood Delight',
                'username': 'owner_seafood',
                'email': 'owner@seafooddelight.com',
                'password': 'owner@123',
                'gst_number': 'GST09AB1234C009',
                'lat': 24.8100,
                'lon': 46.7100,
            },
            {
                'name': 'Malabar Kitchen',
                'username': 'owner_malabar',
                'email': 'owner@malabar.com',
                'password': 'owner@123',
                'gst_number': 'GST10AB1234C010',
                'lat': 24.8300,
                'lon': 46.6600,
            },
        ]

        created_count = 0
        skipped_count = 0

        # Create Group 1 restaurants
        for idx, data in enumerate(group1_data, 1):
            username = data['username']
            if User.objects.filter(username=username).exists():
                self.stdout.write(f'⚠️  User {username} already exists, skipping...')
                skipped_count += 1
                continue

            try:
                user = User.objects.create_user(
                    username=username,
                    email=data['email'],
                    password=data['password'],
                )
                restaurant = Restaurant.objects.create(
                    name=data['name'],
                    owner=user,
                       lat=data['lat'],
                       lon=data['lon'],
                    gst_number=data['gst_number'],
                    verified=True,  
                )
                self.stdout.write(
                    self.style.SUCCESS(
                        f'✅ Created: {data["name"]} (Restaurant ID: {restaurant.id}) | '
                        f'Owner: {username} / owner@123 | '
                           f'Location: {data["lat"]}, {data["lon"]}'
                    )
                )
                created_count += 1
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'❌ Error creating {data["name"]}: {e}'))
                skipped_count += 1

        # Create Group 2 restaurants
        for idx, data in enumerate(group2_data, 1):
            username = data['username']
            if User.objects.filter(username=username).exists():
                self.stdout.write(f'⚠️  User {username} already exists, skipping...')
                skipped_count += 1
                continue

            try:
                user = User.objects.create_user(
                    username=username,
                    email=data['email'],
                    password=data['password'],
                )
                restaurant = Restaurant.objects.create(
                    name=data['name'],
                    owner=user,
                       lat=data['lat'],
                       lon=data['lon'],
                    gst_number=data['gst_number'],
                    verified=True,  # Auto-verify for demo
                )
                self.stdout.write(
                    self.style.SUCCESS(
                        f'✅ Created: {data["name"]} (Restaurant ID: {restaurant.id}) | '
                        f'Owner: {username} / owner@123 | '
                           f'Location: {data["lat"]}, {data["lon"]}'
                    )
                )
                created_count += 1
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'❌ Error creating {data["name"]}: {e}'))
                skipped_count += 1

        # Summary
        self.stdout.write('\n' + '=' * 80)
        self.stdout.write(self.style.SUCCESS(f'✅ Created {created_count} restaurants successfully'))
        if skipped_count > 0:
            self.stdout.write(self.style.WARNING(f'⚠️  Skipped {skipped_count} (already exist or error)'))
        self.stdout.write('=' * 80)

        self.stdout.write('\n📋 RESTAURANT OWNER CREDENTIALS:\n')
        self.stdout.write('Group 1 (Downtown Riyadh) - Around Latitude: 24.7136, Longitude: 46.6753')
        self.stdout.write('-' * 80)
        for data in group1_data:
            self.stdout.write(
                f'  Restaurant: {data["name"]:<25} | Owner: {data["username"]:<20} | '
                f'Password: owner@123'
            )

        self.stdout.write('\nGroup 2 (Northern Riyadh) - Around Latitude: 24.8136, Longitude: 46.7000')
        self.stdout.write('-' * 80)
        for data in group2_data:
            self.stdout.write(
                f'  Restaurant: {data["name"]:<25} | Owner: {data["username"]:<20} | '
                f'Password: owner@123'
            )

        self.stdout.write('=' * 80)
        self.stdout.write('\n💡 To login as owner, use these credentials at /login or /owner-register')
        self.stdout.write('   Username: (any owner username from above)')
        self.stdout.write('   Password: owner@123')

        # --- Add Calicut (Kozhikode) group restaurants ---
        calicut_lat = 11.258978
        calicut_lon = 75.783276
        calicut_data = [
            {
                'name': 'Calicut Biryani House',
                'username': 'owner_calicut_biryani',
                'email': 'owner_calicut_biryani@example.com',
                'password': 'owner@123',
                'gst_number': 'GST11AB1234C011',
                'lat': calicut_lat,
                'lon': calicut_lon,
            },
            {
                'name': 'Kozhikode Spice Corner',
                'username': 'owner_kozhikode_spice',
                'email': 'owner_kozhikode_spice@example.com',
                'password': 'owner@123',
                'gst_number': 'GST12AB1234C012',
                'lat': calicut_lat + 0.01,
                'lon': calicut_lon + 0.01,
            },
            {
                'name': 'Malabar Sweets',
                'username': 'owner_malabar_sweets',
                'email': 'owner_malabar_sweets@example.com',
                'password': 'owner@123',
                'gst_number': 'GST13AB1234C013',
                'lat': calicut_lat - 0.008,
                'lon': calicut_lon - 0.006,
            },
            {
                'name': 'Coastal Catch',
                'username': 'owner_coastal_catch',
                'email': 'owner_coastal_catch@example.com',
                'password': 'owner@123',
                'gst_number': 'GST14AB1234C014',
                'lat': calicut_lat + 0.02,
                'lon': calicut_lon - 0.01,
            },
            {
                'name': 'Kozhi Corner',
                'username': 'owner_kozhi_corner',
                'email': 'owner_kozhi_corner@example.com',
                'password': 'owner@123',
                'gst_number': 'GST15AB1234C015',
                'lat': calicut_lat - 0.02,
                'lon': calicut_lon + 0.015,
            },
        ]

        created_calicut = 0
        for data in calicut_data:
            username = data['username']
            if User.objects.filter(username=username).exists():
                self.stdout.write(f'⚠️  User {username} already exists, skipping...')
                continue
            try:
                user = User.objects.create_user(
                    username=username,
                    email=data['email'],
                    password=data['password'],
                )
                restaurant = Restaurant.objects.create(
                    name=data['name'],
                    owner=user,
                    lat=data['lat'],
                    lon=data['lon'],
                    gst_number=data['gst_number'],
                    verified=True,
                )
                created_calicut += 1
                self.stdout.write(self.style.SUCCESS(f'✅ Created Calicut restaurant: {restaurant.name} at {data["lat"]}, {data["lon"]}'))
            except Exception as e:
                self.stdout.write(self.style.ERROR(f'❌ Error creating Calicut restaurant {data["name"]}: {e}'))

        if created_calicut:
            self.stdout.write(self.style.SUCCESS(f'✅ Created {created_calicut} Calicut restaurants'))

        # --- Add Wayanad / Mananthavady group restaurants ---
        wayanad_lat = 11.9311
        wayanad_lon = 76.2089
        wayanad_data = [
            {
                'name': 'Wayanad Spice Retreat',
                'username': 'owner_wayanad_spice',
                'email': 'owner_wayanad_spice@example.com',
                'password': 'owner@123',
                'gst_number': 'GST16AB1234C016',
                'lat': wayanad_lat,
                'lon': wayanad_lon,
            },
            {
                'name': 'Mananthavady Veg Delights',
                'username': 'owner_mananthavady_veg',
                'email': 'owner_mananthavady_veg@example.com',
                'password': 'owner@123',
                'gst_number': 'GST17AB1234C017',
                'lat': wayanad_lat + 0.005,
                'lon': wayanad_lon + 0.004,
            },
            {
                'name': 'Western Ghats Biryani',
                'username': 'owner_wg_biryani',
                'email': 'owner_wg_biryani@example.com',
                'password': 'owner@123',
                'gst_number': 'GST18AB1234C018',
                'lat': wayanad_lat - 0.006,
                'lon': wayanad_lon - 0.003,
            },
        ]

        created_wayanad = 0
        for data in wayanad_data:
            username = data['username']
            if User.objects.filter(username=username).exists():
                self.stdout.write(f'⚠️  User {username} already exists, skipping...')
                continue
            try:
                user = User.objects.create_user(
                    username=username,
                    email=data['email'],
                    password=data['password'],
                )
                restaurant = Restaurant.objects.create(
                    name=data['name'],
                    owner=user,
                    lat=data['lat'],
                    lon=data['lon'],
                    gst_number=data['gst_number'],
                    verified=True,
                )
                created_wayanad += 1
                self.stdout.write(self.style.SUCCESS(f'✅ Created Wayanad restaurant: {restaurant.name} at {data["lat"]}, {data["lon"]}'))

                # Create a few local sample menu items for this restaurant
                local_items = [
                    ('Malabar Biryani', Decimal('220.00')),
                    ('Puttu & Kadala Curry', Decimal('80.00')),
                    ('Appam with Stew', Decimal('95.00')),
                    ('Kerala Parotta (2 pcs)', Decimal('60.00')),
                    ('Wayanad Special Chicken Roast', Decimal('240.00')),
                ]
                for name, price in local_items:
                    MenuItem.objects.create(
                        restaurant=restaurant,
                        name=name,
                        price=price,
                        description=f'{name} - signature from {restaurant.name}',
                        image='',
                    )

            except Exception as e:
                self.stdout.write(self.style.ERROR(f'❌ Error creating Wayanad restaurant {data["name"]}: {e}'))

        if created_wayanad:
            self.stdout.write(self.style.SUCCESS(f'✅ Created {created_wayanad} Wayanad (Mananthavady) restaurants with sample menus'))

        # --- Create sample menu items for every restaurant if none exist ---
        sample_items = [
            ('Classic Chicken Biryani', Decimal('25.00')),
            ('Mutton Curry', Decimal('30.00')),
            ('Vegetable Samosa (3 pcs)', Decimal('5.00')),
            ('Paneer Masala', Decimal('18.00')),
            ('Lemon Rice', Decimal('10.00')),
        ]

        menus_created = 0
        for r in Restaurant.objects.all():
            if r.menu_items.exists():
                continue
            for name, price in sample_items:
                MenuItem.objects.create(
                    restaurant=r,
                    name=name,
                    price=price,
                    description=f'Sample menu item {name} at {r.name}',
                    image='',
                )
                menus_created += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Created {menus_created} sample menu items for restaurants'))
