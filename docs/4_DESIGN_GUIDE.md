# Design Guide

## Design Philosophy

Liya Bites uses a modern, warm aesthetic with a dark red theme to evoke appetite and comfort. The design prioritizes usability, accessibility, and fast navigation. Every element serves a purpose; unnecessary complexity is removed.

## Color Palette

### Primary Colors
- **Dark Red (Primary):** `#8B1F1F` - Main brand color, used for headings, important buttons, active states
- **Darker Red (Primary Dark):** `#5C0F0F` - Navbar background, hover states for buttons
- **Accent (Warm Orange):** `#D98C6C` - Call-to-action buttons, highlights, badges
- **Muted Background (Beige):** `#EDE0D8` - Card backgrounds, borders, subtle UI elements

### Semantic Colors
- **Success:** `#10B981` - Confirmation messages, active offers
- **Error:** `#EF4444` - Error messages, critical alerts
- **Warning:** `#F59E0B` - Warning messages, caution states
- **Info:** `#3B82F6` - Information messages, tips

### Neutral Colors
- **Text:** `#1F2937` (dark gray) for body text
- **Text Light:** `#6B7280` (medium gray) for secondary text
- **Background:** `#FFFFFF` (white) for card backgrounds
- **Border:** `#E5E7EB` (light gray) for dividers and borders

## Background & Gradient

The page background uses a layered gradient approach:
```css
background-image: 
  radial-gradient(circle at 8% 20%, rgba(139, 31, 31, 0.18) 0%),
  radial-gradient(circle at 92% 100%, rgba(217, 140, 108, 0.10) 0%),
  linear-gradient(135deg, #8B1F1F 0%, #D98C6C 96%);
```

This creates:
1. Dark red glow in top-left (20% opacity blended)
2. Orange glow in bottom-right (subtle warmth)
3. Gradient transition from red to orange across the page

Effect: Subtle, immersive, not overwhelming. Dark enough for contrast, warm enough for appetite appeal.

## Typography

