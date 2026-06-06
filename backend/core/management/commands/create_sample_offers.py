from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from core.models import Restaurant, Offer


class Command(BaseCommand):
    help = 'Create sample offers for all restaurants'

    def handle(self, *args, **options):
        restaurants = Restaurant.objects.all()

        # Sample offers for each restaurant
        offers_data = [
            {
                'title': '🎉 Grand Opening Special',
                'description': '50% off on all items for your first order!',
                'days': 7,
            },
            {
                'title': '🍔 Burger Monday',
                'description': 'Buy 1 Get 1 Free on all burgers every Monday',
                'days': 30,
            },
            {
                'title': '🥗 Healthy Week',
                'description': 'Flat ₹200 off on orders above ₹500',
                'days': 7,
            },
            {
                'title': '💰 Weekend Special',
                'description': '30% off on all orders on weekends (Fri-Sun)',
                'days': 30,
            },
            {
                'title': '🎁 Loyalty Bonus',
                'description': 'Get ₹100 off on every 5th order',
                'days': 90,
            },
        ]

        created_count = 0

        for restaurant in restaurants:
            # Check existing offers
            existing_count = Offer.objects.filter(restaurant=restaurant).count()

            if existing_count < len(offers_data):
                # Add missing offers
                for idx, offer_data in enumerate(offers_data[existing_count:]):
                    valid_from = timezone.now()
                    # set valid_to to Dec 31 of current year
                    end_of_year = timezone.datetime(
                        valid_from.year, 12, 31, 23, 59, 59, tzinfo=timezone.get_current_timezone()
                    )

                    Offer.objects.create(
                        restaurant=restaurant,
                        title=offer_data['title'],
                        description=offer_data['description'],
                        valid_from=valid_from,
                        valid_to=end_of_year,
                    )

                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(
                            f'✓ Created offer "{offer_data["title"]}" for {restaurant.name}'
                        )
                    )
            else:
                self.stdout.write(f'ℹ️  {restaurant.name} already has {existing_count} offers')

        self.stdout.write(self.style.SUCCESS(f'\n✅ Total offers created: {created_count}'))
        self.stdout.write(self.style.SUCCESS(f'📊 Total restaurants with offers: {restaurants.count()}'))
