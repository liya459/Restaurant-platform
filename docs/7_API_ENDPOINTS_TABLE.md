# API Endpoints Quick Reference

## Authentication Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/register/` | None | Create new user account |
| POST | `/api/login/` | None | Login and get tokens |
| POST | `/api/token/refresh/` | None | Refresh access token |
| GET | `/api/user/profile/` | Yes | Get current user profile |
| PATCH | `/api/user/profile/` | Yes | Update user profile |

## Restaurant Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/restaurants/` | No | List restaurants by location (cached 30s) |
| GET | `/api/restaurants/{id}/` | No | Get restaurant details |
| POST | `/api/restaurants/` | Yes | Create new restaurant (owner) |
| PATCH | `/api/restaurants/{id}/` | Yes | Update restaurant (owner only) |
| GET | `/api/restaurants/{id}/reviews/` | No | Get restaurant reviews |

## Menu Item Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/menu/{restaurant_id}/` | No | List menu items |
| GET | `/api/menu/{restaurant_id}/{item_id}/` | No | Get menu item details |
| POST | `/api/owner/{restaurant_id}/menu/` | Yes | Create menu item (owner) |
| PATCH | `/api/owner/{restaurant_id}/menu/{item_id}/` | Yes | Update menu item (owner) |
| DELETE | `/api/owner/{restaurant_id}/menu/{item_id}/` | Yes | Delete menu item (owner) |

## Offer Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/offers/active/` | No | List active offers (filtered by date) |
| GET | `/api/offers/` | No | List all offers |
| POST | `/api/owner/{restaurant_id}/offers/` | Yes | Create offer (owner) |
| PATCH | `/api/owner/{restaurant_id}/offers/{offer_id}/` | Yes | Update offer (owner) |
| DELETE | `/api/owner/{restaurant_id}/offers/{offer_id}/` | Yes | Delete offer (owner) |

## Order Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/order/` | Yes | Create new order |
| GET | `/api/order/my-orders/` | Yes | Get user's order history |
| GET | `/api/order/{id}/` | Yes | Get order details (customer or owner) |
| PATCH | `/api/order/{id}/` | Yes | Update order (customer can cancel) |
| PATCH | `/api/owner/{restaurant_id}/orders/{order_id}/` | Yes | Update order status (owner) |
| GET | `/api/owner/{restaurant_id}/orders/` | Yes | Get restaurant's orders (owner) |

## Chat Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| WS | `/ws/chat/{room_id}/` | Yes | WebSocket real-time chat |
| GET | `/api/chat/{room_id}/history/` | Yes | Get chat message history |
| POST | `/api/chat/create-room/` | Yes | Create chat room between customer and restaurant |

## Review Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/reviews/` | No | List all reviews |
| POST | `/api/review/` | Yes | Create review for restaurant or item |
| PATCH | `/api/review/{id}/` | Yes | Update review (author only) |
| DELETE | `/api/review/{id}/` | Yes | Delete review (author only) |

## Complaint Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/complaint/` | Yes | File complaint |
| GET | `/api/complaint/my-complaints/` | Yes | Get user's complaints |
| GET | `/api/complaint/{id}/` | Yes | Get complaint details |

## Admin Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/admin/restaurants/` | Admin | List all restaurants with verification status |
| PATCH | `/api/admin/restaurants/{id}/verify/` | Admin | Verify/unverify restaurant |
| GET | `/api/admin/orders/` | Admin | List all orders on platform |
| GET | `/api/admin/complaints/` | Admin | List all complaints |
| PATCH | `/api/admin/complaints/{id}/` | Admin | Update complaint status and resolution |
| GET | `/api/admin/reviews/` | Admin | List all reviews for moderation |
| PATCH | `/api/admin/reviews/{id}/` | Admin | Flag or remove inappropriate review |
| GET | `/api/admin/analytics/` | Admin | Get platform analytics and statistics |
| GET | `/api/admin/users/` | Admin | List all users |

## Payment Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/api/payment/create/` | Yes | Create payment for order |
| GET | `/api/payment/{payment_id}/` | Yes | Get payment status |
| POST | `/api/payment/webhook/` | Webhook | Handle payment callback (Stripe/Razorpay) |

