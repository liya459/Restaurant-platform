# Liya Bites - Quick Start Guide

Welcome to Liya Bites, a modern food delivery platform connecting customers with restaurants.

## What is Liya Bites?

Liya Bites is a full-stack food delivery application that allows:
- **Customers** to browse nearby restaurants, view menus, add items to cart, and place orders
- **Restaurant Owners** to manage their menus, create offers, track orders, and chat with customers
- **Admins** to manage restaurants, view complaints, moderate reviews, and oversee the platform

## Quick Setup (5 Minutes)

### Requirements
- Python 3.8+
- Node.js 14+
- pip and npm

### Step 1: Start Backend
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```

### Step 2: Start Frontend (New Terminal)
```bash
cd frontend
npm install
npm run dev
```

### Step 3: Access the App
- **Home Page:** http://127.0.0.1:5173
- **Backend API:** http://127.0.0.1:8000/api
- **Django Admin:** http://127.0.0.1:8000/admin

## Default Accounts

### Admin
- Username: `admin`
- Password: `adminpass`
- Access: http://127.0.0.1:5173/admin

### Sample Restaurant Owner
- Username: `owner_alzahra`
- Password: `owner@123`
- Restaurant ID: `2`

### Regular User
Just register at http://127.0.0.1:5173/register

## Key Features

### For Customers
- Browse nearby restaurants (GPS-based or manual location search)
- View detailed menus with images
- See active offers and promotions
- Add items to cart and checkout
- Track order status
- Rate restaurants and menu items
- Chat with restaurants in real-time

### For Restaurant Owners
- Add and manage menu items with images
- Create time-bound promotional offers
- Track incoming orders
- Update order status (pending → confirmed → preparing → delivered)
- Chat with customers
- View sales and performance metrics

### For Admins
- Verify and manage restaurants
- View all orders and transactions
- Handle customer complaints
- Moderate reviews
- Manage system settings

## File Structure

```
Liya_Bites_1/
├── backend/              # Django REST API
│   ├── core/            # Main app
│   ├── restaurant_platform/
│   ├── manage.py
│   └── requirements.txt
├── frontend/            # React + Vite
│   ├── src/
│   ├── package.json
│   └── vite.config.js
└── docs/               # Documentation
```

## Next Steps

1. **First Time?** → Read `1_ARCHITECTURE.md` to understand how the app works
2. **Want to Use?** → Read `10_USER_MANUAL.md` for customer guide or `9_OWNER_DASHBOARD_GUIDE.md` for owner guide
3. **Need Help?** → Check `12_TROUBLESHOOTING_GUIDE.md`
4. **API Integration?** → See `6_API_ENDPOINTS_GUIDE.md`

## Core Technologies

- **Backend:** Django, Django REST Framework, SQLite
- **Frontend:** React, Vite, Tailwind CSS
- **Real-time:** WebSockets for chat
- **Geolocation:** GPS-based restaurant discovery
- **Geocoding:** OpenStreetMap Nominatim

## Important URLs

| Page | URL |
|------|-----|
| Home | http://127.0.0.1:5173/ |
| Login | http://127.0.0.1:5173/login |
| Register | http://127.0.0.1:5173/register |
| Owner Dashboard | http://127.0.0.1:5173/owner-dashboard |
| Admin Dashboard | http://127.0.0.1:5173/admin |
| Menu Page | http://127.0.0.1:5173/menu/[restaurant-id] |
| Cart | http://127.0.0.1:5173/cart |
| Recommendations | http://127.0.0.1:5173/recommendations |

## Support & Documentation

- **Architecture Overview:** `1_ARCHITECTURE.md`
- **System Flow Diagrams:** `2_FLOW_DIAGRAMS.md`
- **Design Guidelines:** `4_DESIGN_GUIDE.md`
- **API Documentation:** `6_API_ENDPOINTS_GUIDE.md`
- **Troubleshooting:** `12_TROUBLESHOOTING_GUIDE.md`

## Need More Info?

See the full documentation index at `13_COMPLETE_DOCUMENTATION.md`

---

Ready to get started? Head to the next guide or jump into the app!
