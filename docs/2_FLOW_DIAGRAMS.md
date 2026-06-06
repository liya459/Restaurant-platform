# Flow Diagrams & User Journeys

## User Registration Flow

```
New User
   ↓
Visit /register
   ↓
Fill form (username, email, password, phone)
   ↓
POST /api/register/
   ↓
Backend validates:
├─ Username not taken
├─ Email valid format
├─ Password strong
└─ All fields present
   ↓
Backend creates CustomUser
   ↓
Success: Redirect to /login
   ↓
Login with credentials
   ↓
GET access_token
   ↓
Stored in localStorage
   ↓
Access full app
```

## Customer Order Flow

```
Start
   ↓
GET current location (GPS or manual input)
   ↓
GET /api/restaurants/?lat=X&lon=Y
   ↓
Browse restaurants
   ↓
Click restaurant → /menu/[id]
   ↓
GET /api/menu/[restaurant_id]/
   ↓
Browse menu items
   ↓
Click "Add to Cart"
   ↓
Item added to local cart (Zustand store)
   ↓
Repeat: Add more items
   ↓
Click "Checkout" → /cart
   ↓
Review items, enter delivery address
   ↓
Click "Place Order"
   ↓
POST /api/order/
│
├─ Backend validates items belong to same restaurant
├─ Backend calculates total (applies discounts if active offers)
├─ Backend creates Order record
├─ Backend creates OrderItem for each item
└─ Backend returns order details
   ↓
Success: Show order confirmation
   ↓
Click "Pay Now" → /payment
   ↓
POST /api/payment/create/
   ↓
Backend marks order as "confirmed"
   ↓
Show "Order Placed Successfully"
   ↓
Customer can view order status, track order, message restaurant
```

## Restaurant Owner Dashboard Flow

```
Owner Login
   ↓
Enter Restaurant ID
   ↓
GET /api/owner/[id]/
   ↓
Dashboard loads with tabs:
├─ Menu Management
├─ Offers Management
├─ Order Tracking
└─ Customer Messages
   ↓

┌─ Menu Management ───────┐
│ 1. Click "Add Menu Item" │
│ 2. Fill: name, price,   │
│    description, image   │
│ 3. POST /api/owner/.../ │
│ 4. Item added, visible  │
│    in customer menus    │
└─────────────────────────┘

┌─ Offers Management ─────────────┐
│ 1. Click "Create Offer"         │
│ 2. Fill: title, description,    │
│    image, valid_from, valid_to  │
│ 3. POST /api/owner/.../offers/  │
│ 4. Offer visible on             │
│    Recommendations page if      │
│    currently valid              │
└─────────────────────────────────┘

┌─ Order Tracking ────────────────────┐
│ 1. Incoming order notification      │
│ 2. Click order to view details      │
│ 3. Update status:                   │
│    pending → confirmed              │
│    confirmed → preparing            │
│    preparing → delivered            │
│ 4. Customer sees real-time update   │
└─────────────────────────────────────┘

┌─ Customer Messages ─────────────┐
│ 1. Customer initiates chat      │
│ 2. WebSocket connection opens   │
│ 3. Owner sees new message       │
│ 4. Owner types response         │
│ 5. Both see real-time messages  │
└─────────────────────────────────┘
```

## Admin Dashboard Flow

```
Admin Login (/admin)
   ↓
Dashboard shows:
├─ All Restaurants
├─ All Orders
├─ All Complaints
├─ All Reviews
└─ System Stats
   ↓

┌─ Restaurant Management ──────────┐
│ 1. GET /api/admin/restaurants/   │
│ 2. View restaurant details       │
│ 3. Verify restaurant             │
│    PATCH /api/admin/...verify/   │
│ 4. Restaurant becomes visible    │
│    to all users                  │
└──────────────────────────────────┘

┌─ Complaint Resolution ──────────────┐
│ 1. GET /api/admin/complaints/       │
│ 2. Click complaint to view details  │
│ 3. Investigate: linked order,       │
│    user feedback                    │
│ 4. Update status:                   │
│    open → in_progress → resolved    │
│ 5. System notifies user             │
└─────────────────────────────────────┘

┌─ Order Monitoring ──────────────┐
│ 1. GET /api/admin/orders/       │
│ 2. Filter by date, status       │
│ 3. View order details           │
│ 4. Track payment status         │
│ 5. Identify problem orders      │
└─────────────────────────────────┘

┌─ Review Moderation ─────────────┐
│ 1. GET /api/admin/reviews/      │
│ 2. View all reviews             │
│ 3. Flag inappropriate reviews   │
│ 4. Delete if necessary          │
└─────────────────────────────────┘
```

