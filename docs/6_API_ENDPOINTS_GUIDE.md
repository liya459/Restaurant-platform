# API Endpoints Guide

## Base URL

```
Development: http://localhost:8000/api/
Production: https://api.liyabites.com/api/
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer {access_token}
```

### Obtaining Tokens

**Register New User:**
```bash
curl -X POST http://localhost:8000/api/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "secure_password_123",
    "phone": "+966501234567"
  }'
```

Response:
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "message": "User created successfully"
}
```

**Login:**
```bash
curl -X POST http://localhost:8000/api/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "secure_password_123"
  }'
```

Response:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

**Refresh Access Token:**
```bash
curl -X POST http://localhost:8000/api/token/refresh/ \
  -H "Content-Type: application/json" \
  -d '{
    "refresh": "{refresh_token}"
  }'
```

Response:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

## Restaurant Endpoints

### List Restaurants (with location filtering)

```
GET /api/restaurants/
```

Query Parameters:
- `lat` (float, required) - User latitude
- `lon` (float, required) - User longitude
- `radius_km` (int, optional, default=20) - Search radius in kilometers
- `page` (int, optional, default=1) - Page number
- `limit` (int, optional, default=10) - Items per page
- `sort` (string, optional, default=distance) - Sort by: distance, rating, name

**Example:**
```bash
curl "http://localhost:8000/api/restaurants/?lat=21.5541&lon=39.1648&radius_km=20&page=1&limit=10&sort=distance"
```

Response:
```json
{
  "count": 45,
  "next": "http://localhost:8000/api/restaurants/?page=2&...",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Al Baik",
      "owner": 1,
      "cuisine": ["Seafood", "Arabic"],
      "rating": 4.8,
      "reviews_count": 234,
      "distance_km": 1.2,
      "delivery_time_minutes": 30,
      "image": "http://localhost:8000/media/restaurants/albaik.jpg",
      "verified": true
    },
    ...
  ]
}
```

**Note:** This endpoint is cached for 30 seconds for performance.

### Get Restaurant Details

```
GET /api/restaurants/{restaurant_id}/
```

**Example:**
```bash
curl http://localhost:8000/api/restaurants/1/
```

Response:
```json
{
  "id": 1,
  "name": "Al Baik",
  "owner": 1,
  "cuisine": ["Seafood", "Arabic"],
  "rating": 4.8,
  "reviews_count": 234,
  "description": "Best seafood in Mecca",
  "phone": "+966551234567",
  "address": "King Abdulaziz Road, Mecca",
  "latitude": "21.5541",
  "longitude": "39.1648",
  "delivery_time_minutes": 30,
  "minimum_order_value": 15,
  "image": "http://localhost:8000/media/restaurants/albaik.jpg",
  "verified": true,
  "created_at": "2024-01-15T10:30:00Z"
}
```

### Create Restaurant (Owner)

```
POST /api/restaurants/
```

**Requires:** Authentication, owner permissions

**Example:**
```bash
curl -X POST http://localhost:8000/api/restaurants/ \
  -H "Authorization: Bearer {access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Restaurant",
    "cuisine": ["Italian", "Pasta"],
    "description": "Authentic Italian cuisine",
    "phone": "+966501234567",
    "address": "Downtown Mecca",
    "latitude": "21.5541",
    "longitude": "39.1648",
    "delivery_time_minutes": 40,
    "minimum_order_value": 20,
    "image": null
  }'
