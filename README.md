# ElectroHub — Full-Stack Electronics E-commerce Website

ElectroHub is a professional single-vendor electronics e-commerce website with a customer storefront and admin dashboard.

## Features

### Customer Website
- Premium electronics homepage
- Hero banner, category section, featured products, new arrivals, offers, reviews, newsletter
- Product listing with search, category filter, brand filter, price filter, stock filter, sorting, and pagination
- Product details with gallery, specifications, warranty, delivery information, datasheet link, quantity selector, buy now, related products, reviews and ratings
- Cart with product image, quantity update, coupon code, delivery charge, discount, and final total
- Checkout with customer info, phone, city/area, address, notes, payment method, transaction ID support
- Customer login/register, account profile, order status, saved addresses, wishlist placeholder
- About, contact, FAQ, shipping, return/refund, privacy, terms, warranty, warranty claim, technical support, and product guide pages

### Admin Dashboard
- Dashboard overview with revenue, orders, pending orders, products, customers, monthly chart, best sellers, recent orders, and low-stock items
- Product CRUD with flexible specifications, featured/active toggles, image URL support, optional Cloudinary upload, and datasheet URL
- Category management
- Brand management
- Banner management
- Order management with filters, payment/order status updates, invoice view, and print invoice
- Customer management
- Coupon management

### Backend
- Node.js + Express.js API
- MongoDB + Mongoose
- JWT authentication and admin role protection
- Product, category, brand, coupon, order, banner, contact, customer, upload APIs
- Optional Cloudinary upload configuration
- Manual payment methods: COD, bKash, Nagad, Bank Transfer, Card, SSLCommerz placeholder

> Real payment gateway callbacks and email/SMS sending require production credentials from bKash/Nagad/SSLCommerz/SMTP providers. The project includes safe placeholders and admin-ready order/payment tracking.

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Lucide React
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, Multer, Cloudinary

## Installation

```bash
npm install
npm run install:all
```

Create backend environment file:

```bash
cp backend/.env.example backend/.env
```

Start MongoDB locally or set MongoDB Atlas URI in `backend/.env`.

Seed demo data:

```bash
npm run seed
```

Run development servers:

```bash
npm run dev
```

Frontend normally runs at:

```text
http://localhost:5173
```

Backend API runs at:

```text
http://localhost:5000/api
```

Health check:

```text
http://localhost:5000/api/health
```

## Demo Accounts

Admin:

```text
admin@electrohub.com
Admin@12345
```

Customer:

```text
customer@electrohub.com
Customer@12345
```

Demo coupons:

```text
WELCOME10
FAST50
```

## Important Before GitHub/Deployment

Do not upload `backend/.env`.

Use `.env.example` only and set real values in deployment dashboard.

For production, configure:

```env
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Build

```bash
npm run build
```

## Deployment Suggestion

- Frontend: Vercel / Netlify
- Backend: Render / Railway / VPS
- Database: MongoDB Atlas
- Images: Cloudinary
