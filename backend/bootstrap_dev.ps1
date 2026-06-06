# bootstrap_dev.ps1 - Bootstrap dev environment for Liya Bites (Windows PowerShell)
# Usage: .\bootstrap_dev.ps1  (run from backend folder)
# Optional: .\bootstrap_dev.ps1 -SkipInstall

param(
    [switch]$SkipInstall
)

Write-Host "Liya Bites — dev bootstrap starting..." -ForegroundColor Cyan

# Ensure script runs from repository backend folder
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# Create a venv if missing
if (-not (Test-Path ".\venv")) {
    Write-Host "Creating virtual environment 'venv'..." -ForegroundColor Yellow
    python -m venv venv
}

# Activate the venv
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
. .\venv\Scripts\Activate.ps1

if (-not $SkipInstall) {
    if (Test-Path ".\requirements.txt") {
        Write-Host "Installing Python requirements..." -ForegroundColor Yellow
        pip install -r requirements.txt
    } else {
        Write-Warning "requirements.txt not found — skipping pip install."
    }
} else {
    Write-Host "-SkipInstall provided — skipping pip install." -ForegroundColor Yellow
}

# Remove existing SQLite files (safe, ignore errors)
Write-Host "Removing existing SQLite files (if any)..." -ForegroundColor Yellow
Remove-Item .\db.sqlite3 -ErrorAction SilentlyContinue
Remove-Item .\db.sqlite3-shm -ErrorAction SilentlyContinue
Remove-Item .\db.sqlite3-wal -ErrorAction SilentlyContinue

# Run migrations
Write-Host "Applying migrations..." -ForegroundColor Yellow
python manage.py migrate

# Create development admin user (management command is expected)
Write-Host "Creating dev admin (if command exists)..." -ForegroundColor Yellow
try {
    python manage.py create_dev_admin
} catch {
    Write-Warning "create_dev_admin command failed or not present. Check backend/core/management/commands/create_dev_admin.py"
}

# Seed sample restaurants, menu items and offers if commands exist
Write-Host "Seeding sample data (restaurants, menu items, offers) if available..." -ForegroundColor Yellow
$seedCommands = @("create_sample_restaurants","create_sample_menu_items","create_sample_offers")
foreach ($cmd in $seedCommands) {
    try {
        Write-Host "Running: python manage.py $cmd" -ForegroundColor DarkYellow
        python manage.py $cmd
    } catch {
        Write-Warning "$cmd failed or not present — skipping."
    }
}

# Update offer dates (makes offers visible from today)
Write-Host "Updating offer dates (if available)..." -ForegroundColor Yellow
try {
    python manage.py update_offer_dates
} catch {
    Write-Warning "update_offer_dates command failed or not present."
}

Write-Host "Bootstrap complete." -ForegroundColor Green
Write-Host "To run the dev server: python manage.py runserver" -ForegroundColor Cyan
Write-Host "To deactivate the venv: deactivate" -ForegroundColor Cyan

# Keep PowerShell session with venv active if run interactively

