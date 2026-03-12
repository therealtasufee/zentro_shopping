# Zentro Shopping - E-Commerce Website

A fully functional e-commerce website for Zentro Shopping, a 24/7 jewellery and gym bag store located in Bishnupur, Dharmanagar, Tripura.

## Features

### Customer Features
- Browse products by category (Jewellery & Gym Bags)
- Product search and filtering
- Shopping cart with quantity management
- User registration and login
- Checkout with multiple payment options (COD, Card, UPI)
- Order history and tracking
- User dashboard with profile management

### Admin Features
- Admin dashboard with analytics
- Product management (Add, Edit, Delete)
- Order management and status updates
- View customer orders
- Revenue and sales statistics

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

## Installation

1. **Install Node.js** (if not installed)
   - Download from https://nodejs.org/

2. **Install MongoDB** (if not installed)
   - Download from https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud)

3. **Install Dependencies**
   ```bash
   cd website
   npm install
   ```

4. **Configure Environment**
   - Edit `.env` file with your MongoDB connection string
   - Default MongoDB URI: `mongodb://localhost:27017/zentro_shopping`

5. **Seed Sample Data** (Optional)
   ```bash
   npm run seed
   ```

6. **Start the Server**
   ```bash
   npm start
   ```

7. **Open in Browser**
   - Go to: http://localhost:3000

## Default Admin Credentials

- **Email**: admin@zentro.com
- **Password**: admin123

## Project Structure

```
website/
├── server/
│   ├── config/
│   │   └── db.js          # MongoDB connection
│   ├── models/
│   │   ├── User.js       # User model
│   │   ├── Product.js    # Product model
│   │   ├── Order.js      # Order model
│   │   └── Category.js   # Category model
│   ├── routes/
│   │   ├── auth.js       # Authentication routes
│   │   ├── products.js   # Product routes
│   │   ├── orders.js     # Order routes
│   │   └── categories.js # Category routes
│   ├── middleware/
│   │   └── auth.js       # Auth middleware
│   ├── server.js         # Main server file
│   └── seed.js           # Seed script
├── public/
│   ├── css/
│   │   ├── style.css     # Main styles
│   │   └── products.css  # Products page styles
│   ├── js/
│   │   ├── main.js       # Main JavaScript
│   │   └── products.js   # Products page JS
│   ├── index.html        # Home page
│   ├── products.html     # Products listing
│   ├── login.html        # Login page
│   ├── checkout.html     # Checkout page
│   ├── dashboard.html    # User dashboard
│   └── admin/
│       ├── login.html    # Admin login
│       └── index.html    # Admin dashboard
├── .env                  # Environment variables
├── package.json          # Dependencies
└── README.md             # This file
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get single order
- `GET /api/orders` - Get all orders (Admin)
- `PUT /api/orders/:id/status` - Update order status (Admin)

## Store Information

- **Store Name**: Zentro Shopping
- **Location**: Bishnupur, Dharmanagar, Tripura
- **Products**: Jewellery & Gym Bags
- **Rating**: 5-Star

## License

MIT

