# 00_DB_FRESH_START.md — Fresh Database Start & Seeding Guide

This guide explains how to perform a fresh start of the development database, apply migrations, seed sample data, and run management commands that bootstrap a working local environment.

> Use these steps for local development only. Do not run seeding commands on production databases.

---

## Overview of recommended flow

1. Remove or archive existing development database files (e.g., `backend/db.sqlite3`).
2. Create and activate a Python virtual environment.
3. Install backend dependencies.
4. Run Django migrations.
5. Create admin user (or use `create_dev_admin`).
6. Seed the database with sample restaurants, menu items, and offers.
7. Run `update_offer_dates` to ensure offers are currently active.
8. Start the backend server and run smoke tests if desired.

---

## Commands (PowerShell)

Open PowerShell and run the following commands from the repository root.

```powershell
# 1. Move into backend
cd backend

# 2. Create / activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# 3. Install requirements
pip install -r requirements.txt

# 4. Remove old sqlite DB (if using sqlite for dev)
# WARNING: This deletes data. Do not run on production.
Remove-Item .\db.sqlite3 -ErrorAction SilentlyContinue
Remove-Item .\db.sqlite3-shm -ErrorAction SilentlyContinue
Remove-Item .\db.sqlite3-wal -ErrorAction SilentlyContinue

# 5. Recreate database schema
python manage.py migrate

# 6. Create a dev admin (script creates a superuser quickly)
python manage.py create_dev_admin

# 7. Seed sample restaurants (optional but recommended for UI and testing)
python manage.py create_sample_restaurants

# 8. Seed sample menu items
python manage.py create_sample_menu_items

# 9. Create sample offers
python manage.py create_sample_offers

# 10. Refresh offers to be valid-from today until Dec 31
python manage.py update_offer_dates

# 11. Start the dev server
python manage.py runserver 0.0.0.0:8000
```

Notes:
- If you prefer a manual admin creation, use `python manage.py createsuperuser`.
- After seeding, verify that sample data exists via Django admin: `http://127.0.0.1:8000/admin/`.

---

## If you use PostgreSQL or another RDBMS

Adjust the `DATABASES` setting in `backend/restaurant_platform/settings.py` (or use `DATABASE_URL` env var) and create the DB before running migrations. Example:

```powershell
# Example: create DB (Postgres) on your local machine (psql must be available)
psql -U postgres -c "CREATE DATABASE liyabites_dev;"
# Set environment variable before running migrations
$env:DATABASE_URL = 'postgres://user:password@localhost:5432/liyabites_dev'
python manage.py migrate
```

---

## Re-seed only specific data

If you need to refresh only some parts of the data:

- Recreate sample restaurants:
  ```powershell
  python manage.py create_sample_restaurants
  ```

- Recreate menu items (for a specific restaurant):
  ```powershell
  python manage.py create_sample_menu_items --restaurant_id 2
  ```

- Recreate offers for a specific restaurant:
  ```powershell
  python manage.py create_sample_offers --restaurant_id 2
  ```

- Reset offer dates after seeding:
  ```powershell
  python manage.py update_offer_dates
  ```

---

## If something goes wrong

- Migration or model errors: check migration files under `backend/core/migrations/` and ensure they match the code.
- Database locked / sqlite errors: delete `db.sqlite3-wal` and `db.sqlite3-shm` then restart migrations.
- Permission errors on media directories: ensure `backend/media/` exists and is writable.

Example fix for media dir on Windows (PowerShell):

```powershell
# From backend folder
$mediaPath = Join-Path (Get-Location) 'media'
if (-not (Test-Path $mediaPath)) { New-Item -ItemType Directory -Path $mediaPath }
# Ensure write permission for current user (Windows typically permits this in user folder)
```

---

## Verify seeded data quickly

Open Django admin at `http://127.0.0.1:8000/admin/` and verify:
- Restaurants exist
- Menu items show under their restaurant
- Offers exist and have `valid_from`/`valid_to` values

Alternatively use the API endpoints to inspect seeded data:

```powershell
# Example: list restaurants near a coordinate
curl "http://127.0.0.1:8000/api/restaurants/?lat=21.5541&lon=39.1648"
```

---

## Automation suggestions (optional)

- Add a `scripts/bootstrap_dev.ps1` to wrap these steps for a one-line developer setup.
- Add a `Makefile` or `package.json` `scripts` entries for cross-platform convenience.

If you'd like, I can create `backend/bootstrap_dev.ps1` (PowerShell) that implements the steps above and is safe for local development. Let me know if you want that file created.
