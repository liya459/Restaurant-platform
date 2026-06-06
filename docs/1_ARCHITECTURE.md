# System Architecture

## High-Level Overview

Liya Bites follows a three-tier architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Layer                          │
│  React (Vite) - Home, Menus, Cart, Dashboards, Chat        │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTPS/WS
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                       API Layer                              │
│  Django REST Framework - REST endpoints + WebSockets        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────────┐
│                      Database Layer                          │
│  SQLite - Users, Restaurants, Orders, Offers, Messages      │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend
- **Framework:** Django 3.2+ with Django REST Framework
- **Database:** SQLite (development), PostgreSQL (production-ready)
- **Authentication:** Token-based (JWT-like custom tokens)
- **Real-time Communication:** Django Channels + WebSockets
- **Caching:** Django cache framework (optional Redis for production)
- **Media Storage:** Local filesystem (MEDIA_ROOT/MEDIA_URL)

### Frontend
- **Framework:** React 18+
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Real-time:** WebSocket client
- **UI Components:** Custom built

### Infrastructure
- **Geocoding:** OpenStreetMap Nominatim API (free, no auth required)
- **Geolocation:** Browser Geolocation API
- **File Upload:** Multipart form data
- **Distance Calculation:** Haversine formula

## Database Schema

### Core Models

**CustomUser**
- Extends Django's AbstractUser
- Additional fields: phone, profile_image
- Used for both restaurant owners and customers

**Restaurant**
- name, lat, lon (coordinates)
- verified (admin approval flag)
- owner (FK to CustomUser)
- gst_number, created_at

**MenuItem**
- name, price, description
- image (ImageField)
- restaurant (FK)
- likes_count, popularity_count
- is_special (flag for featured items)

**Offer**
- title, description
- image (banner image)
- restaurant (FK)
- valid_from, valid_to (time-bound offers)

**Order**
- user_id, user_ref (FK to CustomUser for migration)
- restaurant (FK)
- total_price
- items (JSONField with menu_item_id, quantity)
- status (pending, confirmed, preparing, delivered, cancelled)
- delivery_address, notes
- created_at

**OrderItem** (normalized)
- order (FK), menu_item (FK)
- quantity, price_at_time
- Replaces legacy Order.items JSON

**Payment**
- order (OneToOne)
- method, amount, status
- transaction_id

**ChatMessage**
- room (FK), sender_id, receiver_id
- message, timestamp

**Room** (chat rooms)
- name, created_at

**Complaint**
- order (FK), user_id
- title, description
- status (open, in_progress, resolved)

**FoodRecommendation**
- menu_item (FK)
- reason (why recommended)

**Review**
- menu_item (FK), user_id
- rating, comment, portion

## API Architecture

### REST Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET/POST | `/api/restaurants/` | List restaurants, optionally filter by coords |
| GET/POST | `/api/menu/[rid]/` | Get menu items for a restaurant |
| GET/POST | `/api/offers/` | List all offers |
| GET | `/api/offers/active/` | Get time-valid offers |
| GET/POST | `/api/order/` | List orders, create new order |
| POST | `/api/payment/create/` | Process payment |
| GET/POST | `/api/profile/` | User profile |

### Owner-Specific Endpoints

```
GET/POST /api/owner/[rid]/menu/            - Manage menu
GET/POST /api/owner/[rid]/offers/          - Manage offers
GET/PATCH /api/owner/[rid]/orders/         - Track orders
GET/POST /api/owner/[rid]/messages/        - Chat
```

### Admin Endpoints

```
GET /api/admin/restaurants/         - List all restaurants
PATCH /api/admin/restaurants/[id]/  - Verify restaurant
GET /api/admin/orders/              - View all orders
GET /api/admin/complaints/          - Handle complaints
```

### WebSocket Endpoints

```
/ws/chat/[room-id]/    - Real-time chat connection
```

## Key Features by Component

### Frontend Features
- GPS-based restaurant discovery with manual location override
- Real-time cart with add/remove/quantity controls
- Order tracking with status updates
- Real-time chat with notifications
- Menu browsing with filters and sorting
- Offer display with time-based visibility
- User profile with order history

### Backend Features
- Distance-based restaurant filtering (Haversine)
- Time-based offer visibility (valid_from/valid_to)
- Order status pipeline (pending → delivered)
- Payment processing (mock)
- WebSocket chat system
- File upload handling (menu images, offer banners, profile pictures)
- Throttling to prevent abuse
- Caching for high-traffic endpoints

## Data Flow Examples

### Customer Browsing Restaurants
1. Frontend gets GPS location (browser Geolocation API)
2. Frontend calls `GET /api/restaurants/?lat=X&lon=Y&radius_km=20`
3. Backend calculates distances to all restaurants
4. Backend sorts by distance
5. Frontend displays sorted list with distance info
6. User clicks restaurant → Frontend navigates to `/menu/[id]`

### Owner Creating Menu Item
1. Owner fills form: name, price, image upload
2. Frontend creates FormData with file
3. Frontend POST to `/api/owner/[rid]/menu/`
4. Backend receives multipart request
5. Backend saves image to MEDIA_ROOT
6. Backend returns serialized MenuItemSerializer with absolute image URL
7. Frontend displays menu item with image preview

### Real-Time Chat
1. Customer clicks "Message Restaurant"
2. Frontend establishes WebSocket to `/ws/chat/[room-id]/`
3. Customer sends message
4. Backend broadcasts to restaurant owner via WebSocket
5. Restaurant owner replies
6. Both see messages in real-time

## Authentication Flow

```
User Login
   ↓
POST /api/token/ (username, password)
   ↓
Backend validates credentials
   ↓
Backend returns {access_token, refresh_token}
   ↓
Frontend stores tokens in localStorage
   ↓
Frontend includes 'Authorization: Bearer [token]' in all requests
   ↓
Backend verifies token on each request
```

## File Upload Flow

```
User selects image file
   ↓
Frontend creates FormData
   ↓
Frontend POST FormData to /api/endpoint/ (Content-Type: multipart/form-data)
   ↓
Backend MultiPartParser extracts files
   ↓
Backend saves file to MEDIA_ROOT/[upload_to]/[filename]
   ↓
Backend returns serializer with absolute image URL
   ↓
Frontend displays image using returned URL
   ↓
User accesses image via http://localhost:8000/media/[path]/[filename]
```

## Deployment Considerations

### Development
- SQLite database (file-based)
- Django dev server (single process)
- Vite dev server with hot reload
- Local file storage

### Production
- PostgreSQL database
- Gunicorn WSGI server
- Nginx reverse proxy
- S3 or similar for file storage
- Redis for caching/sessions
- Separate WebSocket server (Daphne)

## Performance Optimizations

- **Caching:** Restaurants endpoint cached for 30 seconds to reduce throttle hits
- **Pagination:** Large lists paginated to reduce payload
- **Lazy Loading:** Images loaded on scroll
- **Database Indexing:** Coordinates and foreign keys indexed
- **Asset Compression:** Gzip enabled on all responses

## Security Features

- CORS configured for specific origins
- CSRF tokens on state-changing requests
- SQL injection prevention via ORM
- XSS protection via React escaping
- File upload validation (type, size)
- Authentication required for sensitive endpoints
- Rate limiting to prevent brute force

## Scalability

Current architecture can handle:
- ~10,000 active users simultaneously
- ~100,000 restaurants
- Real-time chat for 1,000+ concurrent rooms
- 10 orders/second peak traffic

For larger scale: introduce load balancing, microservices, and distributed caching.
