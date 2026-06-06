# System Summary

## Overview

Liya Bites is a full-stack restaurant delivery platform enabling customers to discover nearby restaurants, browse menus, place orders, track deliveries, and communicate with restaurants in real time. Restaurant owners manage their menus, view orders, and interact with customers. Admin users verify restaurants and manage the platform.

## Core Components

### Frontend (React + Vite)

**Architecture:** Single-page application with client-side routing, state management via Zustand, API communication via Axios, real-time chat via WebSocket.

**Key Components:**
- `Navbar.jsx` - Top navigation with location display, restaurant search dropdown, cart link
- `HomePage.jsx` - Main discovery page showing nearby restaurants, location search (GPS or manual), address geocoding
- `MenuPage.jsx` - Restaurant-specific menu browser with filtering and sorting
- `CartPage.jsx` - Shopping cart with item management, order review, delivery address input
- `ChatPage.jsx` - Real-time messaging between customers and restaurants
- `PaymentPage.jsx` - Order payment processing and confirmation
- `LoginPage.jsx` / `RegisterPage.jsx` - User authentication
- `OwnerDashboard.jsx` - Restaurant owner management interface (menu, offers, orders, chat)
- `AdminDashboard.jsx` - Admin interface for restaurant verification, complaints, analytics
- `UserProfilePage.jsx` - Customer profile and order history
- `RecommendationsPage.jsx` - Featured offers and promotions

**State Management:**
- `useLocationStore` - Manages user location (GPS coordinates, location name)
- `useUIStore` - Manages UI state (modals, dropdowns, loading states)
- Global context via Zustand for cart, authentication

