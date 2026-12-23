# Paila Goods — Next.js E-Commerce with eSewa ePay v2

A full-stack e-commerce storefront and admin panel built with **Next.js 16 (App Router, Server Actions, Proxy)**, **Prisma + SQLite**, session-based authentication, and **eSewa ePay v2** payment integration.

## Features

- **Editorial Storefront (`/`)** — Hero banner, category filters, search, sorting, responsive 3×2 product catalog pulled from SQLite via Prisma, and low-stock indicators.
- **Product Detail Pages (`/products/[slug]`)** — Full specifications, live stock status, quantity selector, Add to Bag, and direct Buy Now with eSewa.
- **Persistent Cart Drawer** — Client-side bag persisted in `localStorage` with live quantity controls and free-delivery progress threshold (Rs. 5,000).
- **eSewa ePay v2 Checkout (`/checkout`)** — Server-validated pricing and inventory, automatic HMAC-SHA256 signature generation, signed POST form redirect to eSewa (`rc-epay.esewa.com.np` in sandbox), callback signature verification (`/api/esewa/success`), and server-to-server Transaction Status Check API reconciliation.
- **Order Receipts (`/orders/[id]`)** — Printable order receipts with eSewa reference code, verification badge, and retry payment button for unpaid orders.
- **Authentication (`/login`)** — Bcrypt password hashing with SHA-256 hashed DB-backed `HttpOnly` sessions. Supports both admin sign-in and customer account registration.
- **Protected Admin Panel (`/admin`)**
  - **Overview (`/admin`)** — Revenue KPIs, paid order counts, active products, recent orders, and low-stock alerts.
  - **Products (`/admin/products`)** — Full CRUD via Next.js Server Actions, local image uploads (`/api/uploads/[filename]`) or image URLs, category quick-add, featured/visibility toggles, and delete confirmation.
  - **Orders (`/admin/orders`)** — Status filtering, inline fulfillment status updates, and live **Verify eSewa** reconciliation button.
  - **eSewa Payments (`/admin/payments`)** — Full transaction ledger showing UUIDs, ref IDs, signature validity, status, and raw JSON payloads.

## Quick Start

1. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
2. Configure environment variables (`.env` is already created with sandbox defaults; see `.env.example`):
   ```env
   DATABASE_URL="file:./dev.db"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ESEWA_ENV="sandbox"
   ESEWA_PRODUCT_CODE="EPAYTEST"
   ESEWA_SECRET_KEY="8gBm/:&EnhH.1/q"
   ```
3. Push schema and seed the database (already initialized):
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Default Seeded Credentials

- **Admin Panel (`/login` → `/admin`)**
  - Email: `admin@paila.com.np`
  - Password: `AdminPassword123!`
- **Customer Demo Account**
  - Email: `aarav@example.com`
  - Password: `Customer123!`
- **eSewa Sandbox Wallet Test Credentials** (used on eSewa's sandbox checkout page)
  - eSewa ID: `9711111111` (or `9711111112`)
  - Password: `Nepal@123`
  - MPIN: `1122`
  - Token / OTP: `123456`

## Switching eSewa to Production

Update your `.env` values:
```env
ESEWA_ENV="production"
ESEWA_PRODUCT_CODE="YOUR_LIVE_MERCHANT_CODE"
ESEWA_SECRET_KEY="YOUR_LIVE_SECRET_KEY"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```
This automatically switches the form action to `https://epay.esewa.com.np/api/epay/main/v2/form` and status verification to `https://esewa.com.np/api/epay/transaction/status/`.