```

Response:
```json
{
  "id": 2,
  "name": "My Restaurant",
  "owner": 2,
  "verified": false,
  "created_at": "2024-11-16T14:20:00Z",
  ...
}
```

## Menu Endpoints

### List Menu Items

```
GET /api/menu/{restaurant_id}/
```

Query Parameters:
- `category` (string, optional) - Filter by category
- `sort` (string, optional) - Sort by: price_asc, price_desc, rating, newest
- `search` (string, optional) - Search by item name

**Example:**
```bash
curl "http://localhost:8000/api/menu/1/?sort=price_asc"
```

Response:
```json
{
  "count": 25,
  "results": [
    {
      "id": 1,
      "name": "Grilled Fish",
      "category": "Main Course",
      "description": "Fresh grilled fish with lemon",
      "price": "18.99",
      "image": "http://localhost:8000/media/menu_items/fish.jpg",
      "rating": 4.7,
      "reviews_count": 45,
      "available": true
    },
    ...
  ]
}
```

### Get Menu Item Details

```
GET /api/menu/{restaurant_id}/{item_id}/
```

**Example:**
```bash
curl http://localhost:8000/api/menu/1/1/
```

Response:
```json
{
  "id": 1,
  "name": "Grilled Fish",
  "category": "Main Course",
  "description": "Fresh grilled fish with lemon",
  "price": "18.99",
  "image": "http://localhost:8000/media/menu_items/fish.jpg",
  "rating": 4.7,
  "reviews_count": 45,
  "available": true,
  "preparation_time_minutes": 15,
  "spice_level": "mild",
  "reviews": [
    {
      "id": 1,
      "user": "ahmed_m",
      "rating": 5,
      "comment": "Excellent quality and taste",
      "created_at": "2024-11-10T08:30:00Z"
    }
  ]
}
```

### Create Menu Item (Owner)

```
POST /api/owner/{restaurant_id}/menu/
```

**Requires:** Authentication, owner of restaurant

**Note:** Upload with multipart/form-data for image

**Example:**
```bash
curl -X POST http://localhost:8000/api/owner/1/menu/ \
  -H "Authorization: Bearer {access_token}" \
  -F "name=Biryani Rice" \
  -F "category=Rice Dishes" \
  -F "description=Fragrant basmati rice with spices" \
  -F "price=14.99" \
  -F "image=@/path/to/biryani.jpg"
```

Response:
```json
{
  "id": 26,
  "name": "Biryani Rice",
  "category": "Rice Dishes",
  "price": "14.99",
  "image": "http://localhost:8000/media/menu_items/biryani.jpg",
  "created_at": "2024-11-16T15:00:00Z"
}
```

### Update Menu Item (Owner)

```
PATCH /api/owner/{restaurant_id}/menu/{item_id}/
```

**Example:**
```bash
curl -X PATCH http://localhost:8000/api/owner/1/menu/1/ \
  -H "Authorization: Bearer {access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "price": "19.99",
    "available": true
  }'
```

### Delete Menu Item (Owner)

```
DELETE /api/owner/{restaurant_id}/menu/{item_id}/
```

**Example:**
```bash
curl -X DELETE http://localhost:8000/api/owner/1/menu/1/ \
  -H "Authorization: Bearer {access_token}"
```

Response:
```json
{
  "message": "Menu item deleted successfully"
}
```

## Offer Endpoints

### List Active Offers

```
GET /api/offers/active/
```

Query Parameters:
- `page` (int, optional) - Page number
- `limit` (int, optional) - Items per page

**Example:**
```bash
curl http://localhost:8000/api/offers/active/
```

Response:
```json
{
  "count": 12,
  "results": [
    {
      "id": 1,
      "restaurant": 1,
      "restaurant_name": "Al Baik",
      "title": "50% off on orders above 50 SR",
      "description": "Limited time offer",
      "image": "http://localhost:8000/media/offers/50off.jpg",
      "discount_percentage": 50,
      "valid_from": "2024-11-16T00:00:00Z",
      "valid_to": "2024-12-31T23:59:59Z",
      "time_remaining": "45 days"
    },
    ...
  ]
}
```

**Note:** Only offers where valid_from <= NOW() <= valid_to are returned. Auto-refreshes daily.

### Create Offer (Owner)

```
POST /api/owner/{restaurant_id}/offers/
```

**Requires:** Authentication, owner of restaurant

**Example:**
```bash
curl -X POST http://localhost:8000/api/owner/1/offers/ \
  -H "Authorization: Bearer {access_token}" \
  -F "title=Buy 1 Get 1" \
  -F "description=On selected items" \
  -F "image=@/path/to/offer.jpg" \
  -F "discount_percentage=100"
