# Liya Bites - Restaurant Delivery Platform

Full-stack restaurant discovery and delivery application with real-time order tracking and customer-restaurant communication.

## Quick Start

### What is Liya Bites?

Liya Bites is a complete restaurant delivery platform that:
- **For Customers:** Discover nearby restaurants, browse menus, place orders, track delivery, and chat with restaurants
- **For Owners:** Manage restaurant menus, offers, orders, and customer communications
- **For Admins:** Verify restaurants, manage complaints, and monitor platform analytics

### 5-Minute Setup

**1. Clone & Navigate**
```bash
cd Liya_Bites
```

**2. Start Backend**
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

**3. Start Frontend (new terminal)**
```bash
cd frontend
npm install
npm run dev
```

**4. Access App**
- Frontend: http://localhost:5173
- API: http://localhost:8000/api/
- Admin: http://localhost:8000/admin/

### Test Accounts

| Role | Username | Password |
|------|----------|----------|
| Customer | john_customer | password123 |
| Owner | albaik_owner | password123 |
| Admin | admin | admin123 |

## Core Features

### For Customers
- 📍 GPS-based restaurant discovery
- 🏘️ Manual location search via address/coordinates
- 🍽️ Browse menus with filters and sorting
- 🛒 Shopping cart with persistent storage
- 📦 Real-time order tracking
- 💬 Live chat with restaurants
- ⭐ Reviews and ratings
- 🎯 Personalized recommendations
- 🎁 Promotional offers and discounts

### For Restaurant Owners
- 📋 Menu management (add, edit, delete items)
- 🎯 Offer creation and management
- 📊 Order management with real-time notifications
- 💬 Customer messaging system
- 📈 Sales analytics and insights
- ⚙️ Restaurant settings and hours
- 💰 Revenue tracking

### For Admins
- ✅ Restaurant verification
- 📋 User management
- 🛡️ Complaint resolution
- 📊 Platform analytics
- 👀 Review moderation

## Technology Stack

**Frontend:**
- React 18 with Vite
- Tailwind CSS for styling
- Zustand for state management
- Axios for API communication
- WebSocket for real-time chat
- OpenStreetMap Nominatim for geocoding

**Backend:**
- Django 4.x REST Framework
- Django Channels for WebSocket
- SQLite database (production-ready for PostgreSQL)
- JWT authentication
- Image upload with Pillow

**Architecture:**
- RESTful API design
- Real-time WebSocket communication
- Location-based queries with Haversine distance
- Offer date-based filtering
- Permission-based access control

## File Structure

```
Liya_Bites/
├── backend/
│   ├── core/              # Main app (models, views, serializers)
│   ├── restaurant_platform/  # Django project settings
│   ├── manage.py
│   ├── requirements.txt
│   └── db.sqlite3
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API, geolocation, WebSocket
│   │   ├── store/        # Zustand state
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
├── docs/                  # Complete documentation (14 files)
└── README.md             # This file
```

## Key Documentation

**Start Here:** Read [docs/0_START_HERE.md](docs/0_START_HERE.md) for comprehensive setup and overview

| Document | Purpose | Audience |
|----------|---------|----------|
| [0_START_HERE.md](docs/0_START_HERE.md) | Quick start guide | Everyone |
| [1_ARCHITECTURE.md](docs/1_ARCHITECTURE.md) | Technical architecture | Developers |
| [2_FLOW_DIAGRAMS.md](docs/2_FLOW_DIAGRAMS.md) | User journeys & flows | Product/Design |
| [3_SYSTEM_SUMMARY.md](docs/3_SYSTEM_SUMMARY.md) | System overview | Project managers |
| [4_DESIGN_GUIDE.md](docs/4_DESIGN_GUIDE.md) | UI/UX standards | Designers |
| [5_IMPLEMENTATION_SUMMARY.md](docs/5_IMPLEMENTATION_SUMMARY.md) | Features implemented | Developers |
| [6_API_ENDPOINTS_GUIDE.md](docs/6_API_ENDPOINTS_GUIDE.md) | API documentation | Backend devs |
| [7_API_ENDPOINTS_TABLE.md](docs/7_API_ENDPOINTS_TABLE.md) | API quick reference | Developers |
| [8_DASHBOARD_ACCESS_GUIDE.md](docs/8_DASHBOARD_ACCESS_GUIDE.md) | Dashboard access | All users |
| [9_OWNER_DASHBOARD_GUIDE.md](docs/9_OWNER_DASHBOARD_GUIDE.md) | Owner features | Restaurant owners |
| [10_USER_MANUAL.md](docs/10_USER_MANUAL.md) | Customer guide | End users |
| [11_QUICK_REFERENCE.md](docs/11_QUICK_REFERENCE.md) | Quick lookup | Developers |
| [12_TROUBLESHOOTING_GUIDE.md](docs/12_TROUBLESHOOTING_GUIDE.md) | Problem solving | Support/Devs |
| [13_COMPLETE_DOCUMENTATION.md](docs/13_COMPLETE_DOCUMENTATION.md) | Documentation index | Reference |

