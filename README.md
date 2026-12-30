# EcoPulse — Smart Waste Collection & Recycling Platform

Full-stack Smart Waste Collection & Recycling Platform built with **Next.js (App Router)**, **ShadCN UI (Base UI)**, **Tailwind CSS**, **Framer Motion**, **BetterAuth + MongoDB Adapter + JWT**, **Express.js**, **Mongoose**, **Stripe**, **Cloudinary**, **Recharts**, and **Google Gemini AI**.

## Project Structure

- `Web/` — Next.js App Router frontend + BetterAuth server & client
- `Api/` — Express.js + MongoDB/Mongoose REST API + Stripe + Cloudinary + Gemini AI

## Setup & Running Locally

### 1. Backend (`Api/`)
```bash
cd Api
npm install
npm run seed:admin
npm run seed:categories
npm run seed:areas
npm run seed:centers
npm run dev
```

### 2. Frontend (`Web/`)
```bash
cd Web
npm install
npm run dev
```

## Roles & Dashboards
- **Customer:** `/dashboard` (public registration creates Customer accounts only)
- **Operator:** `/operator/dashboard` (created by Admin only)
- **Admin:** `/admin/dashboard` (seeded via `npm run seed:admin`)