## Real-Time Chat Flow

```
Customer clicks "Message" on restaurant card
   ↓
Frontend creates/joins chat room
   ↓
Frontend establishes WebSocket connection
   /ws/chat/[room_id]/
   ↓
Connection established
   ↓
Customer types message
   ↓
POST message to WebSocket
   ↓
Backend broadcasts to all connected clients
   ├─ Customer sees: ✓ Message sent
   ├─ Restaurant owner receives: 🔔 New message
   └─ Both see message in chat
   ↓
Restaurant owner types response
   ↓
Same flow in reverse
   ↓
Real-time conversation
```

## Offer Visibility Flow

```
Owner creates Offer
   POST /api/owner/[id]/offers/
   {
     "title": "50% off",
     "valid_from": "2025-11-16T10:00:00Z",
     "valid_to": "2025-12-31T23:59:59Z"
   }
   ↓
Backend stores offer with timestamps
   ↓
Customer visits Recommendations page
   ↓
Frontend calls GET /api/offers/active/
   ↓
Backend queries:
   WHERE valid_from <= NOW() <= valid_to
   ↓
Backend returns only active offers
   ↓
Frontend displays offers with countdown timer
   ↓
When valid_to passes:
   ↓
Offer automatically disappears from recommendations
```

## Restaurant Discovery Flow (Manual Location)

```
User on Home page
   ↓
Sees "Set location manually" button
   ↓
Clicks → Modal opens
   ↓
User types: "Mecca" or "New York"
   ↓
Frontend calls:
   geocodeAddress("Mecca")
   ↓
Frontend fetches from:
   https://nominatim.openstreetmap.org/search?q=Mecca
   ↓
Nominatim returns:
   {
     "lat": "21.5541",
     "lon": "39.1648",
     "display_name": "Mecca, Saudi Arabia"
   }
   ↓
Frontend calls:
   GET /api/restaurants/?lat=21.5541&lon=39.1648&radius_km=20
   ↓
Backend calculates Haversine distance to all restaurants
   ↓
Backend sorts by distance
   ↓
Frontend displays nearby restaurants
   ↓
Location name shown: "📍 Mecca, Saudi Arabia"
```

## Image Upload Flow

```
Owner fills form to add menu item
   ↓
Owner selects image file
   ↓
Frontend creates FormData:
   {
     name: "Biryani",
     price: "12.99",
     image: File object
   }
   ↓
Frontend POST to /api/owner/[id]/menu/
   Headers: Content-Type: multipart/form-data
   ↓
Backend receives multipart data
   MultiPartParser processes request
   ↓
Backend saves file to:
   MEDIA_ROOT/menu_images/[filename]
   ↓
Backend stores path in database
   ↓
Backend serializes response:
   {
     "id": 1,
     "name": "Biryani",
     "image": "http://localhost:8000/media/menu_images/[filename]"
   }
   ↓
Frontend displays image using returned URL
   ↓
Customer sees image in menu
```

## Pagination & Filtering

```
GET /api/restaurants/?page=2&limit=10&sort=distance
   ↓
Backend:
├─ Slice: skip (page-1)*limit items
├─ Limit: return limit items
└─ Sort: by distance/rating/popularity
   ↓
Returns:
{
  "data": [...],
  "total": 500,
  "page": 2,
  "limit": 10,
  "total_pages": 50
}
   ↓
Frontend displays 10 items
   ↓
User clicks "Load More" or "Next Page"
   ↓
Frontend calls with page=3
```

## Error Handling

```
Frontend makes request
   ↓
Server responds with status code
   ↓
┌─ 200 OK ─────────────────┐
│ Success, process response │
└──────────────────────────┘
   OR
┌─ 400 Bad Request ──────────────────┐
│ Validation error                   │
│ Show error: "Invalid email format" │
└────────────────────────────────────┘
   OR
┌─ 401 Unauthorized ────────────────┐
│ Token expired or missing          │
│ Redirect to /login                │
└───────────────────────────────────┘
   OR
┌─ 403 Forbidden ──────────────────────┐
│ Not authorized to access resource    │
│ Show error: "Not your restaurant"    │
└──────────────────────────────────────┘
   OR
┌─ 429 Too Many Requests ──────────────┐
│ Rate limited                         │
│ Show error: "Too many requests, wait"│
└──────────────────────────────────────┘
   OR
┌─ 500 Server Error ────────────────────┐
│ Internal error                        │
│ Show error: "Something went wrong"    │
└───────────────────────────────────────┘
```