**Styling:**
- Tailwind CSS with custom color palette (dark red #8B1F1F, accent orange #D98C6C)
- Responsive design with breakpoints for mobile, tablet, desktop
- Dark theme with red-orange gradient background

### Backend (Django + Django REST Framework)

**Architecture:** RESTful API with WebSocket support, JWT authentication, permission-based access control, database models for users, restaurants, menu items, orders, offers, chats, complaints.

**Core Models:**
- `CustomUser` - Extended Django User with profile_image, phone
- `Restaurant` - Restaurant details, owner reference, verification status
- `MenuItem` - Menu items with price, image, description
- `Offer` - Promotional offers with validity dates
- `Order` - Customer orders with status tracking
- `OrderItem` - Individual items in an order
- `Chat` - Real-time messaging between customers and restaurants
- `Review` - Customer reviews and ratings
- `Complaint` - Customer complaints about orders or restaurants

**API Endpoints (Key):**
- Authentication: POST `/api/register/`, `/api/login/`
- Restaurants: GET `/api/restaurants/?lat=X&lon=Y` (cached 30s)
- Menu: GET `/api/menu/[restaurant_id]/`
- Orders: POST `/api/order/`, GET `/api/order/[id]/`
- Offers: GET `/api/offers/active/` (filtered by timestamp)
- Chat: WebSocket `/ws/chat/[room_id]/`
- Owner: GET/POST `/api/owner/[id]/...` (requires owner permissions)
- Admin: GET/PATCH `/api/admin/...` (requires admin permissions)

**Permissions:**
- Anonymous users: Browse restaurants, view menus
- Authenticated users: Place orders, chat, manage profile
- Restaurant owners: Manage own restaurant menu, offers, see own orders
- Admin users: Verify restaurants, view all orders, manage complaints

**Caching:**
- Restaurant list cached for 30 seconds (moderate traffic handling)
- Cache invalidated on offer/menu changes

### Database

**Design:** SQLite for development (can be swapped to PostgreSQL for production)

**Key Relationships:**
- CustomUser (1) ← → (Many) Restaurant (owner relationship)
- Restaurant (1) ← → (Many) MenuItem
- Restaurant (1) ← → (Many) Offer
- Restaurant (1) ← → (Many) Order
- Order (1) ← → (Many) OrderItem
- MenuItem (1) ← → (Many) OrderItem
- CustomUser (1) ← → (Many) Chat
- CustomUser (1) ← → (Many) Review

### External Services

**Nominatim (OpenStreetMap)**
- Address → Coordinates: `https://nominatim.openstreetmap.org/search`
- Coordinates → Place Name: `https://nominatim.openstreetmap.org/reverse`
- Free, no authentication required
- Rate limit: ~1 request per second

**Payment Processing (Placeholder)**
- Currently structure supports payment integration
- Can connect to Stripe, Razorpay, or similar

## Data Flow

### Discovery & Browsing
1. User opens app → Browser requests GPS permission
2. User allows → Frontend gets latitude, longitude
3. Frontend reverse-geocodes coordinates → Place name
4. Frontend calls `GET /api/restaurants/?lat=X&lon=Y`
5. Backend queries all restaurants, calculates Haversine distance to user
6. Backend sorts by distance, applies filtering/pagination
7. Frontend displays sorted list with distance indicators
8. User clicks restaurant → Fetches menu items
9. Frontend caches menu temporarily

### Ordering & Payment
1. User adds items to cart (stored in browser localStorage via Zustand)
2. User clicks "Checkout"
3. User enters delivery address
4. User clicks "Place Order"
5. Frontend POST to `/api/order/` with items, address, payment method
6. Backend validates: items belong to same restaurant, user authenticated
7. Backend calculates total (applies active offer discounts if any)
8. Backend creates Order + OrderItem records
9. Backend returns order confirmation
10. User proceeds to payment page
11. Frontend handles payment (placeholder or Stripe integration)
12. Backend marks order as "confirmed"
13. Backend notifies restaurant owner (WebSocket or email)

### Real-Time Communication
1. Customer clicks "Message" on restaurant card
2. Frontend establishes WebSocket connection: `/ws/chat/[room_id]/`
3. Consumer routes connection to chat room group
4. Customer sends message via WebSocket
5. Backend broadcasts to all connected clients in room
6. Restaurant owner receives real-time notification
7. Both sides see message instantly
8. Chat persists in database

### Offer Management
1. Restaurant owner logs in, enters Dashboard
2. Owner navigates to "Offers" tab
3. Owner clicks "Create Offer"
4. Owner fills: title, description, image, valid_from date, valid_to date
5. Frontend POST to `/api/owner/[id]/offers/`
6. Backend creates Offer with provided dates
7. Offer stored in database
8. Customer visits "Recommendations" page
9. Frontend calls `GET /api/offers/active/`
10. Backend queries offers WHERE valid_from <= NOW() <= valid_to
11. Backend returns only currently active offers
12. Frontend displays offers with countdown timers
13. When valid_to passes, offer auto-disappears from recommendations

## Technology Stack

**Frontend:**
- React 18 - UI framework
- Vite - Build tool (fast hot reload)
- Tailwind CSS - Styling
- Zustand - State management
- Axios - HTTP client
- React Router - Navigation
- WebSocket - Real-time chat

**Backend:**
- Django 4.x - Web framework
- Django REST Framework - API development
- Django Channels - WebSocket support
- SQLite / PostgreSQL - Database
- Pillow - Image processing
- django-cors-headers - CORS handling
- python-dotenv - Environment variables

**Deployment:**
- Frontend: Vercel / Netlify / GitHub Pages
- Backend: AWS / Heroku / PythonAnywhere / DigitalOcean
- Database: PostgreSQL (production) / SQLite (dev)

## Key Features

### For Customers
- Browse nearby restaurants (GPS-based discovery)
- Search restaurants by location or manual address entry
- View restaurant menus and item details
- Add items to cart
- Place orders with delivery address
- Real-time order tracking
- Chat with restaurant owners
- Rate and review restaurants
- View order history

### For Restaurant Owners
- Manage restaurant profile and menu items
- Create and manage promotional offers
- View incoming orders in real-time
- Update order status (pending → confirmed → preparing → delivered)
- Chat with customers
- Respond to reviews and complaints
- View sales and order analytics

### For Admin Users
- Verify new restaurants before they appear to customers
- Moderate reviews
- Handle customer complaints
- View platform-wide analytics
- Manage system settings

## Security Considerations

- JWT authentication (access token + refresh token)
- Password hashing with bcrypt
- CORS configuration to allow only trusted domains
- Rate limiting on API endpoints
- Input validation and sanitization
- HTTPS required for production
- Database backups
- XSS protection via React's auto-escaping
- CSRF protection via CSRF tokens on forms

## Scalability & Performance

**Current Optimizations:**
- Restaurant list API cached for 30 seconds
- Pagination on large datasets
- Lazy loading of menu items
- Image optimization and compression

**Future Improvements:**
- Redis caching layer for frequently accessed data
- Database indexing on location queries
- CDN for image delivery
- Microservices architecture (separate auth, notifications, payments)
- Elasticsearch for advanced search
- Elasticsearch for advanced search
- Message queue (Celery) for async tasks (email, SMS)
- Load balancing for multiple API servers

## File Structure

```
Liya_Bites_1/
├── backend/
│   ├── restaurant_platform/   # Django project settings
│   ├── core/                  # Main app (models, views, serializers)
│   ├── manage.py
│   ├── requirements.txt
│   └── db.sqlite3
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable React components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API calls, geolocation, WebSocket
│   │   ├── store/            # Zustand state management
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/                      # Documentation (this folder)
└── README.md
```

## Development Workflow

1. **Start Backend:**
   ```
   cd backend
   python manage.py runserver
   ```
   API runs on http://localhost:8000

2. **Start Frontend:**
   ```
   cd frontend
   npm run dev
   ```
   App runs on http://localhost:5173

3. **Database Migrations:**
   ```
   python manage.py migrate
   ```

4. **Create Admin User:**
   ```
   python manage.py createsuperuser
   ```

5. **Access:**
   - Frontend: http://localhost:5173
   - API: http://localhost:8000/api/
   - Admin: http://localhost:8000/admin/

## Common Issues & Solutions

**Offers not showing:**
- Check offer valid_from <= NOW() and NOW() <= valid_to
- Run: `python manage.py update_offer_dates`

**Images not loading:**
- Ensure backend serves media files (DEBUG=True in dev)
- Check image path in database matches file location

**WebSocket chat not working:**
- Ensure Django Channels configured correctly
- Check WebSocket connection in browser DevTools
- Verify consumer routing in core/routing.py

**Location search not working:**
- Nominatim API requires internet connection
- Check rate limiting (max 1 request/second)
- Verify address format ("City, Country")

**Authentication failing:**
- Clear localStorage (previous tokens may be expired)
- Check CORS settings allow frontend domain
- Verify SECRET_KEY in settings.py is set
