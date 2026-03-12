# Zentro Shopping - E-Commerce Website Specification

## 1. Project Overview
- **Project Name**: Zentro Shopping
- **Type**: Single-page E-commerce Website (HTML/CSS/JS)
- **Core Functionality**: A fully functional online shopping experience with product browsing, cart management, and checkout
- **Target Users**: Online shoppers looking for a modern shopping experience

## 2. UI/UX Specification

### Layout Structure
- **Header**: Logo, navigation menu, search bar, cart icon with badge
- **Hero Section**: Full-width banner with CTA button
- **Categories Section**: Horizontal scrollable category cards
- **Featured Products**: 4-column grid (desktop), 2-column (tablet), 1-column (mobile)
- **Benefits Section**: Trust badges with icons
- **Footer**: Links, newsletter signup, social media icons

### Responsive Breakpoints
- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px

### Visual Design

#### Color Palette
- **Primary**: #1a1a2e (Deep Navy)
- **Secondary**: #16213e (Dark Blue)
- **Accent**: #e94560 (Coral Red)
- **Success**: #00d9a5 (Mint Green)
- **Background**: #f8f9fa (Light Gray)
- **Card Background**: #ffffff (White)
- **Text Primary**: #1a1a2e
- **Text Secondary**: #6c757d

#### Typography
- **Headings**: 'Playfair Display', serif
- **Body**: 'Poppins', sans-serif
- **Logo**: 'Playfair Display', serif (bold)
- **Font Sizes**:
  - H1: 48px
  - H2: 36px
  - H3: 24px
  - Body: 16px
  - Small: 14px

#### Spacing System
- Section padding: 80px vertical
- Container max-width: 1200px
- Card gap: 24px
- Element margin: 16px

#### Visual Effects
- Box shadow on cards: 0 4px 20px rgba(0,0,0,0.08)
- Hover transitions: 0.3s ease
- Button hover: scale(1.02) + shadow
- Product card hover: translateY(-8px)

### Components

#### Header
- Fixed position on scroll
- Transparent initially, solid on scroll
- Cart badge shows item count
- Mobile: hamburger menu

#### Product Card
- Image with aspect ratio 1:1
- Product name (truncate if long)
- Price (with original price if discounted)
- Rating stars
- "Add to Cart" button
- Quick view icon on hover

#### Shopping Cart (Slide-out Panel)
- Slides from right
- Shows all added items
- Quantity controls (+/-)
- Remove item button
- Subtotal calculation
- "Checkout" button

#### Category Cards
- Circular images
- Category name below
- Hover: scale effect

## 3. Functionality Specification

### Core Features

1. **Product Display**
   - 8 sample products with images, names, prices, ratings
   - Categories: Electronics, Fashion, Home & Living, Sports

2. **Shopping Cart**
   - Add products to cart
   - Update quantities
   - Remove items
   - Calculate subtotal
   - Persist cart in localStorage

3. **Search**
   - Filter products by name
   - Real-time search results

4. **Category Filter**
   - Filter products by category
   - "All" option to show all products

5. **Cart Modal**
   - View cart items
   - Proceed to checkout

6. **Checkout Form**
   - Customer information fields
   - Order summary
   - Form validation

### User Interactions
- Click "Add to Cart" → Item added, cart badge updates, toast notification
- Click cart icon → Cart panel slides in
- Click outside cart → Cart panel closes
- Click category → Filter products
- Type in search → Filter products in real-time

### Data Handling
- Products stored in JavaScript array
- Cart stored in localStorage
- No backend required

### Edge Cases
- Empty cart message
- Product out of stock (visual indicator)
- Maximum quantity limit (10)
- Minimum quantity (1)

## 4. Acceptance Criteria

### Visual Checkpoints
- [ ] Header is fixed and transitions on scroll
- [ ] Hero section has animated gradient background
- [ ] Product cards have hover animations
- [ ] Cart panel slides smoothly
- [ ] Responsive on all breakpoints
- [ ] All colors match the palette
- [ ] Typography is consistent

### Functional Checkpoints
- [ ] Products can be added to cart
- [ ] Cart quantity can be updated
- [ ] Items can be removed from cart
- [ ] Cart total calculates correctly
- [ ] Cart persists on page reload
- [ ] Search filters products
- [ ] Category filter works
- [ ] Checkout form validates

### Performance
- [ ] Page loads without errors
- [ ] Animations are smooth (60fps)
- [ ] No console errors

