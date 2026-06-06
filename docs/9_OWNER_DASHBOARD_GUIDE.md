# Owner Dashboard Feature Guide

## Complete Owner Dashboard Walkthrough

The Owner Dashboard is where restaurant owners manage their entire business on the Liya Bites platform. This guide covers every feature in detail.

## Getting Started

### First-Time Setup

1. **Login to Your Account**
   - Go to http://localhost:5173
   - Enter your owner account credentials
   - Click "Login"

2. **Access Owner Dashboard**
   - Click profile icon (top-right corner)
   - Select "Owner Dashboard" from dropdown
   - Enter your Restaurant ID
   - Dashboard loads

3. **Complete Restaurant Profile (First Time)**
   - Go to "Settings" tab
   - Ensure restaurant name is set correctly
   - Add restaurant description
   - Provide phone number and address
   - Upload restaurant logo/banner image
   - Set delivery zones and minimum order value
   - Click "Save"

### Dashboard Navigation

The Owner Dashboard consists of these main sections:

```
┌─ Dashboard ─────────────────────────────┐
│                                         │
│ Tabs:                                   │
│ ├─ Menu Management                      │
│ ├─ Offers Management                    │
│ ├─ Order Management                     │
│ ├─ Customer Chat                        │
│ ├─ Analytics & Reports                  │
│ └─ Settings                             │
│                                         │
└─────────────────────────────────────────┘
```

## Menu Management

### Overview

Menu Management is where you add, edit, and organize your restaurant's menu items. Customers browse and order from here.

### Adding Menu Items

**Step-by-step:**

1. Click "Menu Management" tab
2. Click "Add New Item" button
3. Fill in the form:

   **Basic Information:**
   - Item Name: "Grilled Fish Fillet"
   - Category: Select or create (e.g., "Main Course", "Appetizers", "Desserts")
   - Price: 18.99
   - Currency: SAR (or local currency)

   **Description:**
   - Brief description: "Fresh grilled fish fillet with lemon and herbs"
   - Preparation time: 15 minutes

   **Image:**
   - Click "Upload Image"
   - Select JPG or PNG file
   - Maximum 5MB
   - Recommended size: 400x300 pixels

   **Availability:**
   - Availability: Available or Unavailable
   - Notes: Leave blank or add "Friday special"

4. Click "Add to Menu"
5. Item appears immediately in customer menus

**Pro Tips:**
- Use clear, descriptive names (not abbreviations)
- Include key ingredients in description
- Use high-quality, well-lit photos
- Set realistic preparation times
- Mark items unavailable if out of stock (not deleted)

### Organizing Menu by Categories

**Default Categories:**
- Appetizers
- Main Course
- Side Dishes
- Beverages
- Desserts
- Specials

**Create Custom Category:**
1. In menu list, click "New Category"
2. Enter category name
3. Click "Create"
4. Assign items to new category in edit

**Reorder Categories:**
1. Drag categories to reorder
2. Categories appear in this order to customers
3. Click "Save Order"

### Editing Menu Items

**To Edit:**
1. Find item in menu list
2. Click "Edit" button (pencil icon)
3. Update any field
4. Click "Save Changes"

**What Can Be Changed:**
- Price (affects new orders, not pending orders)
- Description
- Category
- Image (click image to replace)
- Preparation time
- Availability status

**Important:** Changing price only affects new orders. Existing order prices remain the same.

### Deleting Menu Items

**To Delete:**
1. Find item in menu list
2. Click "Delete" button (trash icon)
3. Confirm deletion
4. Item permanently removed from menu

**Alternative:** Mark as unavailable instead of deleting (easier to restore)

### Search & Filter Menu

**Search:**
- Use search box at top: Type item name
- Results filter as you type

**Filter:**
- Filter by category: Click category name
- Filter by availability: "Available", "Unavailable", "All"

### Menu Analytics

Within Menu Management, see:
- Most ordered items
- Least ordered items
- Items with best ratings
- Items with most reviews

Use this data to:
- Promote popular items
- Remove or improve unpopular items
- Identify customer favorites
- Plan daily specials

## Offers Management