### Font Stack
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
```

This system font stack ensures consistency across devices without requiring font imports.

### Type Scales

| Element | Size | Weight | Spacing |
|---------|------|--------|---------|
| H1 (Page Title) | 32px | Bold (700) | 1.5rem top, 1rem bottom |
| H2 (Section) | 24px | Bold (700) | 1.25rem top, 0.75rem bottom |
| H3 (Subsection) | 20px | Semi-bold (600) | 1rem top, 0.5rem bottom |
| Body (Paragraph) | 16px | Regular (400) | 1.5 line-height |
| Small (Label, Caption) | 12px | Regular (400) | 1 line-height |
| Button Text | 14px | Semi-bold (600) | Center aligned |

### Text Colors
- Primary headings: Dark Red (#8B1F1F)
- Secondary headings: Darker Red (#5C0F0F)
- Body text: Dark Gray (#1F2937)
- Muted text: Medium Gray (#6B7280)
- Links: Dark Red (#8B1F1F) with underline on hover

## Component Library

### Buttons

**Primary Button (Call-to-Action)**
- Background: Accent Orange (#D98C6C)
- Text: White
- Padding: 12px 24px
- Border Radius: 8px
- Hover: Darker orange (#C97A5A)
- Active: Even darker (#B86A4A)
- Font Weight: 600

Usage: "Place Order", "Add to Cart", "Confirm"

**Secondary Button (Alternative)**
- Background: Light gray (#F3F4F6)
- Text: Dark gray (#1F2937)
- Padding: 12px 24px
- Border: 1px solid #E5E7EB
- Border Radius: 8px
- Hover: White background, darker border
- Font Weight: 600

Usage: "Cancel", "Skip", "Browse More"

**Danger Button (Destructive)**
- Background: Red (#EF4444)
- Text: White
- Padding: 12px 24px
- Border Radius: 8px
- Hover: Darker red (#DC2626)
- Font Weight: 600

Usage: "Delete", "Remove from Cart", "Cancel Order"

### Cards

**Restaurant Card**
- Background: White
- Border: None, subtle shadow
- Border Radius: 12px
- Padding: 16px
- Image: 100% width, 200px height, object-cover
- Layout: Image on top, details below
- Hover: Slight scale (1.02x) and shadow increase (depth effect)

Content Structure:
- Restaurant name (Bold, Dark Red)
- Distance and rating (Gray text)
- Cuisine tags (Beige background, Dark Red text)
- "View Menu" button (Accent Orange)

**Menu Item Card**
- Background: White
- Border Radius: 12px
- Padding: 12px
- Image: 120x120px, rounded corners
- Layout: Image left, details right (on desktop), image top (mobile)
- Hover: Subtle shadow increase

Content Structure:
- Item name (Bold, Dark Red)
- Description (Gray text, max 2 lines, ellipsis)
- Price (Bold, Accent Orange)
- "Add to Cart" button (Small, Accent Orange)

**Order Card (History)**
- Background: Beige (#EDE0D8)
- Border: 1px solid light gray
- Border Radius: 8px
- Padding: 16px
- Layout: 2 columns (order info + status)

Content Structure:
- Restaurant name (Bold, Dark Red)
- Order date and time (Gray text)
- Items list (Item name, quantity, price)
- Total (Bold, Dark Red)
- Status badge (Green for delivered, Yellow for pending, etc.)

### Forms

**Input Field**
- Background: White
- Border: 1px solid #E5E7EB
- Border Radius: 8px
- Padding: 12px 16px
- Font Size: 16px
- Hover: Border color #D1D5DB
- Focus: Border color Dark Red (#8B1F1F), box-shadow with red glow
- Placeholder text: Medium Gray (#9CA3AF)

**Label**
- Font Weight: 600
- Font Size: 14px
- Color: Dark Gray (#1F2937)
- Margin Bottom: 8px

**Validation**
- Error: Red border (#EF4444), error message in red below field
- Success: Green border (#10B981), success icon on right
- Warning: Yellow border (#F59E0B), warning icon on right

### Modal/Dialog

- Background: White with 95% opacity, dark overlay behind (50% opacity)
- Border Radius: 12px
- Shadow: Large drop shadow for depth
- Width: 90% on mobile, 500px max on desktop
- Padding: 32px
- Close button: Top-right corner, Dark Red (#8B1F1F)

### Navigation Bar

**Header**
- Background: Darker Red (#5C0F0F)
- Height: 70px
- Shadow: Subtle drop shadow
- Content: Logo (left), Menu button (center-right), Cart icon (right)

**Logo**
- Text: "Liya Bites" or company name
- Color: White
- Font Size: 20px
- Font Weight: Bold

**Menu Button**
- Text: "Menu" (white)
- Icon: Hamburger or dropdown arrow
- Hover: Slight background lightening
- Click: Dropdown appears

**Dropdown (Restaurant List)**
- Background: White
- Border: 1px solid #E5E7EB
- Border Radius: 8px
- Shadow: Medium drop shadow
- Max Height: 300px (scrollable if many restaurants)
- List Item: Dark Red text on white background, hover with light gray background

**Cart Icon**
- Color: White
- Size: 24px
- Badge: Red circle with item count, white text

### Badges & Tags

**Offer Badge (on restaurant/menu)**
- Background: Accent Orange (#D98C6C)
- Text: White
- Padding: 4px 12px
- Border Radius: 20px
- Font Size: 12px
- Font Weight: 600

Text examples: "New", "Top Rated", "50% Off", "Fast Delivery"

**Status Badge (orders)**
- Pending: Yellow background, dark text
- Confirmed: Blue background, white text
- Preparing: Orange background, white text
- Delivered: Green background, white text
- Cancelled: Red background, white text

### Chat Bubble

**User Message**
- Background: Dark Red (#8B1F1F)
- Text: White
- Border Radius: 12px with sharp corner on bottom-right
- Padding: 12px 16px
- Max Width: 80% on mobile, 60% on desktop
- Alignment: Right side of screen

**Restaurant Message**
- Background: Beige (#EDE0D8)
- Text: Dark Gray (#1F2937)
- Border Radius: 12px with sharp corner on bottom-left
- Padding: 12px 16px
- Max Width: 80% on mobile, 60% on desktop
- Alignment: Left side of screen

**Timestamp**
- Font Size: 12px
- Color: Gray (#6B7280)
- Alignment: Below message, aligned with message direction

## Responsive Design

### Breakpoints (Tailwind)
- **Mobile:** < 640px (sm)
- **Tablet:** 640px - 1024px (md/lg)
- **Desktop:** > 1024px (xl)

### Mobile-First Approach
- Design for mobile first, then enhance for larger screens
- Touch targets minimum 44x44px
- Padding reduced on mobile, increased on desktop

### Layout Adjustments

| Element | Mobile | Tablet | Desktop |
|---------|--------|--------|---------|
| Restaurant card | Full width | 1/2 width | 1/3 width |
| Menu grid | 1 column | 2 columns | 3 columns |
| Sidebar | Hidden, drawer | Visible | Visible |
| Font sizes | -2px | Base | Base |
| Padding | 12px | 16px | 24px |

### Touch-Friendly Design
- Buttons and links: Minimum 44x44px tap area
- Spacing between clickables: At least 8px
- Modals/popovers: Bottom-aligned on mobile (easier to reach)
- Navigation: Bottom tab bar on mobile, top nav on desktop

## Accessibility

### Color Contrast
- Text on background: Minimum 4.5:1 ratio (WCAG AA)
- Dark Red (#8B1F1F) on white: 7.3:1 ✓
- Accent Orange (#D98C6C) on white: 3.2:1 (borderline, only for non-critical UI)

### Focus Indicators
- All interactive elements have visible focus state (outline or box-shadow)
- Focus color: Dark Red (#8B1F1F) with 2px outline
- Focus ring visible on all tabs and clicks

### Semantic HTML
- Use `<button>` for buttons, not `<div>`
- Use `<form>` for forms with proper `<label>` associations
- Use `<nav>` for navigation
- Use `<main>` for main content
- Use heading hierarchy: H1 > H2 > H3

### Alt Text & Labels
- All images have descriptive alt text
- Form inputs have associated `<label>` elements
- Buttons have clear, descriptive text (not just icons)

### Keyboard Navigation
- All interactive elements reachable via Tab key
- Tab order logical (top to bottom, left to right)
- Modals trap focus (can't tab outside)
- Escape key closes modals

## Icons & Imagery

### Icon Style
- Simple, line-based icons (not filled)
- Consistent stroke width (2px)
- Consistent size (24x24px for standard, 16x16px for small)
- Colors: Dark Red or white (depending on background)

### Food Imagery
- High-quality, appetizing photos
- Consistent aspect ratios (4:3 or 16:9)
- Consistent lighting (natural, warm tones)
- Fast load times (optimized, lazy-loaded)

### Image Optimization
- WebP format where supported, JPEG fallback
- Maximum 1920px width
- Compressed without visible quality loss
- Progressive loading (blur-up effect while loading)

## Dark Mode Considerations

Current design uses dark red/warm aesthetic which reads as "dark theme-friendly" but uses light cards. For future dark mode:
- Invert background to dark gray (#1F1F1F)
- Keep cards dark (#2D2D2D)
- Use lighter text (white or light gray)
- Maintain dark red accent on lighter elements
- Reduce brightness of shadows

## Micro-interactions

### Button Click
- 50ms scale-down (0.98x)
- 200ms scale-back
- Feedback: Instant visual response

### Card Hover
- 150ms scale-up (1.02x)
- 150ms shadow increase
- Creates depth and interactivity

### Loading States
- Spinner (animated dark red)
- Loading skeleton (same shape as content, animated shimmer)
- Disabled button appearance (opacity 0.6, cursor not-allowed)

### Transitions
- Standard: 200ms ease-out
- Fast: 150ms ease-out
- Slow: 300ms ease-out

## Animation Principles

- Keep animations subtle and purposeful
- Avoid overly long animations (max 500ms)
- Use ease-out for most animations (natural deceleration)
- Reduce animations for users with prefers-reduced-motion

## Print Styles

For order confirmations and receipts printed by users:
- Hide navigation and unnecessary UI
- Use black text on white background
- Remove images or convert to grayscale
- Increase font sizes for legibility
- Show QR code for order tracking
