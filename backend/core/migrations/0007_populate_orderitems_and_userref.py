from django.db import migrations
from decimal import Decimal


def forwards_func(apps, schema_editor):
    Order = apps.get_model('core', 'Order')
    MenuItem = apps.get_model('core', 'MenuItem')
    OrderItem = apps.get_model('core', 'OrderItem')
    CustomUser = apps.get_model('core', 'CustomUser')

    for order in Order.objects.all():
        # Populate user_ref from legacy user_id if possible
        try:
            if getattr(order, 'user_id', None):
                user = CustomUser.objects.filter(pk=order.user_id).first()
                if user:
                    order.user_ref = user
                    order.save()
        except Exception:
            # Skip problematic rows
            continue

        # Populate OrderItem rows from legacy JSON items if any
        try:
            items = order.items or []
            for it in items:
                menu_item_id = it.get('menu_item_id')
                qty = it.get('qty')
                price = it.get('price')
                if menu_item_id is None:
                    continue
                menu = MenuItem.objects.filter(pk=menu_item_id).first()
                if not menu:
                    continue
                # Use Decimal for price
                price_dec = Decimal(str(price)) if price is not None else Decimal(str(menu.price))
                OrderItem.objects.update_or_create(
                    order=order,
                    menu_item=menu,
                    defaults={
                        'quantity': int(qty) if qty is not None else 1,
                        'price_at_time': price_dec,
                    }
                )
        except Exception:
            continue


def reverse_func(apps, schema_editor):
    # No-op reverse; keep data
    return


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0006_add_orderitem_userref'),
    ]

    operations = [
        migrations.RunPython(forwards_func, reverse_func),
    ]
