RUN_BOOTSTRAP.md
=================

Purpose
-------
Short, copy-pasteable instructions to run the PowerShell bootstrap script that performs a local "fresh start" (create venv, install deps, remove local sqlite, migrate, create admin and seed data).

Location
--------
The main bootstrap script is: `backend\bootstrap_dev.ps1`

Prerequisites
-------------
- Windows PowerShell (this document uses PowerShell commands).
- Python 3 on PATH (or provide full python path).
- Git (optional) and a cloned repository.
- Run commands from the project root or `backend` folder.

Quick run (recommended)
-----------------------
Open PowerShell, change to the `backend` folder and run the script with execution policy for the session:

```powershell
cd 'C:\Users\musab\Downloads\Liya_Bites_1\backend'
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process -Force
.\bootstrap_dev.ps1
```

If you already have an active virtual environment and do not want the script to pip-install dependencies, run:

```powershell
.\bootstrap_dev.ps1 -SkipInstall
```

Run from any folder (one-liner)
-------------------------------
You can run the script without changing directories by giving the full path to the file:

```powershell
powershell -ExecutionPolicy Bypass -File 'C:\Users\musab\Downloads\Liya_Bites_1\backend\bootstrap_dev.ps1'
```

What the script does
--------------------
- Creates a `venv` folder in `backend` (if missing) and activates it.
- Installs packages from `requirements.txt` (unless `-SkipInstall` is used).
- Removes `db.sqlite3` and related WAL/SHM files if present.
- Runs `python manage.py migrate`.
- Runs management commands (if present) to create dev admin and seed sample data:
  - `create_dev_admin`
  - `create_sample_restaurants`
  - `create_sample_menu_items`
  - `create_sample_offers`
  - `update_offer_dates` (adjusts offer dates to be visible)
- Leaves you ready to run the dev server: `python manage.py runserver`.

Post-run verification
---------------------
Check the SQLite file exists:

```powershell
Test-Path .\db.sqlite3
```

Start the dev server and visit admin:

```powershell
python manage.py runserver
# open in browser: http://127.0.0.1:8000/admin/
```

Check seeded restaurants via the API (replace path if different):

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/restaurants/' -UseBasicParsing
```

Confirm a superuser exists (True expected):

```powershell
python manage.py shell -c "from django.contrib.auth import get_user_model; print(get_user_model().objects.filter(is_superuser=True).exists())"
```

If you want to inspect management commands available, look in `backend\core\management\commands` or open the short reference at `backend\core\management\commands\README.md`.

Troubleshooting
---------------
- "Running scripts is disabled on this system": run the `Set-ExecutionPolicy` line above (it only changes the current process scope).
- `python` not found: ensure Python 3 is installed and on PATH or use full path to python executable.
- `pip install` errors: activate the venv and run `python -m pip install -r requirements.txt` manually.
  ```powershell
  .\venv\Scripts\Activate.ps1
  python -m pip install -r requirements.txt
  ```
- Missing management commands: if the script warns a command is missing, verify the file exists in `backend\core\management\commands\` and open that file to see required arguments.
- Want a fully fresh environment: remove the `venv` folder and `db.sqlite3`, then re-run the script.

Re-running the script
---------------------
- Rerun to re-seed (note: seeding commands are intended for dev only and may create duplicates). If you need a clean state, delete `db.sqlite3` and optionally `venv` first.

Cross-platform (Linux / macOS)
------------------------------
This file documents the PowerShell script. If you use WSL or macOS, ask to add `bootstrap_dev.sh` — I can create a bash script that mirrors the same steps.

Safety note
-----------
Do NOT run seeding commands against production databases. These commands are intended for local development only.

References
----------
- Full fresh-start guide: `docs/00_DB_FRESH_START.md`
- Management commands short reference: `backend/core/management/commands/README.md`

If you'd like, I can also:
- Create a cross-platform `bootstrap_dev.sh` and place it at `backend/bootstrap_dev.sh`.
- Add a CI workflow to run smoke tests automatically.
