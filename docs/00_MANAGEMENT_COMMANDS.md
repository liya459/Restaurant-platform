# 00_MANAGEMENT_COMMANDS.md — Management Commands Guide

This document lists the Django management commands available in the repository (found under `backend/core/management/commands`) and explains how to run each one. It also points out a few helper scripts in `backend/` that are convenient for dev operations.

All commands below are Django `manage.py` commands. Run them from the `backend` directory so `manage.py` and Django settings are in scope.

```powershell
cd backend
.\venv\Scripts\Activate.ps1     # activate virtualenv if you use one
python manage.py <command_name>
```

---

## Commands found in `backend/core/management/commands`

Files discovered in the codebase (as of this snapshot):

- `check_nearby_restaurants.py`
- `create_dev_admin.py`
- `create_sample_menu_items.py`
- `create_sample_offers.py`
- `create_sample_restaurants.py`
- `update_offer_dates.py`

Each of these is a Django management command; the invocation is `python manage.py <filename_without_py>`.

### `check_nearby_restaurants`
Purpose: Tool to verify the nearby-restaurant discovery logic (distance calculations, Haversine results, availability of restaurants within certain radius).

Usage example:
```powershell
python manage.py check_nearby_restaurants --lat 21.5541 --lon 39.1648 --radius_km 10
```
Notes:
- This command may accept `--lat`, `--lon`, and `--radius_km` flags (check the command docstring or open the file for exact args).
- Useful for validating location search behavior locally.

---

### `create_dev_admin`
Purpose: Quickly create an admin/superuser for local development.

Usage:
```powershell
python manage.py create_dev_admin
```
Notes:
- Prompts or uses defaults to create a superuser account. Check the implementation for default credentials or environment variable overrides.
- Typically creates `username=admin` with a default password unless configured otherwise.

---

### `create_sample_menu_items`
Purpose: Populate the database with sample menu items for testing and UI development.

Usage:
```powershell
python manage.py create_sample_menu_items [--restaurant_id 1]
```
Notes:
- Without `--restaurant_id` it may create items for sample restaurants created by `create_sample_restaurants`.
- Use this after you've created or migrated the DB.

---

### `create_sample_offers`
Purpose: Create sample `Offer` entries (promotions) so UI and recommendation pages have content.

Usage:
```powershell
python manage.py create_sample_offers [--restaurant_id 1]
```
Notes:
- Offers are typically created with `valid_from` and `valid_to` ranges. The script tries to create offers that are active through December 31 by default.

---

### `create_sample_restaurants`
Purpose: Seed database with sample restaurants (names, coordinates, sample owners) to exercise the discovery and menu flows.

Usage:
```powershell
python manage.py create_sample_restaurants
```
Notes:
- Run this on a fresh DB to create sample restaurants used by frontend dev/test scripts.

---

### `update_offer_dates`
Purpose: Batch-update existing `Offer` objects to reset `valid_from` to today and `valid_to` to year-end. Useful if sample offers have expired.

Usage:
```powershell
python manage.py update_offer_dates
# or target a single restaurant
python manage.py update_offer_dates --restaurant_id 4
```
Notes:
- This command is helpful after restoring older database snapshots where offers are expired.

---

## Helper scripts in `backend/` (not Django management commands)

- `backend/check_restaurants.py` — standalone script; likely used to run quick checks against the DB or the API. Run with `python backend/check_restaurants.py` from repository root (or `cd backend && python check_restaurants.py`).

---

## Best Practices & Tips

- Always run `python manage.py migrate` after cloning the repo or switching branches that touch migrations.

- Run seeding commands on a development database, never on production.

- When using `create_dev_admin`, check the output for username/password — update if needed.

- After creating sample restaurants and sample offers, run `python manage.py update_offer_dates` so offers are active.

- If you use Docker or a production-like environment, ensure `DJANGO_SETTINGS_MODULE` and environment variables are configured accordingly before running commands.

---

## How to inspect a command's code

Open `backend/core/management/commands/<command>.py` to view its implementation. Each command typically includes:

- `help` string describing usage
- `add_arguments` method if it accepts CLI flags
- `handle(self, *args, **options)` implementing action

Example (PowerShell):
```powershell
code backend\core\management\commands\update_offer_dates.py
# or open in any editor to view command help and arguments
```

---

## Adding your own management command

1. Create a Python file in `backend/core/management/commands/` named `your_command.py`.
2. Implement a `Command` class that inherits from `BaseCommand`.
3. Optionally implement `add_arguments()` for CLI flags.
4. Implement `handle()` with your logic.
5. Run it with `python manage.py your_command`.

Skeleton:
```python
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = 'Describe what this command does'

    def add_arguments(self, parser):
        parser.add_argument('--example', help='example argument')

    def handle(self, *args, **options):
        self.stdout.write('Running custom command...')
```

---

If you want, I can also:
- Add a short README snippet in `backend/core/management/commands/README.md` with the list of commands and usage examples.
- Create a one-line script `./manage_cmd.sh` or PowerShell wrapper to invoke commonly-used commands quickly.