## Getting Started

### Prerequisites
- Python 3.8+ with pip
- Node.js 16+ with npm
- Git

### Installation

**1. Backend Setup**
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser
```

**2. Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
python manage.py runserver
# Server runs on http://localhost:8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:5173
```

**Terminal 3 - Optional: Admin Panel**
```bash
# Access http://localhost:8000/admin/
# Login with superuser credentials created above
```

## Key Features Explained

### Location-Based Discovery
- Users allow GPS access or manually enter address
- App uses Nominatim (OpenStreetMap) to convert address ↔ coordinates
- Backend calculates distance using Haversine formula
- Restaurants sorted by distance, ratings, or user preference

### Real-Time Order Management
- Owner receives instant notifications on new orders
- Owner updates status: pending → confirmed → preparing → delivered
- Customer sees live status updates via WebSocket
- Estimated delivery time updates automatically

### Offer Management
- Offers have validity dates: valid_from → valid_to
- Offers default to: today → December 31
- Only currently valid offers appear on Recommendations page
- Auto-apply discounts at checkout if eligible

### Real-Time Chat
- WebSocket connection enables instant messaging
- Customer initiates chat with restaurant
- Both parties see messages in real-time
- Chat history persists in database
- Used for order questions, modifications, and issues

### Secure Authentication
- JWT tokens for stateless API authentication
- Access token (24 hours) + Refresh token (7 days)
- Passwords hashed with bcrypt
- Permission-based access control (customer, owner, admin)

## API Overview

### Base URL
```
http://localhost:8000/api/
```

### Key Endpoints

**Discovery:**
```
GET /api/restaurants/?lat=21.5541&lon=39.1648
```

**Menu:**
```
GET /api/menu/{restaurant_id}/
```

**Orders:**
```
POST /api/order/
GET /api/order/my-orders/
```

**Offers:**
```
GET /api/offers/active/
```

**Chat:**
```
WebSocket /ws/chat/{room_id}/
```

Full API documentation: [6_API_ENDPOINTS_GUIDE.md](docs/6_API_ENDPOINTS_GUIDE.md)

## Database

### Models
- CustomUser - Extended user with profile details
- Restaurant - Restaurant info, owner, verification status
- MenuItem - Menu items with price, image, category
- Offer - Promotions with validity dates
- Order - Customer orders with status tracking
- OrderItem - Items within an order
- Chat - Real-time messages
- Review - Customer ratings and reviews
- Complaint - Customer issues

### Key Relationships
- User (1) → (Many) Restaurant (owner)
- Restaurant (1) → (Many) MenuItem
- Order (1) → (Many) OrderItem
- MenuItem (1) → (Many) OrderItem

## Color Theme

**Dark Red Theme** for appetite appeal:
- Primary: `#8B1F1F` (dark red)
- Dark: `#5C0F0F` (darker red)
- Accent: `#D98C6C` (warm orange)
- Background: Red-orange gradient

See [4_DESIGN_GUIDE.md](docs/4_DESIGN_GUIDE.md) for complete design specifications.

## Deployment

### Prepare for Production

1. **Environment Variables**
   ```
   DEBUG=False
   SECRET_KEY=your-secure-key
   ALLOWED_HOSTS=yourdomain.com
   DATABASE_URL=postgresql://...
   ```

2. **Database**
   ```bash
   python manage.py migrate
   python manage.py collectstatic --noinput
   ```

3. **Frontend Build**
   ```bash
   npm run build
   # Deploy dist/ folder
   ```

### Recommended Hosting

- **Frontend:** Vercel, Netlify, AWS CloudFront
- **Backend:** AWS EC2, Heroku, DigitalOcean, Railway
- **Database:** PostgreSQL on AWS RDS, Heroku, or managed service
- **Images:** AWS S3, CloudFlare, or CDN

## Key Improvements Made

- ✅ Offer dates default to today → Dec 31 (always visible)
- ✅ Backend media image support with correct paths
- ✅ Dark red theme with orange accents
- ✅ Address search with geocoding (Nominatim)
- ✅ Place name display instead of coordinates
- ✅ Real-time location tracking
- ✅ Comprehensive documentation (14 files)

