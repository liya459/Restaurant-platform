# Troubleshooting Guide

Solutions for common problems and errors.

## Startup Issues

### "Backend won't start" / "Address already in use"

**Problem:** Running `python manage.py runserver` fails with "Address already in use"

**Cause:** Another process is using port 8000

**Solutions:**
1. Use a different port: `python manage.py runserver 8001`
2. Find and kill the process:
   ```bash
   lsof -i :8000
   kill -9 <PID>
   ```
3. Restart your computer

---

### "Frontend won't start" / "Port 5173 in use"

**Problem:** Running `npm run dev` shows port 5173 is busy

**Cause:** Another dev server or process using port 5173

**Solutions:**
1. Use different port: `npm run dev -- --port 5174`
2. Kill the process:
   ```bash
   lsof -i :5173
   kill -9 <PID>
   ```
3. Check if another instance is running

---

### "ModuleNotFoundError: No module named 'django'"

**Problem:** Backend crashes with module not found error

**Cause:** Python dependencies not installed

**Solutions:**
```bash
cd backend
pip install -r requirements.txt
python manage.py runserver
```

Or if using virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

---

### "npm: command not found"

**Problem:** Terminal doesn't recognize `npm` command

**Cause:** Node.js/npm not installed

**Solutions:**
1. Download Node.js from nodejs.org
2. Install (includes npm)
3. Verify: `node --version` and `npm --version`
4. Restart terminal

---

## Database Issues

### "Database locked" / "database.db is locked"

**Problem:** Getting "database is locked" errors

**Cause:** Multiple processes accessing database simultaneously, or corrupted lock files

**Solutions:**
1. Stop all servers (backend, frontend)
2. Remove lock files:
   ```bash
   rm backend/db.sqlite3-wal
   rm backend/db.sqlite3-shm
   ```
3. Restart backend server
4. Try operation again

Alternative (more drastic):
```bash
rm backend/db.sqlite3
python manage.py migrate
```

---

### "Migration errors" / "No such table"

**Problem:** Tables don't exist, getting "no such table" errors

**Cause:** Migrations not applied

**Solutions:**
```bash
cd backend
python manage.py migrate
python manage.py create_dev_admin
```

Or if specific migration failed:
```bash
python manage.py showmigrations
python manage.py migrate core 0001
python manage.py migrate
```

---

### "Offers not showing"

**Problem:** Offers not visible on Recommendations page

**Cause:** Offer dates are in the past or not set correctly

**Solutions:**
1. Run the update command:
   ```bash
   python manage.py update_offer_dates
   ```
2. Or manually in Django shell:
   ```bash
   python manage.py shell
   >>> from core.models import Offer
   >>> from django.utils import timezone
   >>> offer = Offer.objects.get(id=1)
   >>> offer.valid_from = timezone.now()
   >>> offer.valid_to = timezone.datetime(2024, 12, 31, 23, 59, 59)
   >>> offer.save()
   ```
3. Check if dates are set correctly in database

---

## Authentication Issues

### "Unauthorized" / 401 errors

**Problem:** Getting 401 error when accessing protected endpoints

**Cause:** Missing or expired token

**Solutions:**
1. Make sure you're logged in: check browser DevTools → Application → LocalStorage
2. If token exists but expired, logout and login again:
   ```javascript
   localStorage.clear()
   // Refresh page
   ```
3. Check if token is sent in headers:
   ```javascript
   // DevTools → Network, click API request
   // Check "Authorization: Bearer {token}" in headers
   ```
4. Try different browser (cache issue)

---

### "Login not working" / "Wrong credentials"

**Problem:** Can't login, getting error message

**Cause:** Wrong credentials, account not created, or server error

**Solutions:**
1. Check spelling of username/password
2. Verify account exists:
   ```bash
   python manage.py shell
   >>> from core.models import CustomUser
   >>> CustomUser.objects.filter(username='john_customer')
   ```
3. Check if user is active:
   ```bash
   >>> user = CustomUser.objects.get(username='john_customer')
   >>> print(user.is_active)
   ```
4. Reset password: Use "Forgot Password" link
5. Create new test account: `python manage.py create_dev_admin`

---