```

Response:
```json
{
  "id": 15,
  "title": "Buy 1 Get 1",
  "valid_from": "2024-11-16T00:00:00Z",
  "valid_to": "2024-12-31T23:59:59Z",
  "created_at": "2024-11-16T15:30:00Z"
}
```

**Note:** Dates default to: from=today, to=Dec 31 of current year

## Order Endpoints

### Create Order

```
POST /api/order/
```

**Requires:** Authentication

**Body:**
```json
{
  "restaurant": 1,
  "items": [
    {
      "menu_item": 1,
      "quantity": 2
    },
    {
      "menu_item": 5,
      "quantity": 1
    }
  ],
  "delivery_address": "123 Main Street, Apt 4B, Mecca",
  "notes": "No onions please"
}
```

**Example:**
```bash
curl -X POST http://localhost:8000/api/order/ \
  -H "Authorization: Bearer {access_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "restaurant": 1,
    "items": [{"menu_item": 1, "quantity": 2}],
    "delivery_address": "123 Main St, Mecca",
    "notes": "No onions"
  }'
```

Response:
```json
{
  "id": 101,
  "restaurant": 1,
  "customer": 1,
  "status": "pending",
  "total": 45.99,
  "items": [
    {
      "id": 201,
      "menu_item_name": "Grilled Fish",
      "quantity": 2,
      "unit_price": "18.99",
      "subtotal": "37.98"
    }
  ],
  "delivery_address": "123 Main St, Mecca",
  "notes": "No onions",
  "created_at": "2024-11-16T16:00:00Z"
}
```

### List User's Orders

```
GET /api/order/my-orders/
```

**Requires:** Authentication

**Example:**
```bash
curl http://localhost:8000/api/order/my-orders/ \
  -H "Authorization: Bearer {access_token}"
```

Response:
```json
{
  "count": 15,
  "results": [
    {
      "id": 101,
      "restaurant_name": "Al Baik",
      "status": "delivered",
      "total": 45.99,
      "created_at": "2024-11-16T16:00:00Z"
    },
    ...
  ]
}
```

### Get Order Details

```
GET /api/order/{order_id}/
```

**Requires:** Authentication (must be order customer or restaurant owner)

**Example:**
```bash
curl http://localhost:8000/api/order/101/ \
  -H "Authorization: Bearer {access_token}"
```

Response:
```json
{
  "id": 101,
  "restaurant": 1,
  "restaurant_name": "Al Baik",
  "customer": 1,
  "customer_name": "John Doe",
  "status": "preparing",
  "total": 45.99,
  "items": [
    {
      "menu_item_name": "Grilled Fish",
      "quantity": 2,
      "unit_price": "18.99"
    }
  ],
  "delivery_address": "123 Main St, Mecca",
  "notes": "No onions",
  "estimated_delivery": "2024-11-16T16:35:00Z",
  "created_at": "2024-11-16T16:00:00Z"
}
```

### Update Order Status (Owner)

```
PATCH /api/owner/{restaurant_id}/orders/{order_id}/
```

**Requires:** Authentication, owner of restaurant

**Body:**
```json
{
  "status": "confirmed"
}
```

Valid status values: pending, confirmed, preparing, delivered, cancelled

**Example:**
```bash
curl -X PATCH http://localhost:8000/api/owner/1/orders/101/ \
  -H "Authorization: Bearer {access_token}" \
  -H "Content-Type: application/json" \
  -d '{"status": "preparing"}'
