# Management Commands (short reference)

This folder contains Django management commands used for development and seeding data.
This README provides a quick summary — see `docs/00_MANAGEMENT_COMMANDS.md` for full details.

Available commands (files present in this repo):

- `create_dev_admin` — create a default development superuser/account used for quick access to the admin dashboard.
- `create_sample_restaurants` — seed the database with sample restaurants used in development.
- `create_sample_menu_items` — create sample menu items for seeded restaurants.
- `create_sample_offers` — create sample offers linked to seeded restaurants/menu items.
- `update_offer_dates` — adjust offer start/end dates so offers are visible in the app (useful after seeding).
- `check_nearby_restaurants` — utility to check or backfill nearby-restaurant data (used by background tasks or maintenance).

Quick usage examples (run from backend folder):

```powershell
# run a specific command
python manage.py create_dev_admin

# run all seed commands
python manage.py create_sample_restaurants
python manage.py create_sample_menu_items
python manage.py create_sample_offers
python manage.py update_offer_dates
```

Notes:
- These commands are intended for local development only — do NOT run seeding commands against production databases.
- For full command descriptions and options, open the command file or refer to `docs/00_MANAGEMENT_COMMANDS.md`.
