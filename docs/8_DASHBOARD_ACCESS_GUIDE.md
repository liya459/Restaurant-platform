# Dashboard Access & Setup Guide

## Overview

There are three main dashboard interfaces in Liya Bites:
1. **Customer Dashboard** - Profile, order history, recommendations
2. **Owner Dashboard** - Restaurant management (menu, offers, orders, chat)
3. **Admin Dashboard** - Platform management, verification, complaints, analytics

## Customer Dashboard

### Access

**URL:** http://localhost:5173

**Step-by-step:**
1. Open browser, navigate to http://localhost:5173
2. If not logged in, click "Login" or "Register"
3. Create account or enter credentials
4. Click on profile icon (top-right navbar)
5. Select "My Profile" from dropdown

### Features

**Profile Tab**
- View profile picture
- Edit name, email, phone
- Change password
- View account creation date
- Manage delivery addresses

**Order History Tab**
- View all past orders
- Click order to see details
- Track current orders in real-time
- View estimated delivery time
- Download receipt/invoice

**Favorites Tab**
- See saved restaurants
- See frequently ordered restaurants
- Click to view restaurant menu

**Settings Tab**
- Notification preferences
- Privacy settings
- Language selection (if multi-language)
- Account deletion option

### Navigation

- **Search:** Click "Menu" dropdown to search restaurants or type address in search bar
- **Location:** Click location icon to change your delivery location
- **Cart:** Click cart icon to view shopping cart and proceed to checkout
- **Home:** Click "Liya Bites" logo to return to home page

## Owner Dashboard

### Access

**URL (Login):** http://localhost:5173

**Account Setup:**
1. First, create an account as normal user
2. Contact admin to upgrade account to "owner" OR
3. Go to http://localhost:5173/owner-register and provide restaurant details
4. Once approved, login with regular credentials
5. You'll see "Owner Dashboard" link in profile dropdown

**Step-by-step to Access:**
1. Login with your owner account
2. Click profile icon (top-right)
3. Select "Owner Dashboard"
4. Enter your Restaurant ID (provided during restaurant creation)
5. Dashboard loads with tabs

### Dashboard Layout

The Owner Dashboard has 5 main sections:

#### 1. Menu Management

**Purpose:** Add, edit, or remove menu items

**Access:** Click "Menu" tab

**Add New Item:**
1. Click "Add Menu Item" button
2. Fill in:
   - Item name (e.g., "Biryani Rice")
   - Category (e.g., "Rice Dishes")
   - Description
   - Price (in local currency)
   - Image file (optional, click to upload)
3. Click "Add to Menu"
4. Item appears in customer menus immediately

**Edit Item:**
1. Find item in menu list
2. Click "Edit" button
3. Update any field
4. Click "Save Changes"

**Delete Item:**
1. Find item in menu list
2. Click "Delete" button
3. Confirm deletion
4. Item removed from customer view

**Image Upload Tips:**
- Recommended size: 400x300 pixels
- Formats: JPG, PNG
- Maximum file size: 5MB
- Try to use high-quality, appetizing photos

#### 2. Offers Management

**Purpose:** Create promotional offers visible to customers

**Access:** Click "Offers" tab

**Create New Offer:**
1. Click "Create Offer" button
2. Fill in:
   - Offer title (e.g., "50% Off Weekday Specials")
   - Description (e.g., "Valid Monday-Thursday only")
   - Discount percentage (1-100)
   - Image file
3. Dates auto-fill: from today, to Dec 31
4. Click "Create Offer"
5. Offer appears on "Recommendations" page if currently valid

**Edit Offer:**
1. Find offer in list
2. Click "Edit" button
3. Update title, description, or image
4. Click "Save Changes"
5. Changes apply immediately

**Delete Offer:**
1. Find offer in list
2. Click "Delete" button
3. Confirm deletion
4. Offer removed from customer view

**How Offers Display to Customers:**
- Valid offers appear on "Recommendations" page
- Shows countdown timer (e.g., "Expires in 45 days")
- Customers see discount percentage on offer card
- Clicking offer shows more details