```

Response:
```json
{
  "id": 101,
  "status": "preparing",
  "updated_at": "2024-11-16T16:10:00Z"
}
```

## Chat Endpoints

### WebSocket Connection

```
WebSocket /ws/chat/{room_id}/
```

**Connection:**
```javascript
const socket = new WebSocket(
  'ws://localhost:8000/ws/chat/1/'
);

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Message:', data.message, 'From:', data.user);
};
```

**Send Message:**
```javascript
socket.send(JSON.stringify({
  type: 'chat_message',
  message: 'How soon will my order arrive?'
}));
```

**Receive Message:**
```json
{
  "type": "chat_message",
  "message": "Your order is being prepared, 10 mins left",
  "user": "al_baik_owner",
  "timestamp": "2024-11-16T16:15:00Z"
}
```

### Chat History (REST)

```
GET /api/chat/{room_id}/history/
```

**Example:**
```bash
curl http://localhost:8000/api/chat/1/history/ \
  -H "Authorization: Bearer {access_token}"
```

Response:
```json
{
  "messages": [
    {
      "id": 1,
      "user": "john_doe",
      "message": "Hello, when will my order arrive?",
      "timestamp": "2024-11-16T16:05:00Z"
    },
    {
      "id": 2,
      "user": "al_baik_owner",
      "message": "About 20 minutes, thanks for ordering!",
      "timestamp": "2024-11-16T16:06:00Z"
    }
  ]
}
```

## Admin Endpoints

### List All Restaurants (Admin)

```
GET /api/admin/restaurants/
```

**Requires:** Admin authentication

**Example:**
```bash
curl http://localhost:8000/api/admin/restaurants/ \
  -H "Authorization: Bearer {admin_token}"
```

### Verify Restaurant (Admin)

```
PATCH /api/admin/restaurants/{restaurant_id}/verify/
```

**Requires:** Admin authentication

**Example:**
```bash
curl -X PATCH http://localhost:8000/api/admin/restaurants/1/verify/ \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "verified": true
  }'
```

### List All Orders (Admin)

```
GET /api/admin/orders/
```

**Query Parameters:**
- `status` - Filter by order status
- `date_from` - Filter from date
- `date_to` - Filter to date

**Example:**
```bash
curl "http://localhost:8000/api/admin/orders/?status=delivered" \
  -H "Authorization: Bearer {admin_token}"
```

### Get System Analytics (Admin)

```
GET /api/admin/analytics/
```

**Example:**
```bash
curl http://localhost:8000/api/admin/analytics/ \
  -H "Authorization: Bearer {admin_token}"
```

Response:
```json
{
  "total_restaurants": 45,
  "verified_restaurants": 32,
  "total_orders": 1234,
  "total_revenue": 15678.50,
  "active_users": 3421,
  "average_order_value": 12.72
}
```

## Error Responses

All errors follow this format:

```json
{
  "detail": "Error message",
  "error_code": "ERROR_CODE",
  "status_code": 400
}
```

### Common Error Codes

| Status | Code | Message |
|--------|------|---------|
| 400 | VALIDATION_ERROR | Invalid input data |
| 401 | UNAUTHORIZED | Missing or invalid token |
| 403 | FORBIDDEN | No permission to access resource |
| 404 | NOT_FOUND | Resource does not exist |
| 429 | RATE_LIMITED | Too many requests, try again later |
| 500 | INTERNAL_ERROR | Server error, contact support |

### Example Error Response

```json
{
  "detail": "This field may not be blank.",
  "error_code": "VALIDATION_ERROR",
  "status_code": 400
}
```

## Rate Limiting

- Authentication endpoints: 5 requests per minute per IP
- Order creation: 10 requests per minute per user
- Chat messages: 30 messages per minute per user
- Nominatim geocoding: 1 request per second (handled by frontend)

## Pagination

All list endpoints use pagination:

```
GET /api/restaurants/?page=1&limit=10
```

Response includes:
```json
{
  "count": 450,
  "next": "...&page=2",
  "previous": null,
  "results": [...]
}
```

## Caching

- Restaurant list: 30 seconds cache (invalidated on changes)
- Menu items: 5 minutes cache
- Offers: No cache (real-time due to validity dates)
- Chat: No cache (real-time WebSocket)

## CORS Configuration

Allowed origins (development):
- http://localhost:5173
- http://localhost:3000

Allowed methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Allowed headers: Content-Type, Authorization
