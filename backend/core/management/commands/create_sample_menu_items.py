from django.core.management.base import BaseCommand
from core import models


class Command(BaseCommand):
    help = 'Create sample menu items for all restaurants'

    def handle(self, *args, **options):
        # Sample menu items data for all restaurants
        menu_data = [
            {
                'name': 'Signature Dish',
                'description': 'Our signature specialty - a must-try dish',
                'price': 250.00,
            },
            {
                'name': 'Grilled Special',
                'description': 'Perfectly grilled with our house spices',
                'price': 320.00,
            },
            {
                'name': 'Biryani Delight',
                'description': 'Fragrant rice cooked with tender meat and spices',
                'price': 380.00,
            },
            {
                'name': 'Spiced Curry',
                'description': 'Rich and aromatic curry with premium ingredients',
                'price': 280.00,
            },
            {
                'name': 'Chef\'s Special',
                'description': 'Chef\'s exclusive recipe - limited availability',
                'price': 450.00,
            },
        ]

        # Get all restaurants
        restaurants = models.Restaurant.objects.all()

        if not restaurants.exists():
            self.stdout.write(self.style.ERROR('No restaurants found in database'))
            return

        created_count = 0

        for restaurant in restaurants:
            for item_data in menu_data:
                # Create menu item
                menu_item, created = models.MenuItem.objects.get_or_create(
                    restaurant=restaurant,
                    name=item_data['name'],
                    defaults={
                        'description': item_data['description'],
                        'price': item_data['price'],
                        'image': '',  
                    }
                )

                if created:
                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(
                            f'✅ Created menu item: {item_data["name"]} for {restaurant.name} (ID: {restaurant.id})'
                        )
                    )
                else:
                    self.stdout.write(
                        self.style.WARNING(
                            f'⚠️ Menu item already exists: {item_data["name"]} for {restaurant.name}'
                        )
                    )

        # Print summary
        self.stdout.write('\n' + '='*70)
        self.stdout.write(self.style.SUCCESS(f'✅ Created {created_count} menu items successfully!'))
        self.stdout.write('='*70)
        self.stdout.write('\n📋 MENU ITEMS CREATED:')
        self.stdout.write('─' * 70)

        for restaurant in restaurants:
            items = models.MenuItem.objects.filter(restaurant=restaurant)
            self.stdout.write(f'\n🏪 {restaurant.name} (ID: {restaurant.id}):')
            for item in items:
                self.stdout.write(
                    f'   • {item.name} - ₹{item.price} ({item.description})'
                )

        self.stdout.write('\n' + '='*70)
        self.stdout.write('✨ All restaurants now have sample menu items!')
        self.stdout.write('✨ Images are blank - owners can upload them in the dashboard')
        self.stdout.write('='*70 + '\n')