### Overview

Create promotional offers to attract customers and increase sales. Offers automatically display on the platform if currently valid.

### Creating an Offer

**Step-by-step:**

1. Click "Offers Management" tab
2. Click "Create New Offer" button
3. Fill in the form:

   **Offer Details:**
   - Title: "50% Off on Orders Above 50 SR"
   - Description: "Limited time promotion. Valid Mondays to Wednesdays"
   - Discount Type: Percentage (%) or Fixed Amount
   - Discount Value: 50 (for 50%)
   - Applicable Items: All items OR specific items

   **Image:**
   - Click "Upload Image"
   - Use eye-catching design
   - Include discount amount prominently
   - Recommended size: 600x400 pixels

   **Valid Dates:**
   - Valid From: Today (auto-filled)
   - Valid To: December 31 (auto-filled)
   - Leave as-is OR adjust as needed

4. Click "Create Offer"
5. Offer appears on Recommendations page immediately

### Where Offers Display

**Customer Sees Offers:**
1. Recommendations page (if offer is currently valid)
2. Restaurant details page (offer banner)
3. Checkout page (auto-applied if applicable)

**Offers Auto-Display:**
- Only if valid_from <= TODAY <= valid_to
- Automatically hidden after valid_to date
- Countdown timer shows time remaining

### Types of Offers

**Percentage Discount:**
- 50% off on orders above X amount
- Best for: Attracting high-value orders
- Example: "Get 50% off on orders above 100 SR"

**Fixed Discount:**
- 10 SR off on any order
- Best for: Simple, clear discount
- Example: "Get 10 SR off your first order"

**BOGO (Buy One Get One):**
- Create with 100% discount on select items
- Best for: Moving inventory
- Example: "Buy biryani, get appetizer free"

**Free Delivery:**
- Use fixed discount equal to delivery cost
- Best for: Increasing order frequency
- Example: "Free delivery on orders today"

### Editing Offers

**To Edit:**
1. Find offer in list
2. Click "Edit" button
3. Update title, description, image, or dates
4. Click "Save Changes"
5. Changes apply immediately to customers

**Can't Edit:**
- Can't change discount value (create new offer instead)
- Can't change applicable items (create new offer instead)

### Deleting Offers

**To Delete:**
1. Find offer in list
2. Click "Delete" button
3. Confirm deletion
4. Offer immediately removed from customer view

### Offer Best Practices

**Timing:**
- Create weekly specials on Mondays
- Create weekend offers on Fridays
- Create festival offers during holidays

**Frequency:**
- Avoid offering discounts constantly (hurts brand perception)
- Rotate offers weekly for variety
- Keep 2-3 active offers at any time

**Strategy:**
- Use high-discount offers to attract new customers
- Use lower-discount offers for loyal customers
- Bundle items that sell well together
- Offer discounts for less popular items

**Discount Amounts:**
- Appetizers/sides: 30-50% off
- Main courses: 25-40% off
- Combos: 15-25% off
- Don't go below 10% (not compelling)

### Offer Analytics

See which offers:
- Generated most orders
- Had highest redemption rate
- Attracted new customers
- Increased average order value

## Order Management

### Overview

Order Management shows all incoming orders. This is where you confirm orders, update status, and manage fulfillment.

### Viewing Orders

**Order List:**
1. Click "Order Management" tab
2. See all orders for your restaurant
3. Sorted by newest first
4. Shows: Order ID, Customer, Amount, Status, Time

**Order Status Colors:**
- Orange: Pending (needs confirmation)
- Blue: Confirmed (being prepared)
- Yellow: Preparing (almost done)
- Green: Out for delivery
- Gray: Delivered

### Confirming Orders

When new order arrives:

1. Notification appears on screen
2. Order shows as "Pending"
3. **Customer is waiting for confirmation**
4. Click on order
5. Click "Confirm Order" button
6. Status changes to "Confirmed"
7. Customer receives notification

**Important:** Confirm within 5 minutes. If you can't fulfill, click "Reject Order" instead.

### Updating Order Status

**Status Progression:**

