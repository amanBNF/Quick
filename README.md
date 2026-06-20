# Quick — Hyperlocal Gig Booking Platform

Book any nearby person for house cleaning, groceries, repairs, salon, car/bike service, and more — built with the MERN stack.

---

## Features

### Customer
- Browse 20+ services across 6 categories (Home, Errands, Repairs, Personal Care, Outdoor, Appliances)
- See nearby available workers per service with ratings, reviews, skills, and pricing
- Instant or scheduled booking with address and notes
- Live booking status timeline (pending → accepted → on the way → in progress → completed)
- Rate and review workers after job completion
- Full booking history

### Worker
- Register and get approved by admin before going live
- Build a profile: bio, skills, services offered, hourly rate, experience, weekly availability
- Online/offline toggle to control job visibility
- Browse and accept available jobs in real time
- Update job status through the full lifecycle, log final price
- Earnings dashboard: total earnings, this month, completed jobs, rating

### Admin
- Platform-wide dashboard: users, workers, bookings, revenue, pending approvals
- Approve or suspend worker accounts
- Manage the full service catalog (create/edit/deactivate/delete services)
- Activate/deactivate any customer or worker account
- Live view of all bookings with filtering by status
- Monthly revenue chart

---

## Tech Stack

| Layer    | Technology                          |
|----------|--------------------------------------|
| Frontend | React 18, React Router v6, Recharts  |
| Backend  | Node.js, Express 4                   |
| Database | MongoDB, Mongoose 8 (with 2dsphere geo-indexes) |
| Auth     | JWT (jsonwebtoken + bcryptjs)        |
| Validation | express-validator                  |

---

## Project Structure

```
quick/
├── server/
│   ├── index.js              # Express entry point
│   ├── seed.js                # Seeds services + demo users + worker profiles
│   ├── middleware/auth.js     # JWT protect + role authorize
│   ├── models/
│   │   ├── User.js            # customer / worker / admin, geo location
│   │   ├── Worker.js          # worker profile: skills, services, rating, earnings
│   │   ├── Service.js         # service catalog
│   │   ├── Booking.js         # full booking lifecycle + geo location
│   │   └── Review.js          # ratings + comments
│   └── routes/
│       ├── auth.js            # register, login, /me
│       ├── users.js           # profile + location update
│       ├── workers.js         # nearby search, profile, online toggle, earnings
│       ├── services.js        # service catalog CRUD
│       ├── bookings.js        # create, accept, status updates, cancel
│       ├── reviews.js         # submit + fetch reviews
│       └── admin.js           # stats, user/worker management, revenue
│
└── client/src/
    ├── App.js                 # role-based routing
    ├── context/AuthContext.js
    ├── utils/api.js           # Axios wrappers per resource
    ├── components/common/Layout.js  # role-aware sidebar
    └── pages/
        ├── LoginPage.js / RegisterPage.js / HomePage.js
        ├── customer/
        │   ├── CustomerDashboard.js
        │   ├── ServicesPage.js        # browse + search + category filter
        │   ├── WorkerListPage.js      # nearby workers for a service
        │   ├── BookingPage.js         # confirm booking form
        │   ├── MyBookingsPage.js
        │   └── BookingDetailPage.js   # status timeline + review
        ├── worker/
        │   ├── WorkerDashboard.js
        │   ├── AvailableJobsPage.js   # accept pending jobs
        │   ├── WorkerBookingsPage.js
        │   ├── WorkerProfilePage.js   # skills, services, availability
        │   └── EarningsPage.js
        └── admin/
            ├── AdminDashboard.js      # stats + revenue chart
            ├── AdminUsersPage.js
            ├── AdminWorkersPage.js    # approve/suspend
            ├── AdminBookingsPage.js   # live monitoring
            └── AdminServicesPage.js   # catalog management
```

---

## Quick Start

### Prerequisites
- Node.js >= 16
- MongoDB running locally (or a cloud URI)

### 1. Install

```bash
cd quick
npm run install-all   # installs server + client deps
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env: set MONGO_URI and JWT_SECRET
```

### 3. Seed the database

```bash
npm run seed
```

Creates:
- 20 services across 6 categories
- **Admin:** admin@quick.com / quick1234
- **Customers:** customer@quick.com, customer2@quick.com / quick1234
- **Workers:** worker@quick.com, worker2@quick.com (approved), worker3@quick.com (pending approval) / quick1234

### 4. Run

```bash
npm run dev
```

Backend on port 5000, React frontend on port 3000.

Open **http://localhost:3000**

---

## How Booking Works

1. Customer picks a service from the catalog
2. Nearby online, approved workers offering that service are shown (geo `$near` query, falls back to all online workers if location unavailable)
3. Customer picks a worker, confirms address/notes/schedule → booking created as `accepted`
   — or skips worker selection → booking created as `pending` and any worker can claim it
4. Worker accepts (if pending), then moves the job through `on_the_way` → `in_progress` → `completed`, entering final price
5. Worker's `totalEarnings` and `completedJobs` increment automatically on completion
6. Customer rates and reviews; worker's average `rating` recalculates from all reviews

---

## Worker Approval Flow

Workers register normally but are created with `isApproved: false`. They appear in Admin → Workers → Pending. Until approved:
- They won't appear in customer nearby-worker searches (`isApproved: true` is required)
- They can still log in and edit their profile, but cannot go online

---

## Geo Search

Both `User` and `Worker` models have a `2dsphere` index on `location`. The nearby-workers endpoint (`GET /api/workers/nearby`) uses MongoDB's `$near` operator with a configurable `maxDistance` (default 10km), sorted by proximity automatically.

---

## Production Build

```bash
npm run build   # builds React into client/build/
npm start       # Express serves API + static frontend together
```