#### 3. Order Tracking

**Purpose:** View incoming orders and update status

**Access:** Click "Orders" tab

**Viewing Orders:**
1. List shows all orders for your restaurant
2. Sorted by newest first
3. Shows: Order ID, Customer name, Total amount, Status, Time received
4. Click order to see full details

**Order Details Include:**
- Customer name and phone
- Items ordered with quantities and prices
- Delivery address
- Special notes from customer
- Order total and payment status
- Estimated delivery time

**Update Order Status:**
1. Click on order
2. You'll see status buttons in this sequence:
   - Pending → Confirm Order (button: "Confirm")
   - Confirmed → Start Preparing (button: "Preparing")
   - Preparing → Mark as Ready (button: "Out for Delivery")
   - Out for Delivery → Mark as Delivered (button: "Delivered")
3. Click appropriate button
4. Customer receives real-time notification
5. Order status changes on their screen

**Status Flow:**
```
Pending
   ↓ (Click "Confirm")
Confirmed
   ↓ (Click "Preparing")
Preparing
   ↓ (Click "Out for Delivery")
Out for Delivery
   ↓ (Click "Delivered")
Delivered
```

**Important Notes:**
- Confirm within 5-10 minutes of receiving order
- Update status regularly so customers know progress
- If delayed, message customer via chat
- Mark delivered only when food reaches customer

#### 4. Customer Messages

**Purpose:** Communicate with customers in real-time

**Access:** Click "Messages" tab

**Viewing Messages:**
1. See list of active chat conversations
2. Shows: Customer name, last message preview, timestamp
3. Unread messages marked with notification badge
4. Click conversation to open chat

**Sending Message:**
1. Open conversation by clicking customer chat
2. Type message in text box
3. Click "Send" or press Enter
4. Message appears on screen immediately
5. Customer sees message in real-time

**Common Messages:**
- "Thanks for your order, we're preparing it now!"
- "Your order is ready for delivery"
- "We're running 10 minutes late, sorry for inconvenience"
- "Do you have any allergies we should know about?"
- "Your order is out for delivery, arriving in 5 mins"

**Tips:**
- Be courteous and professional
- Respond within 2 minutes if possible
- Provide updates about order progress
- Address customer concerns promptly

#### 5. Analytics & Statistics

**Purpose:** View sales data and performance metrics

**Access:** Click "Analytics" tab

**Metrics Shown:**
- Total orders this month
- Total revenue this month
- Average order value
- Most popular items
- Peak order times
- Customer satisfaction rating
- Repeat vs. new customers

**Using Analytics:**
- Identify best-selling items (promote more)
- See which hours are busiest (staff accordingly)
- Track revenue trends
- Identify items to remove (low sales)
- Monitor customer satisfaction

## Admin Dashboard

### Access

**URL:** http://localhost:8000/admin/

**Login:**
1. You need admin credentials (ask platform owner)
2. Enter username and password
3. This is Django's built-in admin panel, not custom UI

### Admin Features Available

**Restaurant Management**
- View all registered restaurants
- Verify new restaurants before they appear to customers
- View restaurant details and owner information
- See verification status
- Unverify restaurants if needed

**User Management**
- View all registered users (customers and owners)
- View user details and order history
- Disable accounts if needed

**Order Management**
- View all orders across platform
- Filter by date, restaurant, customer, status
- View order details and payment status
- See platform-wide order statistics

**Offer Management**
- View all active offers
- View expired offers
- Monitor offer performance

**Review Moderation**
- View all customer reviews
- Flag inappropriate reviews
- Remove offensive content
- Monitor restaurant ratings

**Complaint Management**
- View customer complaints
- Assign to support team
- Track complaint resolution status
- Monitor recurring issues

**Analytics**
- Total platform statistics
- Revenue summary
- User growth trends
- Restaurant performance
- Peak order times

## Account Credentials

### Test Accounts

**Customer Account:**
```
Username: john_customer
Password: password123
Email: john@example.com
```