```
Pending (received)
   ↓ Click "Confirm"
Confirmed (confirmed by restaurant)
   ↓ Click "Start Preparing"
Preparing (being made)
   ↓ Click "Ready for Delivery"
Ready for Delivery (waiting for delivery person)
   ↓ Click "Mark Delivered"
Delivered (order complete)
```

**How to Update:**
1. Click order
2. Scroll to "Status" section
3. Click appropriate action button
4. Status updates immediately
5. Customer sees real-time update

### Order Details

Clicking an order shows:

**Customer Information:**
- Name, phone, email
- Delivery address
- Special instructions/notes

**Items Ordered:**
- Item name
- Quantity
- Unit price
- Subtotal
- Any applicable discounts

**Order Summary:**
- Subtotal
- Discount amount
- Tax (if applicable)
- Delivery fee
- Total amount
- Payment method
- Payment status

**Timeline:**
- Order placed time
- Confirmation time
- Estimated delivery time
- Actual delivery time (once delivered)

### Handling Order Issues

**Customer Wants to Modify Order:**
1. Message via chat (see next section)
2. Discuss modification
3. If simple (remove item): Adjust before confirming
4. If complex: Offer cancellation with refund

**If You Can't Fulfill Order:**
1. Click "Reject Order"
2. Provide reason (out of stock, too busy, etc.)
3. Customer receives notification
4. Customer can order again

**If Customer Cancels:**
- Shows as "Cancelled" in list
- Automatic refund issued
- You still see order for record-keeping

**If Delivery Is Delayed:**
1. Message customer immediately
2. Provide new estimated time
3. Offer discount for inconvenience
4. Update order status when ready

### Order Analytics

In Order Management, see:
- Total orders today/week/month
- Average order value
- Peak order times
- Items most ordered
- Items with complaints

## Customer Chat

### Overview

Chat allows real-time communication with customers. Use it for order questions, confirmations, and problem-solving.

### Chat Interface

**Layout:**
- Left side: List of active conversations
- Right side: Chat messages
- Bottom: Message input box

**Conversations Shown:**
- Only recent conversations
- Sorted by most recent first
- Unread badges show new messages

### Responding to Messages

**To Reply:**
1. Click customer conversation
2. Read message in chat
3. Type response in text box
4. Press Enter or click "Send"
5. Message appears immediately
6. Customer sees real-time notification

**Message Types:**

**Order Confirmation:**
- "Thanks for your order! We're preparing it now."
- "Your order is confirmed and in the queue."

**Status Updates:**
- "Your order is ready for delivery!"
- "Delivery driver is 5 minutes away."

**Question Responses:**
- "We have that item available. Would you like me to add it?"
- "We can modify the order. Which items should we change?"

**Apologies/Solutions:**
- "We're running 10 minutes late. Sorry for the inconvenience!"
- "I'll offer you a 10% discount on your next order."

### Best Practices for Chat

**Response Time:**
- Aim for replies within 2 minutes
- During peak hours, try for 5 minutes
- Slow response hurts rating

**Tone:**
- Be professional and courteous
- Be empathetic to problems
- Use customer's name when possible
- Use emojis sparingly (or not at all)

**Problem Solving:**
- Listen to customer concern fully
- Apologize if it's your mistake
- Offer solution (discount, remake, refund)
- Follow up to confirm satisfaction

**Avoid:**
- Blaming the customer
- Making promises you can't keep
- Using abbreviations (use full words)
- Being rude or sarcastic

## Analytics & Reports

### Overview

Analytics shows detailed data about your restaurant's performance. Use this to make business decisions.

### Key Metrics

**Sales Dashboard:**
- Total revenue (this month, this week)
- Total orders
- Average order value
- Customer count
- Repeat customer percentage

**Popular Items:**
- Top 10 most ordered items
- Items with best ratings
- Items with most reviews

**Time Analytics:**
- Orders by hour (see peak times)
- Orders by day of week
- Average preparation time
- Average delivery time

**Customer Metrics:**
- Total customers
- Repeat customers (order 2+ times)
- New customers
- Average rating
- Review count

**Offer Performance:**
- Which offers generated most orders
- Which offers had highest redemption
- Revenue impact of each offer

