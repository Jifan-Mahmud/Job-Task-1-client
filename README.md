# Fieldbook — Turf & Court Booking Platform (Client)

A full-stack sports turf and court booking web application built with **Next.js 16 (App Router, TypeScript)**, **Tailwind CSS v4**, **HeroUI v3**, and **Motion**.

- **Topic & Roles**: Turf / court hourly booking — **Player**, **Owner**, **Admin**
- **Client Repo**: https://github.com/Jifan-Mahmud/Job-Task-1-client
- **Server Repo**: https://github.com/Jifan-Mahmud/Job-Task-1-server
- **Live Client URL**: `<add-vercel-url-after-deploy>`
- **Live Server URL**: `<add-render-or-railway-url-after-deploy>`

## Problem & Solution

Booking neighborhood football turfs, badminton courts, or box cricket cages usually happens through messy messages and phone calls, leading to double-booked prime slots and unverified payments. **Fieldbook** lets players inspect real-time hourly availability, lock slots safely without conflicts, pay online via Stripe test mode, and print receipts — while owners approve reservations and admins manage users, roles, venues, and payments.

## Features

- **Role-based authentication & dashboards** (`player`, `owner`, `admin`) with email/password and Google OAuth verification
- **Private routes with `?next=` redirect** back to the intended page after login
- **Server-side search, filter, sort, and pagination** across venues (`/turfs`)
- **Interactive 7-day date & hourly slot picker** backed by live MongoDB booking status (`/turfs/[id]`)
- **Double-booking prevention** enforced on MongoDB via partial unique index (`409 Conflict`)
- **Stripe Checkout (test mode)** with server-side amount and payment verification (`/checkout` → `/checkout/success`)
- **Printable booking receipts** (`window.print()` print stylesheet on `/checkout/success` and `/bookings/[id]`)
- **Full CRUD on two collections**:
  - `turfs` (Owner create/edit/delete own venues; Admin moderation)
  - `bookings` (Player create, edit pending, cancel, delete non-paid; Owner approve/complete/cancel)
- **Admin controls**: view/search/filter all users, change role, block/unblock accounts, audit all Stripe payments
- **Real DB stats & 7-day trend chart** (Bookings / Revenue toggle) on Owner & Admin dashboards
- **Design & motion**: warm architectural daylight palette (`#f7f6f2`), single pitch-moss accent (`#1f5c3f`), Geist + Geist Mono tabular numerals, bespoke top-down SVG court blueprints, and subtle `motion.dev` entrances respecting `prefers-reduced-motion`

## Demo Login Credentials

Password for all demo accounts: `Password123!`

| Role | Email | Dashboard Route |
| --- | --- | --- |
| Player | `player@fieldbook.dev` | `/dashboard/player` |
| Owner | `owner@fieldbook.dev` | `/dashboard/owner` |
| Admin | `admin@fieldbook.dev` | `/dashboard/admin` |

## Tech Stack

- **Frontend**: Next.js 16.5 (App Router, Turbopack, Cache Components), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, HeroUI v3, `@gravity-ui/icons`, `react-hot-toast`, `motion`
- **Validation**: `zod` v4 (client + server)
- **Backend**: Node.js, Express 5, MongoDB Atlas, `jose-cjs`, `bcryptjs`, Stripe SDK

## Token Storage Explanation (Where & Why)

Express issues an `HS256` JWT via `jose-cjs` on login, registration, and Google sign-in. On the frontend, our Next.js Route Handlers (`/api/auth/login`, `/api/auth/register`, `/api/auth/google`, and `/api/backend/[...path]`) store the JWT inside an **`HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie on the Next.js origin**.

- **Why not `localStorage`?** Any injected script (XSS) can read `localStorage` and steal the token. An `HttpOnly` cookie is inaccessible to browser JavaScript.
- **Why proxy through Next.js Route Handlers?** When the client (`vercel.app`) and Express API (`onrender.com`) live on different domains, cross-origin cookies can be blocked by Safari or mobile privacy rules. Proxying through the frontend origin keeps the cookie first-party and makes reloading private routes completely reliable.

## Key Design Decision: Preventing Double Booking

Instead of relying only on a client-side disabled button or a `findOne()` check (which can fail under concurrent requests), MongoDB enforces a **partial unique index** on `{ turfId, date, timeSlot }` for active statuses (`pending`, `paid`, `approved`, `completed`). Simultaneous requests for the same slot trigger MongoDB error `11000`, which the API converts into `409 Conflict`, while cancelled slots remain outside the index so they immediately become bookable again.

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) — never commit secret keys (`STRIPE_SECRET_KEY`, `MONGO_DB_URI`, `JWT_SECRET` belong **only** in `server-side/.env`):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
# Optional (only needed if using client-side Stripe.js Elements)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
```

## Local Setup

```bash
npm install
npm run dev      # http://localhost:3000 (run server-side on port 5000 first)
npm run build    # production build + TypeScript check
npm run lint     # ESLint
```

## Deployment (Vercel)

1. Import `Job-Task-1-client` into Vercel.
2. Set `NEXT_PUBLIC_API_URL` (and `API_URL` if desired) to your live Render/Railway backend URL (no trailing slash).
3. Add `NEXT_PUBLIC_GOOGLE_CLIENT_ID` if Google OAuth is enabled.
4. Set `CLIENT_ORIGIN` on the backend to your exact Vercel domain.
5. Reloading any private route (`/dashboard/player`, `/dashboard/owner`, `/dashboard/admin`, `/bookings/[id]`) works out of the box with Next.js App Router + first-party `HttpOnly` cookie session.