## Notification Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/notifications/` | Yes | Get user notifications |
| PATCH | `/api/notifications/{id}/` | Yes | Mark notification as read |
| DELETE | `/api/notifications/{id}/` | Yes | Delete notification |

## Owner Dashboard Endpoints

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| GET | `/api/owner/{restaurant_id}/` | Owner | Get restaurant dashboard data |
| GET | `/api/owner/{restaurant_id}/statistics/` | Owner | Get restaurant sales stats |
| GET | `/api/owner/{restaurant_id}/orders/` | Owner | Get incoming orders |
| GET | `/api/owner/{restaurant_id}/menu/` | Owner | Get restaurant menu |
| POST | `/api/owner/{restaurant_id}/menu/` | Owner | Add menu item |
| GET | `/api/owner/{restaurant_id}/offers/` | Owner | Get restaurant offers |
| POST | `/api/owner/{restaurant_id}/offers/` | Owner | Create offer |

## Query Parameters Reference

### Common Pagination
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

### Sorting
- `sort` - Sort field: distance, rating, price_asc, price_desc, newest
- `order` - Order: asc, desc (default: asc)

### Filtering
- `search` - Search text
- `category` - Filter by category
- `status` - Filter by status (for orders)
- `verified` - Filter by verification status (for restaurants)

### Location
- `lat` - Latitude (required for restaurant search)
- `lon` - Longitude (required for restaurant search)
- `radius_km` - Search radius in kilometers (default: 20)

### Dates
- `date_from` - Filter from date (ISO format: 2024-11-16)
- `date_to` - Filter to date (ISO format: 2024-11-16)

## Response Codes Summary

| Code | Meaning | Common Causes |
|------|---------|----------------|
| 200 | OK | Successful GET request |
| 201 | Created | Successful POST request |
| 204 | No Content | Successful DELETE request |
| 400 | Bad Request | Invalid input, missing fields |
| 401 | Unauthorized | Missing or expired token |
| 403 | Forbidden | No permission to access resource |
| 404 | Not Found | Resource doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

## Example Request Patterns

### GET Request (List with filtering)
```bash
curl "http://localhost:8000/api/restaurants/?lat=21.5541&lon=39.1648&radius_km=20&page=1&limit=10" \
  -H "Accept: application/json"
```

### POST Request (Create resource)
```bash
curl -X POST http://localhost:8000/api/order/ \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"restaurant": 1, "items": [...]}'
```

### PATCH Request (Update resource)
```bash
curl -X PATCH http://localhost:8000/api/owner/1/menu/1/ \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"price": "19.99"}'
```

### DELETE Request (Remove resource)
```bash
curl -X DELETE http://localhost:8000/api/owner/1/menu/1/ \
  -H "Authorization: Bearer {token}"
```

### WebSocket Connection
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/chat/1/');
ws.onopen = () => console.log('Connected');
ws.onmessage = (event) => console.log('Message:', event.data);
```

## API Versioning

Current API version: v1 (implied in all endpoints)

Future versions will use: `/api/v2/`, `/api/v3/` (backward compatible)

## Rate Limits

- **General API**: 100 requests per minute per IP
- **Authentication**: 5 attempts per minute per IP
- **Order creation**: 10 per minute per user
- **Chat messages**: 30 per minute per user
- **File uploads**: 5 per minute per user
- **WebSocket**: 1 connection per user (auto-disconnect on second connection)

Remaining rate limits shown in response headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1700149200
```

## Caching Headers

Responses include cache directives:

```
Cache-Control: max-age=30, public
ETag: "abc123def456"
Last-Modified: Mon, 16 Nov 2024 10:00:00 GMT
```

Client should cache responses according to these headers to reduce server load.

## CORS Headers (Development)

```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

## API Documentation

- Interactive API docs: http://localhost:8000/api/docs/ (Swagger UI)
- Alternative docs: http://localhost:8000/api/redoc/ (ReDoc)
- OpenAPI schema: http://localhost:8000/api/schema/
