# Quick Reference Guide

Quick lookup reference for common tasks, URLs, accounts, and commands.

## Essential URLs

| Purpose | URL |
|---------|-----|
| Frontend App | http://localhost:5173 |
| API Base | http://localhost:8000/api/ |
| Admin Panel | http://localhost:8000/admin/ |
| API Documentation | http://localhost:8000/api/docs/ |
| Alternative API Docs | http://localhost:8000/api/redoc/ |

## Startup Commands

### Backend

```powershell
# Navigate to backend
cd backend

# Start Django server
python manage.py runserver

# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser (admin)
python manage.py createsuperuser

# Update offer dates
python manage.py update_offer_dates

# Create sample data
python manage.py create_sample_menu_items
```

### Frontend

```powershell
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Test Accounts

| Role | Username | Password | Notes |
|------|----------|----------|-------|
| Customer | john_customer | password123 | Regular user |
| Owner | albaik_owner | password123 | Restaurant ID: 1 |
| Owner | myrest_owner | password123 | Restaurant ID: 2 |
| Admin | admin | admin123 | Django admin panel |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+K | Open command palette (if enabled) |
| Ctrl+/ | Toggle menu (if enabled) |
| Ctrl+F5 | Hard refresh (clear cache) |
| F12 | Open developer tools |
| Ctrl+Shift+I | Open DevTools (Chrome) |
| Cmd+Option+I | Open DevTools (Mac) |

## Common API Calls (cURL)

### Get Restaurants Near Location

```bash
curl "http://localhost:8000/api/restaurants/?lat=21.5541&lon=39.1648&radius_km=20"
```

### Get Menu Items

```bash
curl "http://localhost:8000/api/menu/1/"
```

### Create Order

```bash
curl -X POST http://localhost:8000/api/order/ \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant": 1,
    "items": [{"menu_item": 1, "quantity": 2}],
    "delivery_address": "123 Main St"
  }'
```

### Get Active Offers

```bash
curl "http://localhost:8000/api/offers/active/"
```

### Login

```bash
curl -X POST http://localhost:8000/api/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "john_customer", "password": "password123"}'
```

## File Locations

### Backend

| File | Path |
|------|------|
| Settings | backend/restaurant_platform/settings.py |
| Models | backend/core/models.py |
| Views | backend/core/views.py |
| Serializers | backend/core/serializers.py |
| URLs | backend/core/urls.py |
| Database | backend/db.sqlite3 |
| Requirements | backend/requirements.txt |

### Frontend

| File | Path |
|------|------|
| Main App | frontend/src/App.jsx |
| Home Page | frontend/src/pages/HomePage.jsx |
| Menu | frontend/src/components/MenuItem.jsx |
| Cart | frontend/src/pages/CartPage.jsx |
| Tailwind Config | frontend/tailwind.config.js |
| Vite Config | frontend/vite.config.js |
| Package.json | frontend/package.json |

### Documentation

| File | Path |
|------|------|
| Start Here | docs/0_START_HERE.md |
| Architecture | docs/1_ARCHITECTURE.md |
| Flow Diagrams | docs/2_FLOW_DIAGRAMS.md |
| System Summary | docs/3_SYSTEM_SUMMARY.md |
| Design Guide | docs/4_DESIGN_GUIDE.md |
| Implementation | docs/5_IMPLEMENTATION_SUMMARY.md |
| API Guide | docs/6_API_ENDPOINTS_GUIDE.md |
| API Table | docs/7_API_ENDPOINTS_TABLE.md |
| Dashboard | docs/8_DASHBOARD_ACCESS_GUIDE.md |
| Owner Guide | docs/9_OWNER_DASHBOARD_GUIDE.md |
| User Manual | docs/10_USER_MANUAL.md |
| Quick Ref | docs/11_QUICK_REFERENCE.md |
| Troubleshooting | docs/12_TROUBLESHOOTING_GUIDE.md |

## Environment Variables

### Backend (.env)

```
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///db.sqlite3
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Frontend (.env)

```
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000
```

## Database Schema Quick Look

### Key Models

| Model | Key Fields |
|-------|-----------|
| CustomUser | username, email, password, phone, profile_image |
| Restaurant | name, owner, cuisine, rating, latitude, longitude, verified |
| MenuItem | name, category, price, image, restaurant |
| Offer | title, description, image, discount, valid_from, valid_to, restaurant |
| Order | restaurant, customer, status, total, delivery_address, items |
| OrderItem | order, menu_item, quantity, unit_price |
| Chat | customer, restaurant, message, timestamp |
| Review | user, restaurant, rating, comment |
| Complaint | customer, order, status, description |

## Color Palette Reference

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Red | #8B1F1F | Headings, buttons, accents |
| Dark Red | #5C0F0F | Navbar, darker elements |
| Accent Orange | #D98C6C | CTA buttons, highlights |
| Muted Beige | #EDE0D8 | Cards, backgrounds |
| Success Green | #10B981 | Success states |
| Error Red | #EF4444 | Errors, alerts |
| Warning Yellow | #F59E0B | Warnings |

## Important File Edits

### To Fix Offer Dates

**File:** backend/core/serializers.py

Search for `OfferCreateSerializer` and ensure defaults include:
```python
valid_from = timezone.now()
valid_to = timezone.datetime(year=2024, month=12, day=31, ...)
```

### To Change Theme

**File:** frontend/tailwind.config.js

Modify colors section:
```javascript
colors: {
  primary: '#8B1F1F',
  primaryDark: '#5C0F0F',
  accent: '#D98C6C',
  mutedBg: '#EDE0D8',
}
```