### "Token expired" / "Token invalid"

**Problem:** Getting token errors after being logged in

**Cause:** Token lifetime expired

**Solutions:**
1. Automatic: Frontend should auto-refresh token
2. Manual: Logout and login again
3. Check in code:
   ```javascript
   // frontend/services/api.js
   // Verify refresh token interceptor is configured
   ```
4. If refresh fails, clear localStorage and login again

---

## API & Network Issues

### "CORS error" / "Access to XMLHttpRequest blocked"

**Problem:** Browser console shows CORS error, API calls blocked

**Cause:** Backend CORS settings don't allow frontend origin

**Solutions:**
1. Check backend CORS config:
   ```python
   # backend/restaurant_platform/settings.py
   CORS_ALLOWED_ORIGINS = [
       'http://localhost:5173',
       'http://localhost:3000',
   ]
   ```
2. Restart backend server
3. Clear browser cache (Ctrl+Shift+Delete)
4. Try different browser
5. Check if frontend URL matches exactly (port numbers matter)

---

### "Network error" / "Failed to fetch"

**Problem:** API calls failing, network errors in console

**Cause:** Backend server not running or wrong URL

**Solutions:**
1. Verify backend is running:
   ```bash
   curl http://localhost:8000/
   ```
2. Check API base URL in frontend:
   ```javascript
   // frontend/.env
   VITE_API_BASE_URL=http://localhost:8000/api
   ```
3. Verify URLs match (no typos, correct port)
4. Check firewall isn't blocking port 8000
5. Try from command line:
   ```bash
   curl http://localhost:8000/api/restaurants/
   ```

---

### "API returns 500 error"

**Problem:** Backend gives "Internal Server Error"

**Cause:** Bug in backend code or database issue

**Solutions:**
1. Check backend console for error details
2. Check database exists: `ls backend/db.sqlite3`
3. Run migrations: `python manage.py migrate`
4. Check logs for stack trace
5. Restart backend
6. If persists, submit bug report with error message

---

## Frontend Issues

### "Blank page" / Page won't load

**Problem:** Frontend loads but shows blank page

**Cause:** JavaScript error, wrong base URL, or build issue

**Solutions:**
1. Check browser console (F12 → Console) for errors
2. Check if API base URL is correct in .env
3. Hard refresh: Ctrl+Shift+F5
4. Clear cache: DevTools → Application → Clear Storage
5. Rebuild: 
   ```bash
   cd frontend
   npm run build
   npm run preview
   ```
6. Check if Node modules corrupted:
   ```bash
   rm -r node_modules package-lock.json
   npm install
   npm run dev
   ```

---

### "Styles not loading" / Page looks broken

**Problem:** CSS not applied, Tailwind classes not working

**Cause:** Tailwind build issue or CSS file path wrong

**Solutions:**
1. Rebuild Tailwind:
   ```bash
   cd frontend
   npm run dev
   # Vite should auto-rebuild
   ```
2. Hard refresh: Ctrl+Shift+F5
3. Check if tailwind.config.js exists and is correct
4. Check index.css is imported in main.jsx
5. Verify no typos in class names (Tailwind is sensitive)

---

### "Images not loading"

**Problem:** Images showing as broken in frontend

**Cause:** Wrong image URL path or file not found

**Solutions:**
1. Check image URL in DevTools (Network tab)
2. Ensure backend is serving media files (DEBUG=True in dev)
3. Verify image exists in media folder:
   ```bash
   ls backend/media/menu_images/
   ls backend/media/offers/
   ```
4. Check if frontend URL matches backend URL:
   ```javascript
   // Should be http://localhost:8000/media/...
   ```
5. Try uploading new image
6. Check image file permissions

---

### "WebSocket connection failed"

**Problem:** Chat not working, WebSocket error in console

**Cause:** Django Channels not configured correctly

**Solutions:**
1. Check core/routing.py exists and has chat routes
2. Check Django Channels installed: `pip show channels`
3. Verify ASGI configured in settings
4. Check WebSocket URL is correct:
   ```javascript
   // Should be ws://localhost:8000/ws/chat/...
   ```
5. Restart backend server
6. Check browser console for specific error
7. Try in different browser

