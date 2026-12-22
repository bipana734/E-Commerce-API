
# E-Commerce API

A backend REST API for an e-commerce application built using Node.js, Express.js, and MongoDB. It supports user authentication, product management, shopping cart operations, order processing, admin management, and eSewa payment initiation.

## Features

### Authentication

- Customer registration and login
- Password hashing using bcryptjs
- JWT-based authentication
- Protected user profile route

### Product Management

- View all products
- Search products by name
- View a product by ID
- Admin-only create, update, and delete product operations
- Product validation and stock management

### Shopping Cart

- Add products to cart
- View cart items and total price
- Remove products from cart
- Validate product availability and quantity

### Order Management

- Create orders through checkout
- View customer order history
- View individual order details
- Admin can view all orders
- Admin can update order status

### Payment Integration

- eSewa payment initiation
- Payment request signature generation
- Payment verification workflow (sandbox testing pending)

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- dotenv
- Postman
- eSewa ePay API

## Live Deployment

The E-Commerce API is successfully deployed and accessible online using Render.

**Live API Base URL:**  
https://bipana-ecommerce-api.onrender.com

### Deployment Configuration

- **Hosting Platform:** Render
- **Database:** MongoDB Atlas
- **Source Code:** GitHub
- **Runtime:** Node.js
- **Backend Framework:** Express.js

The deployed API has been tested successfully using Postman.

Protected endpoints require JWT Bearer Token authentication.

## Project Structure

```text
E-commerce API/
├── middleware/
│   ├── authMiddleware.js
│   └── adminMiddleware.js
├── models/
│   ├── Product.js
│   ├── User.js
│   ├── Cart.js
│   └── Order.js
├── public/
│   └── payment.html
├── .env
├── .gitignore
├── db.js
├── server.js
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project folder

```bash
cd E-commerce-API
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

ESEWA_PRODUCT_CODE=your_esewa_product_code
ESEWA_SECRET_KEY=your_esewa_secret_key
ESEWA_PAYMENT_URL=your_esewa_payment_url
ESEWA_STATUS_URL=your_esewa_status_url
APP_URL=http://localhost:5000
```

Do not upload your `.env` file or expose your secret keys.

### 5. Start the server

```bash
node server.js
```

The API runs locally at:

```text
http://localhost:5000
```

## API Testing

Use Postman to test the API endpoints.

| Method | Endpoint                           | Description                      |
| ------ | ---------------------------------- | -------------------------------- |
| GET    | `/`                                | Welcome message                  |
| POST   | `/auth/register`                   | Register customer                |
| POST   | `/auth/login`                      | Login customer                   |
| GET    |`/auth/profile`                     | View user profile                |
| GET    | `/products`                        | Get all products                 |
| GET    | `/products/search?name=...`        | Search products                  |
| GET    | `/products/:id`                    | Get product by ID                |
| POST   | `/products`                        | Create product (admin)           |
| PUT    | `/products/:id`                    | Update product (admin)           |
| DELETE | `/products/:id`                    | Delete product (admin)           |
| POST   | `/cart/add`                        | Add product to cart              |
| GET    | `/cart`                            | View cart                        |
| DELETE | `/cart/remove/:productId`          | Remove cart item                 |
| POST   | `/checkout`                        | Create an order                  |
| GET    | `/orders`                          | View customer orders             |
| GET    | `/orders/:id`                      | View individual order            |
| GET    | `/admin/orders`                    | View all orders (admin)          |
| PATCH  | `/admin/orders/:id/status`         | Update order status (admin)      |
| POST   | `/payment/esewa/initiate/:orderId` | Initiate eSewa payment           |

For protected routes, include your JWT token in the Postman Authorization tab using **Bearer Token**.
## API Screenshots

### 1. add product in the card
### Add Product to Cart
![Add Product to Cart](screenshots/addcart.png)
### 2. Remove product
![removeproduct](screenshots/removeproduct.png)

### 3. User Profile
![User Profile](screenshots/authprofile.png)

### 4. Add Product to Cart
![Add Product to Cart](screenshots/cart.png)

## Author

Bipana Gurung

## Project Status
- Backend API development completed.
- Core API endpoints tested successfully using Postman.
- JWT authentication and role-based authorization implemented.
- MongoDB Atlas database integration completed.
- Backend successfully deployed on Render.
- Live API endpoints tested successfully.
- eSewa sandbox payment verification and testing are still pending.

## Project Reference

**Roadmap.sh Project:** https://roadmap.sh/projects/ecommerce-api

**GitHub Repository:** https://github.com/bipana734/E-Commerce-API

**Live Deployment:** https://bipana-ecommerce-api.onrender.com


