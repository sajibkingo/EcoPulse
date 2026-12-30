# EcoPulse — Smart Waste Collection & Recycling Platform

EcoPulse is a full-stack **Smart Waste Collection & Recycling Platform** built to connect households and businesses with field collection operators and administrators in one transparent, accountable workflow—from doorstep pickup scheduling and weight-verified Stripe billing to recyclable sorting and MongoDB analytics.

---

## Key Features

- **Public Website:**
  - Modern animated **Home Page** (Hero, Dynamic Waste Categories from MongoDB, Why Choose Us, 5-Step How It Works, Recycling Awareness, Interactive Impact Estimator, Testimonials & FAQ).
  - **Our Services** (`/services`), **Waste Categories** (`/waste-categories`) with live search & details modal, **About Us** (`/about`), **Privacy Policy** (`/privacy-policy`), and **Terms & Conditions** (`/terms`).
  - Authentication-aware **Navbar** and **Footer** (with X social link).
- **Authentication & Role-Based Access Control (RBAC):**
  - Powered by **BetterAuth** + **MongoDB Adapter** + **JWT (`Bearer <token>`)** + **Google OAuth**.
  - Public registration creates **Customer** accounts only (`min 6 chars + at least 1 capital letter`).
  - **Admin** accounts are provisioned securely via seed script; **Operator** accounts are created exclusively by Admin.
  - Protected Next.js dashboard layouts and Express JWT + Role middleware (`CUSTOMER`, `OPERATOR`, `ADMIN`).
- **Role-Based Dashboards:**
  - **Customer (`/dashboard`):** 6 KPI overview cards, 5-step Request Pickup wizard with Cloudinary waste photo uploads, searchable/filterable/sortable My Requests, 7-stage status timeline, cancellation before collection, Stripe checkout & server-side verification, Payment History receipts, and Profile management.
  - **Operator (`/operator/dashboard`):** 6 KPI cards & Recharts visualizations, Assigned Requests management, Pickup Scheduling, Actual Weight & Collection Proof recording, backend-verified Final Fee confirmation, and Waste Sorting (`Recyclable + Non-Recyclable = Actual Weight`) before marking `COMPLETED`.
  - **Admin (`/admin/dashboard`):** 9 KPI cards & 7 MongoDB Aggregation Recharts visualizations, full CRUD for Waste Categories, Operators, and Service Areas (with safe delete-or-deactivate & custom confirmation dialogs), and Request Review (Approve & Assign, Reassign, Reject with reason).
- **Gemini AI Assistant:**
  - Floating **EcoPulse AI** chatbot (`POST /api/ai/chat`, `gemini-3.5-flash-lite`) injected with live active waste categories from MongoDB to guide users on sorting, recycling, and pickup scheduling.
- **Extras & Polish:**
  - MongoDB-backed In-App Notifications (`NotificationBell`), Cloudinary image uploads with Multer validation, custom `404`, `500`, `401 Unauthorized`, and `403 Access Denied` pages, skeleton loaders, and full mobile/tablet/desktop responsiveness.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`Web/`)** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, ShadCN UI (Base UI), Framer Motion, Recharts, Lucide React |
| **Auth & Security** | BetterAuth, MongoDB Adapter, JWT (`jose` JWKS verification), Google OAuth |
| **Backend (`Api/`)** | Node.js, Express.js 5, MongoDB, Mongoose |
| **Payments** | Stripe Checkout & Server-Side Session Verification |
| **AI & Media** | Google Gemini API (`@google/genai`), Cloudinary + Multer |

---

## Project Structure