---

### "Dropdown menu not showing restaurants"

**Problem:** Click Menu in navbar, no restaurants appear

**Cause:** Location not detected, restaurants not loaded, or code issue

**Solutions:**
1. Allow GPS permission when prompted
2. Check browser console for errors
3. Verify restaurants exist:
   ```bash
   curl http://localhost:8000/api/restaurants/?lat=21.5541&lon=39.1648
   ```
4. Check if latitude/longitude set in browser (DevTools → Application → LocalStorage → locationStore)
5. Manually set location using "Set location manually" button
6. Check Navbar.jsx code for fetch logic

---

## Feature-Specific Issues

### "Can't add items to cart"

**Problem:** Add to cart button not working or throws error

**Cause:** Not logged in, cart not initialized, or JavaScript error

**Solutions:**
1. Verify you're logged in (check profile icon)
2. If not: logout via any previous session:
   ```javascript
   localStorage.clear()
   ```
3. Try adding different item
4. Check browser console for specific error
5. Refresh page and try again
6. Check Zustand store is configured correctly

---

### "Orders not showing"

**Problem:** After placing order, it doesn't appear in order history

**Cause:** Order not created, database issue, or UI not refreshing

**Solutions:**
1. Check browser console for errors when placing order
2. Verify order was created in database:
   ```bash
   python manage.py shell
   >>> from core.models import Order
   >>> Order.objects.all()
   ```
3. Check if logged in (order tied to user)
4. Hard refresh page: Ctrl+Shift+F5
5. Try placing new test order
6. Check payment didn't fail silently

---

### "Location search not working"

**Problem:** Address search not finding results

**Cause:** Nominatim API issue, rate limited, or offline

**Solutions:**
1. Check internet connection
2. Verify address is spelled correctly
3. Try different address format (e.g., "Mecca, Saudi Arabia")
4. Wait a minute (rate limited: max 1 req/second)
5. Check browser console for specific error
6. Check if Nominatim API is up: `curl https://nominatim.openstreetmap.org/status`
7. Try manual coordinates instead

---

### "Offers not applying at checkout"

**Problem:** Discount not appearing or not calculating correctly

**Cause:** Offer not active, user not eligible, or code issue

**Solutions:**
1. Check offer is currently valid (today between valid_from and valid_to)
2. Check if minimum order value met
3. Check if offer applies to all items or specific items only
4. Verify items in cart are eligible for offer
5. Check backend code for discount calculation logic
6. Try clearing cache and refreshing

---

## Performance Issues

### "App is slow" / "Pages load slowly"

**Problem:** Frontend is sluggish or takes long to load

**Cause:** Slow network, large images, unoptimized queries, or old device

**Solutions:**
1. Check network speed (DevTools → Network)
2. Check if images are optimized (should be < 100KB each)
3. Check if requests are cacheable
4. Reduce number of items per page (pagination)
5. Enable browser caching
6. Check if backend is slow:
   ```bash
   curl -i http://localhost:8000/api/restaurants/
   # Look at response time
   ```
7. Consider upgrading device or browser

---

### "Too many database queries" / "Slow responses"

**Problem:** Backend responses are slow

**Cause:** Inefficient queries, N+1 problem, or no indexes

**Solutions:**
1. Enable Django Debug Toolbar (development only):
   ```bash
   pip install django-debug-toolbar
   # Add to INSTALLED_APPS and MIDDLEWARE in settings
   ```
2. Check queries in shell:
   ```bash
   python manage.py shell
   >>> from django.db import connection
   >>> print(len(connection.queries))
   ```
3. Use select_related() and prefetch_related() in views
4. Add database indexes on frequently queried fields
5. Enable caching for restaurant list (already done: 30 sec cache)

---

### "High memory usage"

**Problem:** Browser or backend using lots of RAM

**Cause:** Memory leak, large datasets loaded, or not garbage collected

**Solutions:**
1. Restart servers (clean slate)
2. Check for console errors indicating memory issues
3. Verify pagination is working (not loading all items)
4. Close other browser tabs
5. Check for memory leaks in React components (use Chrome DevTools)
6. Profile memory usage (DevTools → Memory tab)

