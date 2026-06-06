from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import Offer
import datetime


class Command(BaseCommand):
    help = 'Update offer dates to be active from now until Dec 31 of the current year'

    def add_arguments(self, parser):
        parser.add_argument('--restaurant_id', type=int, help='If provided, only update offers for this restaurant')

    def handle(self, *args, **options):
        now = timezone.now()
        end_of_year = timezone.datetime(now.year, 12, 31, 23, 59, 59, tzinfo=timezone.get_current_timezone())
        rest_id = options.get('restaurant_id')

        qs = Offer.objects.all()
        if rest_id:
            qs = qs.filter(restaurant_id=rest_id)

        updated_count = 0
        for offer in qs:
            offer.valid_from = now
            offer.valid_to = end_of_year
            offer.save()
            updated_count += 1

        self.stdout.write(self.style.SUCCESS(f'✅ Updated {updated_count} offers to be active from now until {end_of_year.date()}'))
