# Liya Bites — Frontend Setup

## Tech Stack
- React 18 + Vite
- TailwindCSS
- React Router v6
- Axios
- Zustand (state management)
- WebSocket (real-time chat)

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env` and update values:
```bash
cp .env.example .env
```

### 3. Run Dev Server
```bash
npm run dev
```
App will be available at `http://localhost:3000`

### 4. Build for Production
```bash
npm run build
npm run preview
```

## Features Implemented

### ✅ Components
- RestaurantCard — displays restaurant info with distance
- MenuItem — menu item card with like button and add to cart
- LikeButton — reusable like/heart button
- SortDropdown — sort restaurants by distance/rating/popularity
- Cart — cart summary with quantity controls
- ChatBox — WebSocket-powered chat with real-time messaging
- OfferBanner — styled discount/offer display

### ✅ Pages
- HomePage — GPS-based nearby restaurants, responsive grid
- MenuPage — restaurant menu with like functionality
- CartPage — cart management with quantity selectors
- PaymentPage — payment method selection with backend recommendation
- RecommendationsPage — popular items and active offers
- ChatPage — real-time WebSocket chat by room

### ✅ State Management (Zustand)
- `useAuthStore` — user and JWT token management
- `useCartStore` — cart items and restaurant selection
- `useUIStore` — loading and toast notifications
- `useLocationStore` — user GPS coordinates

### ✅ Services
- `api.js` — Axios client with interceptors for JWT auth, auto token refresh
- `geolocation.js` — HTML5 Geolocation API wrapper
- `websocket.js` — WebSocket connection manager for chat rooms

### ✅ Styling
- TailwindCSS v3 with custom utilities (buttons, cards, toasts)
- Responsive design: mobile-first approach
- Skeleton loaders for loading states
- Toast notifications for user feedback

## API Integration
All components connect to Django backend at `http://localhost:8000/api`:
- `/api/restaurants/` — list nearby restaurants
- `/api/menu/<restaurant_id>/` — get menu items
- `/api/like/<menu_item_id>/` — like a menu item
- `/api/order/` — create order
- `/api/payment/recommendation/` — get recommended payment method
- `/api/payment/create/` — process payment
- `/api/offers/active/` — get active offers
- `/api/food/recommendations/` — get recommended items
- `/api/chat/` — send/retrieve messages
- `/api/rooms/` — chat rooms management
- WebSocket: `ws://localhost:8000/ws/chat/<room_name>/`

## Token Management
JWT tokens from `/api/token/` are automatically:
- Stored in localStorage
- Attached to all API requests
- Refreshed on 401 response

## Next Steps
- Integrate Razorpay checkout form in PaymentPage
- Add user registration and login pages
- Add order tracking page
- Implement restaurant admin dashboard
- Add more sophisticated recommendation algorithm
- Add unit and integration tests

## Troubleshooting

### CORS Issues?
Vite dev server has a proxy configured to `/api` → `http://localhost:8000`. Make sure Django is running.

### WebSocket not connecting?
Check WebSocket URL in `.env` matches Django Channels setup (default `ws://localhost:8000`).

### Geolocation not working?
Browser must be HTTPS (or localhost) for geolocation to work. Check browser permissions.

## File Structure
```
frontend/
├── src/
│   ├── components/       — reusable React components
│   ├── pages/           — page/screen components
│   ├── services/        — API, WebSocket, geolocation
│   ├── store/           — Zustand stores
│   ├── App.jsx          — main app with routing
│   ├── main.jsx         — app entry point
│   └── index.css        — TailwindCSS directives
├── index.html           — HTML template
├── package.json         — dependencies
├── tailwind.config.js   — TailwindCSS config
├── postcss.config.js    — PostCSS config
├── vite.config.js       — Vite config with API proxy
└── .env.example         — environment variables template
```