### Using Analytics

**Identify Trends:**
- See what items customers love
- See when customers order most
- See seasonal patterns

**Make Decisions:**
- Promote top items more
- Remove unpopular items
- Staff more during peak hours
- Create targeted offers for slow periods

**Improve Performance:**
- Lower average preparation time (improves ratings)
- Improve item quality (gets better reviews)
- Run targeted offers (increase repeat customers)
- Respond faster to messages (improves rating)

### Exporting Reports

**Export Options:**
1. Click "Export" button
2. Choose format: PDF or CSV
3. Choose date range
4. Click "Download"

Use exports for:
- Monthly business reviews
- Accounting records
- Performance tracking
- Sharing with stakeholders

## Settings

### Restaurant Profile

**Edit Information:**
1. Click "Settings" tab
2. Under "Restaurant Info," click "Edit"
3. Update:
   - Restaurant name
   - Description
   - Cuisine types
   - Phone number
   - Address

4. Click "Save"

### Operating Hours

**Set Hours:**
1. Click "Settings"
2. Scroll to "Operating Hours"
3. Set hours for each day:
   - Monday-Friday: 10:00 AM - 11:00 PM
   - Saturday: 10:00 AM - 12:00 AM
   - Sunday: 11:00 AM - 10:00 PM

4. Click "Save"

**Note:** Customers can't order outside these hours.

### Delivery Settings

**Configure Delivery:**
1. Click "Settings"
2. Under "Delivery Settings," set:
   - Delivery fee: 5 SR
   - Minimum order value: 20 SR
   - Maximum delivery distance: 10 km
   - Average delivery time: 30 minutes

3. Click "Save"

### Payment Methods

**Enable Payment Options:**
1. Click "Settings"
2. Under "Payment Methods," enable:
   - Cash on Delivery: Yes/No
   - Credit Card: Yes/No (if payment gateway integrated)
   - Other methods: Yes/No

3. Click "Save"

### Account & Security

**Change Password:**
1. Click "Settings"
2. Scroll to "Account & Security"
3. Click "Change Password"
4. Enter current password
5. Enter new password (twice)
6. Click "Update Password"

**Enable 2-Factor Authentication:**
1. Click "Settings"
2. Under "Security," click "Enable 2FA"
3. Scan QR code with authenticator app (Google Authenticator, Authy)
4. Enter 6-digit code
5. Click "Enable"

## Daily Workflow

### Morning

1. **Login:** Access dashboard with your credentials
2. **Check Settings:** Verify operating hours are correct
3. **Review Menu:** Ensure all items are in stock and available
4. **Check Analytics:** See yesterday's performance
5. **Create Offer:** If planning a special today

### During Operation

1. **Monitor Orders:** Check incoming orders frequently
2. **Confirm Quickly:** Confirm orders within 5 minutes
3. **Update Status:** Keep customers informed with status updates
4. **Chat:** Respond to customer messages promptly
5. **Adjust Availability:** Mark items unavailable if running out

### End of Day

1. **Check Pending Orders:** Confirm there are no pending orders
2. **View Daily Analytics:** See today's revenue and order count
3. **Check Ratings:** See if any new reviews or complaints
4. **Plan Tomorrow:** Create offers for next day if needed
5. **Message Customers:** Thank loyal customers via chat

## Tips for Success

**Menu Optimization:**
- Keep menu size reasonable (15-30 items ideal)
- Update prices regularly
- Remove items that don't sell
- Highlight signature items

**Customer Service:**
- Respond within 2 minutes to messages
- Maintain 4+ star rating
- Handle complaints professionally
- Exceed expectations when possible

**Offer Strategy:**
- Run 2-3 offers simultaneously
- Rotate offers weekly
- Use data to identify what works
- Avoid discount competition with other restaurants

**Operational Excellence:**
- Keep preparation times consistent
- Maintain inventory accuracy
- Staff appropriately for peak hours
- Monitor food quality constantly

**Growth:**
- Ask happy customers to review
- Respond to negative reviews constructively
- Experiment with new menu items
- Monitor competitor offers