### To Add Navbar Menu

**File:** frontend/src/components/Navbar.jsx

Ensure dropdown includes restaurants list with black text.

### To Enable Geocoding

**File:** frontend/src/pages/HomePage.jsx

Ensure these functions exist:
```javascript
geocodeAddress(address)
reverseGeocode(lat, lon)
```

## REST API Query Parameters

### Pagination
- `page=1` - Page number
- `limit=10` - Items per page

### Sorting
- `sort=distance` - By distance
- `sort=rating` - By rating
- `sort=price_asc` - Price ascending

### Filtering
- `search=biryani` - Search text
- `category=appetizers` - By category
- `status=delivered` - By status

### Location
- `lat=21.5541` - Latitude
- `lon=39.1648` - Longitude
- `radius_km=20` - Radius

### Dates
- `date_from=2024-11-16` - From date
- `date_to=2024-11-30` - To date

## Response Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | GET successful |
| 201 | Created | POST successful |
| 204 | No Content | DELETE successful |
| 400 | Bad Request | Invalid data |
| 401 | Unauthorized | No token |
| 403 | Forbidden | No permission |
| 404 | Not Found | Resource missing |
| 429 | Rate Limited | Too many requests |
| 500 | Server Error | Backend error |

## Common Code Snippets

### Get restaurants near you

**JavaScript:**
```javascript
const response = await fetch(
  'http://localhost:8000/api/restaurants/?lat=21.5541&lon=39.1648'
);
const restaurants = await response.json();
```

### Create an order

**JavaScript:**
```javascript
const response = await fetch('http://localhost:8000/api/order/', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    restaurant: 1,
    items: [{menu_item: 1, quantity: 2}],
    delivery_address: '123 Main St'
  })
});
```

### Update order status

**Python/Django:**
```python
from core.models import Order
order = Order.objects.get(id=1)
order.status = 'preparing'
order.save()
```

## Debugging Commands

### Backend Debug

```bash
# Check if server is running
curl http://localhost:8000/

# Check API health
curl http://localhost:8000/api/restaurants/

# View database
python manage.py shell
>>> from core.models import Restaurant
>>> Restaurant.objects.all()
```

### Frontend Debug

```bash
# Check if frontend is running
curl http://localhost:5173/

# Clear node modules and reinstall
rm -r node_modules package-lock.json
npm install

# Clear browser cache
# Chrome: Ctrl+Shift+Delete
```

## Performance Optimization

### Backend Caching
- Restaurant list cached: 30 seconds
- Menu items cached: 5 minutes
- Clear cache: Modify offer or restaurant

### Frontend Optimization
- Images lazy-loaded
- Components code-split
- Tailwind purged for production

## Security Checklist

- [ ] Change admin password
- [ ] Set ALLOWED_HOSTS correctly
- [ ] Use HTTPS in production
- [ ] Set SECRET_KEY unique value
- [ ] Enable CORS carefully
- [ ] Use environment variables for secrets
- [ ] Regular database backups
- [ ] Monitor error logs

## Deployment Checklist

### Before Going Live
- [ ] Test all user flows
- [ ] Test all API endpoints
- [ ] Check mobile responsiveness
- [ ] Verify payment processing
- [ ] Set up analytics
- [ ] Configure email notifications
- [ ] Set up error tracking (Sentry)
- [ ] Create database backups
- [ ] Document all custom settings

### Backend Deployment
```bash
# Collect static files
python manage.py collectstatic --noinput

# Run migrations
python manage.py migrate

# Start server
gunicorn restaurant_platform.wsgi:application
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy dist/ folder to hosting
```

## Useful Commands Reference

### Django

```bash
# Create app
python manage.py startapp appname

# Make migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Django shell
python manage.py shell

# Run tests
python manage.py test

# Load fixtures
python manage.py loaddata fixture.json
```

### NPM

```bash
# Install dependencies
npm install

# Install specific package
npm install package_name

# Update dependencies
npm update

# Check for outdated packages
npm outdated

# Clean cache
npm cache clean --force

# Run dev server
npm run dev

# Build for production
npm run build
```

## Troubleshooting One-Liners

### "ModuleNotFoundError"
```bash
pip install -r backend/requirements.txt
```

### "Port already in use"
```bash
# Find process on port 8000
lsof -i :8000
# Kill process
kill -9 <PID>
```

### "CORS error"
```bash
# Add to settings.py CORS_ALLOWED_ORIGINS
CORS_ALLOWED_ORIGINS = ['http://localhost:5173']
```

### "Database locked"
```bash
# Remove lock file
rm backend/db.sqlite3-wal
rm backend/db.sqlite3-shm
```

### "npm install fails"
```bash
rm package-lock.json
npm cache clean --force
npm install
```

## Monitoring Health

### Check Services Running

```powershell
# Check if backend is up
curl http://localhost:8000/

# Check if frontend is up
curl http://localhost:5173/

# Check API is responding
curl http://localhost:8000/api/restaurants/
```

### View Logs

**Backend:**
```bash
# Logs print to console where you ran runserver
# Or check:
tail -f backend/debug.log
```

**Frontend:**
```bash
# Check browser console (F12 → Console)
# Or check terminal where you ran npm run dev
```

## Contact & Support

- **Issues:** Report bugs in issue tracker
- **Questions:** Check docs first, then FAQ
- **Enhancement:** Submit feature requests
- **Security:** Report to security@liyabites.com

---

**Last Updated:** November 2024
**Version:** 1.0
**Maintained by:** Liya Bites Development Team