## Common Tasks

### Add Menu Item (as Owner)
1. Login to Owner Dashboard
2. Go to "Menu Management"
3. Click "Add Menu Item"
4. Fill in: name, category, price, description, image
5. Click "Add to Menu"
6. Item appears in customer menus immediately

### Create Offer (as Owner)
1. Go to "Offers Management"
2. Click "Create Offer"
3. Fill in: title, description, discount, image
4. Dates auto-fill (today → Dec 31)
5. Click "Create"
6. Offer visible on Recommendations if valid

### View Orders (as Owner)
1. Go to "Order Management"
2. See incoming orders sorted by newest
3. Click order for details
4. Update status as you prepare: pending → confirmed → preparing → delivered
5. Customer sees real-time updates

### Place Order (as Customer)
1. Allow GPS or enter location manually
2. Browse nearby restaurants
3. Click restaurant to view menu
4. Add items to cart
5. Click cart icon
6. Enter delivery address
7. Click "Place Order"
8. Track order status in real-time

### Update Offer Dates
```bash
python manage.py update_offer_dates
# Sets all offers: valid_from=today, valid_to=Dec 31
```

## Troubleshooting

**Backend won't start:**
```bash
# Check if port 8000 is in use
lsof -i :8000
# Use different port: python manage.py runserver 8001
```

**Frontend won't load:**
```bash
# Clear cache and rebuild
npm cache clean --force
rm -r node_modules package-lock.json
npm install
npm run dev
```

**Offers not showing:**
```bash
python manage.py update_offer_dates
```

**Images not loading:**
- Ensure backend runs with `DEBUG=True` in development
- Check media folder exists: `mkdir backend/media`
- Verify image URL in browser (DevTools → Network)

**WebSocket chat not working:**
- Verify Django Channels configured
- Check WebSocket URL in browser console (F12)
- Restart backend server

See [12_TROUBLESHOOTING_GUIDE.md](docs/12_TROUBLESHOOTING_GUIDE.md) for complete troubleshooting.

## Development Tips

### Making Changes

**Backend Changes:**
1. Edit model/view/serializer
2. Create migration if needed: `python manage.py makemigrations`
3. Run migration: `python manage.py migrate`
4. Server auto-reloads on file save

**Frontend Changes:**
1. Edit React component or CSS
2. Save file
3. Browser auto-refreshes (Vite HMR)

### Testing

**Backend:**
```bash
python manage.py test
```

**Frontend:**
```bash
npm test
```

## Security Checklist

- [ ] Change Django SECRET_KEY
- [ ] Set DEBUG=False for production
- [ ] Configure ALLOWED_HOSTS
- [ ] Set secure CORS origins
- [ ] Use HTTPS
- [ ] Implement rate limiting
- [ ] Monitor error logs
- [ ] Regular database backups
- [ ] Update dependencies regularly

## Support & Documentation

- **Quick Start:** [0_START_HERE.md](docs/0_START_HERE.md)
- **Architecture:** [1_ARCHITECTURE.md](docs/1_ARCHITECTURE.md)
- **Troubleshooting:** [12_TROUBLESHOOTING_GUIDE.md](docs/12_TROUBLESHOOTING_GUIDE.md)
- **API Reference:** [6_API_ENDPOINTS_GUIDE.md](docs/6_API_ENDPOINTS_GUIDE.md)
- **Full Documentation:** [13_COMPLETE_DOCUMENTATION.md](docs/13_COMPLETE_DOCUMENTATION.md)

All documentation is in human-readable format with practical examples and step-by-step guides.

## Performance

Current Optimizations:
- Restaurant list cached for 30 seconds
- Image lazy loading on frontend
- Database query optimization
- Pagination on large datasets
- Component memoization in React

## Future Enhancements

**Phase 2:**
- Advanced search filters
- User favorite restaurants
- Scheduled orders
- Loyalty program

**Phase 3:**
- Mobile app (React Native)
- Payment gateway integration
- SMS notifications
- Multi-language support

**Phase 4:**
- Microservices architecture
- Redis caching layer
- Elasticsearch for search
- Advanced analytics

## Technology Versions

- Python 3.8+
- Django 4.x
- React 18
- Node.js 16+
- SQLite (dev) / PostgreSQL (production)
- Tailwind CSS 3

## License

Private project - Liya Bites

## Contact

For questions or issues, refer to documentation or contact the development team.

---

**Version:** 1.0  
**Status:** Production Ready  
**Last Updated:** November 2024

**Start with:** [docs/0_START_HERE.md](docs/0_START_HERE.md)