**Owner Account (Restaurant: Al Baik):**
```
Username: albaik_owner
Password: password123
Restaurant ID: 1
```

**Owner Account (Restaurant: My Restaurant):**
```
Username: myrest_owner
Password: password123
Restaurant ID: 2
```

**Admin Account:**
```
Username: admin
Password: admin123
```

### Creating New Accounts

**Customer Account:**
1. Go to http://localhost:5173
2. Click "Register"
3. Fill in: Username, Email, Password, Phone
4. Click "Create Account"
5. Login with credentials

**Owner Account:**
1. Create customer account first
2. Go to http://localhost:5173/owner-register
3. Fill in restaurant details
4. Submit for verification
5. Admin will approve (check email or dashboard)
6. Once approved, you can access Owner Dashboard

**Admin Account:**
1. Go to http://localhost:8000/admin/
2. Login as existing admin
3. Create new admin user in "Users" section
4. Set "is_staff" and "is_superuser" to True
5. Click "Save"
6. New admin can login

## Troubleshooting Access Issues

### "Page Not Found" / 404 Error

**Problem:** Dashboard URL returns 404

**Solutions:**
- Verify backend server is running: `python manage.py runserver`
- Verify frontend server is running: `npm run dev` (from frontend folder)
- Check URL spelling: http://localhost:5173 (not localhost:8000 for frontend)
- Clear browser cache (Ctrl+F5)
- Try incognito/private window

### "Unauthorized" / 401 Error

**Problem:** Getting access denied errors

**Solutions:**
- Make sure you're logged in (check top-right corner for profile icon)
- If logged in, your token may have expired: logout and login again
- Clear localStorage: Open DevTools → Application → Storage → LocalStorage → clear all
- Try a different browser

### "Can't Access Owner Dashboard"

**Problem:** Profile dropdown doesn't show "Owner Dashboard" option

**Solutions:**
- Verify your account is upgraded to owner status
- Contact admin to verify your restaurant
- Check Restaurant ID in dashboard URL matches your restaurant
- Logout and login again

### "Images Not Uploading"

**Problem:** Can't upload menu or offer images

**Solutions:**
- Check file size (max 5MB)
- Check file format (JPG or PNG only)
- Check internet connection
- Wait 10 seconds and retry
- Check Django media folder permissions: `mkdir -p media/menu_images`

### "Orders Not Showing"

**Problem:** Owner dashboard shows "No orders"

**Solutions:**
- Check if your restaurant is verified (admin dashboard)
- Verify your Restaurant ID is correct
- Check if backend is processing orders: `python manage.py runserver`
- Check if customers placed orders recently
- Wait a few seconds for real-time update

### "Chat Messages Not Working"

**Problem:** Messages sent but not received

**Solutions:**
- Verify Django Channels configured (should see WebSocket connection in DevTools)
- Restart Django server: Stop and run `python manage.py runserver` again
- Check browser console for WebSocket errors (F12 → Console tab)
- Verify both browser tabs/windows have chat open
- Try refreshing the page

## Performance Tips

### For Customers
- Enable location services for faster restaurant discovery
- Save favorite restaurants for quick access
- Enable push notifications for order updates (if available)

### For Owners
- Keep menu items updated with current availability
- Update order status promptly for better ratings
- Respond to messages quickly (shows as active)
- Use clear item descriptions and images to increase sales
- Monitor analytics to identify popular items and peak hours

### For Admin
- Verify restaurants promptly (backlog slows platform)
- Moderate reviews regularly (maintains trust)
- Monitor complaint resolution (important for customer satisfaction)
- Check analytics weekly (identify trends and issues)

## Best Practices

**For All Users:**
- Change password regularly (at least every 3 months)
- Keep phone number updated
- Report security issues immediately

**For Owners:**
- Upload high-quality, appetizing food images
- Use accurate prices and availability info
- Respond professionally in all customer communications
- Keep menu organized by categories
- Create timely and attractive offers

**For Admin:**
- Verify backgrounds before approving restaurants
- Document all complaint resolutions
- Back up analytics data regularly
- Review security logs monthly
