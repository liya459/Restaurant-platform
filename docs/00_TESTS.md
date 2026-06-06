# 00_TESTS.md — Test Suite Guide

This document describes the test files present in the repository, how they are organized, and step-by-step instructions for running tests locally. It covers Django unit/integration tests, lightweight Python smoke scripts, and ad-hoc verification scripts.

Notes:
- Use PowerShell on Windows (the project developer environment uses PowerShell v5.1).
- Run tests from the repository root `c:\Users\musab\Downloads\Liya_Bites_1` unless otherwise noted.
- Some test scripts expect the Django development server to be running (http://127.0.0.1:8000).

---

## Where tests live

- Root-level smoke test:
  - `test_smoke.py` — comprehensive smoke script that exercises owner registration, menu CRUD, offers, orders, and chat endpoints (HTTP requests). This is a standalone Python script (uses `requests`).

- Backend test scripts (lightweight verification scripts):
  - `backend/test_all_owners.py` — authenticates all `owner_` accounts using Django's ORM and prints results.
  - `backend/test_all_tokens.py` — hits the token endpoint for all `owner_` accounts and reports which accounts can obtain tokens.
  - `backend/test_token.py` — verifies a specific test user (`owner_alzahra`) exists and can obtain tokens.

- Django app tests (if present):
  - Any Django app tests (not enumerated here) would usually live under `backend/core/tests.py` or `backend/core/tests/`.
  - Run them with Django's test runner (instructions below).

---

## Requirements & Setup

1. Python 3.8+ installed
2. A Python virtual environment recommended
3. Install backend dependencies:

```powershell
cd backend
python -m venv venv
# Activate venv on PowerShell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

4. Frontend not required to run these tests, but API tests expect the backend server to be running on `http://localhost:8000`.

---

## Quick commands (PowerShell)

Start Django development server (in backend folder):

```powershell
cd backend
# activate virtualenv if not active
.\venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

Open a new terminal (PowerShell) and run tests.

### Run the smoke test (HTTP end-to-end script)

This script depends on the dev server running and will create accounts and interact with the API.

```powershell
# From repository root
python .\test_smoke.py
```

### Run backend ad-hoc verification scripts

These use Django's ORM — set `DJANGO_SETTINGS_MODULE` automatically in the script.

```powershell
# From repository root
python .\backend\test_all_owners.py
python .\backend\test_all_tokens.py
python .\backend\test_token.py
```

### Django unit/integration tests

If your project includes Django `TestCase` classes, run them via Django's test runner.

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py test
# Run only the 'core' app tests
python manage.py test core
# Run a specific test case / test method
python manage.py test core.tests.TestMyFeature
```

If the project uses `pytest` (not required), you can run `pytest` from the repository root after installing `pytest`.

```powershell
# Optional if pytest is used
pip install pytest pytest-django
pytest -q
```

---

## Running a single test file (examples)

- Run a single Django test case method via `manage.py test` with dotted path:

```powershell
cd backend
python manage.py test core.tests.TestClassName.test_method_name
```

- Run the root smoke script

```powershell
python .\test_smoke.py
```

- Run a quick token check (the lightweight script hits the API):

```powershell
python .\backend\test_all_tokens.py
```

---

## Test environment tips

- Ensure `DEBUG=True` in development if you need verbose errors.
- If tests create data, they may modify the development DB. Use a separate local database or snapshot if you need a pristine dev DB.
- For predictable test runs, consider creating a dedicated test database or using Django's `--settings` to pick a test settings module.

Example: set a test-specific env var then run tests (PowerShell):

```powershell
$env:DJANGO_SETTINGS_MODULE="restaurant_platform.settings"
cd backend
python manage.py test --verbosity=2
```

---

## Interpreting common outcomes

- `ConnectionError` from `requests`: The Django dev server is not running at `http://127.0.0.1:8000`.
- Authorization failures (401): tokens missing/invalid — ensure correct test accounts exist and the auth endpoints are reachable.
- Failures in `test_smoke.py`: the script prints responses; inspect printed `response.text` for API validation errors.

If tests create users or restaurants and you want to reset state, follow the DB fresh-start guide in `docs/00_DB_FRESH_START.md`.

---

## Adding new tests

- Prefer Django `TestCase` classes for unit/integration tests using Django ORM.
- Keep ad-hoc scripts (like the smoke script) separate under root or `backend/scripts/`.
- Add new test files under `backend/` or `backend/core/tests/` and document them in this file.

---

## Troubleshooting

- If HTTP-based scripts are failing intermittently, check Nominatim/geocoding limits and any network issues.
- For database-related errors during Django tests, ensure migrations are applied and the DB is writable.

---

If you want, I can also:
- Add a `pytest.ini` or GitHub Actions workflow file to run tests automatically on push.
- Convert `test_smoke.py` into a formal `pytest` test module for CI compatibility.

