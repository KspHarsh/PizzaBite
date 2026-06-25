# Pizza Bite Cafe – Online Food Ordering System

A production-ready web-based food ordering platform built with **React**, **Firebase**, and **PayU Payment Gateway**.

## Features

- **Landing Page** – Marketing page with hero, popular items, offers, testimonials
- **Menu Browsing** – Category-filtered menu with search and add-to-cart
- **Cart Management** – Quantity controls, auto price calculation (subtotal + 5% tax + delivery)
- **Checkout** – Delivery/pickup, guest checkout, COD/PayU payment
- **Order Tracking** – Real-time status updates via Firestore listeners
- **Admin Dashboard** – Stats, menu CRUD, order management, customer list, sales reports
- **Authentication** – Firebase Auth with role-based access (customer/admin)
- **Responsive Design** – Mobile-first UI with Killarney green theme

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite |
| Styling | Vanilla CSS (custom design system) |
| Backend | Firebase (Auth, Firestore, Storage) |
| Payment | PayU Gateway |
| Icons | React Icons |
| Notifications | React Hot Toast |

## Getting Started

### Prerequisites

- Node.js 18+
- Firebase project (create at [Firebase Console](https://console.firebase.google.com))
- PayU merchant account (for payment testing)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env` with your Firebase and PayU credentials:

```env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_PAYU_MERCHANT_KEY=your_payu_key
VITE_PAYU_SALT=your_payu_salt
VITE_PAYU_MODE=test
```

### 3. Firebase Setup

1. Enable **Email/Password** authentication in Firebase Console → Authentication
2. Create a **Firestore Database** (start in test mode, then apply rules)
3. Enable **Firebase Storage** for image uploads
4. Deploy security rules: Copy `firestore.rules` to your Firebase project

### 4. Create Admin User

1. Register a normal user account through the app
2. Open Firestore Console → `users` collection
3. Find your user document and change `role` from `"customer"` to `"admin"`

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── common/       # ProtectedRoute
│   └── layout/       # Navbar, Footer, AdminSidebar
├── contexts/         # AuthContext, CartContext
├── pages/            # Page components
│   ├── admin/        # Admin pages
│   └── *.jsx         # Customer pages
├── services/         # Firebase service modules
├── styles/           # CSS files
├── utils/            # Helper functions
├── App.jsx           # Root with routing
└── main.jsx          # Entry point
```

## Firebase Collections

| Collection | Purpose |
|-----------|---------|
| `users` | User profiles with role (customer/admin) |
| `categories` | Menu categories (Pizza, Beverages, etc.) |
| `menuItems` | Food items with price, image, availability |
| `orders` | Customer orders with items, status, payment |
| `payments` | Payment records linked to orders |

## Payment Flow

- **COD**: Order is created → status set to "pending" → confirm on delivery
- **PayU Online**: Order created → redirected to PayU → success/failure callback → order confirmation page

> ⚠️ PayU hash generation is client-side in development. Move to a server/Cloud Function for production.

## License

This project is built for educational and commercial purposes.