---

## Testing Issues

### "Tests failing"

**Problem:** Running `python manage.py test` shows failures

**Cause:** Test setup issue, database issue, or actual bug

**Solutions:**
1. Ensure database is set up: `python manage.py migrate`
2. Run specific test: `python manage.py test core.tests.TestRestaurant`
3. View full error output
4. Check if test data is created in setUp()
5. Check for hardcoded paths or URLs in tests

---

## Deployment Issues

### "Environment variables not working"

**Problem:** App doesn't pick up .env values

**Cause:** .env not created or python-dotenv not installed

**Solutions:**
1. Create .env file:
   ```bash
   # backend/.env
   DEBUG=False
   SECRET_KEY=your-key-here
   ```
2. Install python-dotenv: `pip install python-dotenv`
3. Load in settings.py:
   ```python
   from dotenv import load_dotenv
   load_dotenv()
   ```
4. Verify keys are set: `python manage.py shell`

---

### "Static files not serving in production"

**Problem:** CSS, JS, images not loading after deployment

**Cause:** Static files not collected or whitenoise not configured

**Solutions:**
1. Collect static files:
   ```bash
   python manage.py collectstatic --noinput
   ```
2. Install whitenoise: `pip install whitenoise`
3. Add to middleware in settings:
   ```python
   MIDDLEWARE = [
       'whitenoise.middleware.WhiteNoiseMiddleware',
       ...
   ]
   ```
4. Set DEBUG=False in production (shows issues)

---

## Browser/Device Specific Issues

### "App doesn't work on mobile"

**Problem:** App broken or hard to use on phone

**Cause:** Not responsive, touch-unfriendly, or browser issue

**Solutions:**
1. Check mobile view: DevTools → Toggle device toolbar (Ctrl+Shift+M)
2. Test on actual phone if possible
3. Verify Tailwind breakpoints are correct
4. Check button sizes (min 44x44px for touch)
5. Test on Chrome, Safari, Firefox
6. Check for horizontal scrolling issues

---

### "iOS Safari not working"

**Problem:** App issues only on Safari/iOS

**Cause:** Browser compatibility or API differences

**Solutions:**
1. Check for iOS-specific issues in console
2. Disable hardware acceleration if needed
3. Clear Safari cache: Settings → Privacy → Clear History
4. Update iOS to latest version
5. Try Chrome on iOS (uses Safari engine, may have same issues)
6. Check if using unsupported APIs

---

### "Dark mode not supported"

**Problem:** App looks broken in dark mode

**Cause:** CSS not tested for dark mode

**Solutions:**
1. Force light mode:
   ```css
   html { color-scheme: light; }
   ```
2. Or implement dark mode support using prefers-color-scheme
3. Test in DevTools: Rendering → Emulate CSS media feature prefers-color-scheme

---

## Getting Help

### Debug Information to Provide

When reporting a bug, include:
1. **Screenshots** of error
2. **Browser/Device** info (Chrome 120 on Windows 11)
3. **Steps to reproduce** (exact steps to trigger bug)
4. **Browser console error** (F12 → Console)
5. **Backend error** (terminal output where server runs)
6. **API response** (use DevTools Network tab)

### Submitting Bug Reports

```
Title: [Bug] Brief description

Description:
- What I expected: (what should happen)
- What happened: (what actually happened)
- How to reproduce: (step-by-step)

Browser: Chrome 120
Device: Windows 11
Screenshots: (attached)
Console errors: (pasted)
```

---

## Quick Fixes Checklist

Before contacting support:
- [ ] Restart backend: Stop and `python manage.py runserver`
- [ ] Restart frontend: Stop and `npm run dev`
- [ ] Hard refresh: Ctrl+Shift+F5
- [ ] Clear cache: DevTools → Clear Storage
- [ ] Check console: F12 → Console tab for errors
- [ ] Check network: DevTools → Network tab for failed requests
- [ ] Try different browser
- [ ] Check if services running: `curl http://localhost:8000/` and `curl http://localhost:5173/`
- [ ] Check internet connection
- [ ] Restart computer if all else fails

---

If issue persists after these steps, contact support with information from "Debug Information to Provide" section above.