```text
EcoPulse/
├── Api/                                # Express.js + MongoDB REST API
│   ├── src/
│   │   ├── config/                     # db.js, cloudinary.js, gemini.js
│   │   ├── controllers/                # Route handlers & MongoDB aggregations
│   │   ├── middlewares/                # auth, role, upload, error middlewares
│   │   ├── models/                     # User, Category, Area, RecyclingCenter, CollectionRequest, Payment, Notification
│   │   ├── routes/                     # Express API routes
│   │   ├── scripts/                    # seedAdmin.js, seedCategories.js, seedAreas.js, seedCenters.js
│   │   ├── utils/                      # feeCalculator.js, notify.js, password.js, requestNumber.js
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── .env
├── Web/                                # Next.js App Router Frontend
│   ├── app/
│   │   ├── (public)/                   # Home, About, Services, Waste Categories, Privacy Policy, Terms
│   │   ├── (auth)/                     # Login & Register
│   │   ├── (dashboards)/               # Protected Customer, Operator & Admin Dashboards
│   │   ├── api/auth/[...all]/          # BetterAuth API handler
│   │   ├── unauthorized/               # Custom 401 page
│   │   ├── access-denied/              # Custom 403 page
│   │   ├── not-found.tsx               # Custom 404 page
│   │   └── error.tsx                   # Custom 500 page
│   ├── components/                     # Shared, Home, Dashboard, AI Assistant & UI components
│   ├── lib/                            # auth.ts, auth-client.ts, auth-guard.ts, api.ts, formatters.ts, mongodb.ts
│   ├── public/images/                  # Hero banner, anime AI avatar & category illustrations
│   ├── package.json
│   └── .env
├── .gitignore
└── README.md
```

---

## Collection & Payment Workflow

1. **Request Lifecycle (`status`):**
   `REQUESTED` → `APPROVED` → `SCHEDULED` → `COLLECTED` → `AWAITING_PAYMENT` → `PAID` → `COMPLETED`
   *(Alternative terminal states: `REJECTED`, `CANCELLED`)*
2. **Payment Lifecycle (`paymentStatus`):**
   `UNPAID` → `PENDING` → `PAID` *(or `FAILED`, retryable by Customer)*
3. **Final Fee Formula (Backend-Calculated):**
   `Final Fee = Sum of (Actual Collected Weight × Saved Price per KG)`
4. **Recycling Validation:**
   `Recyclable Weight + Non-Recyclable Weight = Actual Collected Weight`

---

## Local Setup & Installation

### 1. Clone the Repository
```bash
git clone https://github.com/sajibkingo/EcoPulse.git
cd EcoPulse
```

### 2. Backend Setup (`Api/`)
```bash
cd Api
npm install
```

Create `Api/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eco-pulse?retryWrites=true&w=majority
CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_better_auth_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_api_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
```

Seed initial Admin, Categories, Service Areas, and Recycling Centers:
```bash
npm run seed:admin
npm run seed:categories
npm run seed:areas
npm run seed:centers
```

Start the Express API server:
```bash
npm run dev
```

### 3. Frontend Setup (`Web/`)
```bash
cd ../Web
npm install
```

Create `Web/.env`:
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/eco-pulse?retryWrites=true&w=majority
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Start the Next.js development server:
```bash
npm run dev
```

---

## Deployment Guide

Both applications can be deployed independently from this same repository by setting the **Root Directory**:

- **Frontend (`Web/`) on Vercel:**
  - Set **Root Directory** to `Web`.
  - Add production environment variables (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
  - Add `https://<your-frontend-domain>/api/auth/callback/google` to Google Cloud Console Authorized Redirect URIs.
- **Backend (`Api/`) on Render / Railway:**
  - Set **Root Directory** to `Api`.
  - Build Command: `npm install` | Start Command: `npm start`.
  - Set `CLIENT_URL` and `BETTER_AUTH_URL` to your deployed frontend URL, plus `MONGODB_URI`, `STRIPE_SECRET_KEY`, `CLOUDINARY_*`, and `GEMINI_API_KEY`.

---

## Roles & Default Seeded Admin

| Role | Dashboard Route | Creation Method |
| :--- | :--- | :--- |
| **Customer** | `/dashboard` | Public registration (`/register`) or Google OAuth |
| **Operator** | `/operator/dashboard` | Created by Admin (`/admin/operators`) |
| **Admin** | `/admin/dashboard` | Seeded via `npm run seed:admin` (`admin@ecopulse.com` / `Admin@123456`) |
