# 💈 BarbaeQ — Real-Time Salon & Barber Queue SaaS Platform

[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?logo=vite)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4.21-lightgrey?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose-47A248?logo=mongodb)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Real--time-black?logo=socket.io)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux)](https://redux-toolkit.js.org/)

> **Your Queue, Simplified.** A modern multi-tenant, real-time barber & salon appointment SaaS platform with live queue tracking, chair assignment, delay buffers, walk-in management, and multi-role operations.

---

## 📌 Table of Contents
- [✨ Key Features by Role](#-key-features-by-role)
- [🔐 Security, Performance & Scalability](#-security-performance--scalability)
- [🛠️ Tech Stack](#️-tech-stack)
- [🏗️ System Architecture & Workflow](#️-system-architecture--workflow)
- [📂 Project Structure](#-project-structure)
- [📊 Database Models & Relationships](#-database-models--relationships)
- [⚡ Real-Time Queue & ETA Algorithm](#-real-time-queue--eta-algorithm)
- [🚀 Quick Start & Installation](#-quick-start--installation)
- [⚙️ Environment Variables](#️-environment-variables)
- [📡 API Endpoint Reference](#-api-endpoint-reference)
- [📄 License](#-license)

---

## ✨ Key Features by Role

### 👤 1. Customer Experience
- **Salon Discovery**: Search approved salons, explore photo galleries, operational hours, verified ratings, and service menus.
- **3-Step Guided Booking**:
  1. *Select Services*: Multi-select services with transparent duration and price breakdown.
  2. *Choose Barber Chair*: Real-time barber selection showing availability (On-Duty vs. Off-Duty with disabled guards).
  3. *Review & Token Reserve*: Zero-advance booking confirmation.
- **Live Queue Tracking**: Real-time queue position counter, estimated wait time (ETA), and live stage stepper (Pending $\to$ In Line $\to$ In Service $\to$ Completed).
- **Post-Visit Reviews**: Rate both salon ambience and barber craft with star ratings and detailed feedback.

### ✂️ 2. Barber Station Dashboard
- **Station Chair Controls**: One-click toggle between **Active / On Duty** and **On Break**.
- **Booking Request Approvals**: Accept or reject incoming online customer booking requests with automatic sequential queue generation.
- **Walk-in Handling**: Built-in modal to instantly register walk-in customers into the queue.
- **Queue Delays Buffer**: Add live $+5\text{m}$, $+10\text{m}$, or $+15\text{m}$ buffer delays when haircuts run longer, automatically synchronizing ETAs for all waiting customers.
- **Execution Lifecycle**: One-click actions to *Start Service*, *Complete Service*, *Mark No-Show*, or *Cancel*.

### 🏬 3. Salon Owner Operations & Business Intelligence
- **Salon Setup & Verification**: Register salon details, location, phone, operational hours, and storefront photos for platform approval.
- **Staff & Catalog Management**: Add and manage barbers, assign service catalogs, and configure custom pricing.
- **Visual Analytics Suite (Recharts)**:
  - **KPI Metric Cards**: Real-time counts for Today's Revenue, Today's Bookings, Completed, Cancelled, and No-Shows.
  - **7-Day Revenue Trend (Area Chart)**: Daily revenue tracking from completed visits.
  - **Customer Volume (Stacked Bar Chart)**: Volume breakdown of completed vs. other bookings.
  - **Outcome Breakdown (Donut Chart)**: Visual share of Completed, Cancelled, and No-Show appointments.
- **Live Shop Operations Switch**: One-click toggle to open or close the salon.

### 🛡️ 4. Super Admin Moderation
- **Shop Approval Queue**: Review newly registered salon submissions with photo verification and one-click Approval/Rejection.
- **Platform Moderation**: Enable or deactivate non-compliant shops and oversee platform-wide statistics.

---

## 🔐 Security, Performance & Scalability
- **Email OTP Verification & Password Recovery**:
  - Registration verifies new email addresses via a **6-digit Redis-backed OTP** (5-minute TTL, 120s resend cooldown, max 6 sends per 30 minutes, max 5 wrong attempts) while preserving password-confirmed multi-role linking for existing phone accounts.
  - Self-service **Forgot Password** (`/forgot-password`) resets account passwords using an email OTP sent asynchronously.
- **Background Email Queue (BullMQ + Nodemailer)**: Dedicated `worker` process (`workers/email.worker.js`) consuming `email-queue` from Redis (`otp-email`, `password-reset-otp-email`, and `welcome-email`) with automatic retries and exponential backoff.
- **Nginx Load Balancing**: Reverse-proxy round-robin load balancing (`nginx/nginx.conf`) on port `5000` across 3 Express API replicas (`server1`, `server2`, `server3` on ports `7001`–`7003`) with `X-Forwarded-For`, WebSocket upgrade headers, and `trust proxy`.
- **Distributed Redis Rate Limiting**: Shared fixed-window rate limiting across all API replicas (`100 req / 60s` on `/api`, `15 req / 15m` on `/api/auth/send-otp`, `/api/auth/forgot-password/send-otp`, `/api/auth/reset-password`, `/api/auth/register`, and `/api/auth/login`).
- **Redis Caching**: Shared `ioredis` caching with TTLs and deterministic $O(1)$ version/key invalidation for approved shop listings, shop details, service menus, barber listings, reviews, and owner appointment analytics.
- **Database Read Scaling & High Availability**: 3-node MongoDB 8 replica set (`rs0` across `mongo1`, `mongo2`, `mongo3`) using `secondaryPreferred` read preference to offload reads onto secondaries, paired with `.read('primary')` safeguards on read-after-write and queue-number generation queries.

---

## 🛠️ Tech Stack

### **Frontend**
- **Core**: React 18 (Vite SPA)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit` + `react-redux`)
- **Routing**: React Router DOM v6 with role-based layout and authentication guards
- **Styling**: Tailwind CSS 3 with custom neutral/amber/emerald design system
- **Charts & Visualizations**: Recharts
- **Icons**: Lucide React + React Icons
- **Notifications**: React Hot Toast
- **Form Validation**: Zod + native input sanitization

### **Backend & Worker**
- **Runtime**: Node.js 20 (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB 8 Replica Set (`rs0`) via Mongoose 8 (`secondaryPreferred` reads + primary read-after-write safeguards)
- **Caching, Rate Limiting & Queue**: Redis 7 (`ioredis`) & BullMQ (`workers/email.worker.js`)
- **Email Delivery**: Nodemailer (Gmail SMTP for registration OTP, password-reset OTP, and welcome emails)
- **Authentication**: JWT (JSON Web Tokens) with HTTP-only cookies & Bcrypt.js
- **Real-Time Engine**: Socket.io
- **Media & File Storage**: Cloudinary with Multer Storage Cloudinary
- **Request Validation**: Zod validation middleware

### **Infrastructure**
- **Nginx (`nginx:alpine`)** reverse proxy & round-robin load balancer
- **Docker & Docker Compose** multi-container stack

---

## 🏗️ System Architecture & Workflow

```
React Frontend (client/ — Vite + Redux)
        │
        ▼ (HTTP / WebSocket / JWT Cookie + Bearer Token)
Nginx Load Balancer (nginx/nginx.conf — Port 5000)
        │
        ├──► server1 (Express API :7001)
        ├──► server2 (Express API :7002)
        └──► server3 (Express API :7003)
                │
                ├──► Redis (Cache, Rate Limiting, OTPs, BullMQ Queue)
                │         │
                │         └──► Email Worker (workers/email.worker.js → Nodemailer SMTP)
                │
                └──► MongoDB Replica Set rs0 (mongo1–mongo3: Primary writes + Secondary reads)
```

### End-to-End Booking & Queue Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Frontend as React Client
    participant Backend as Express API / Sockets
    participant Database as MongoDB
    actor Barber

    Customer->>Frontend: Selects Services & Available On-Duty Barber
    Customer->>Frontend: Submits Zero-Advance Booking
    Frontend->>Backend: POST /api/appointments/book
    Backend->>Database: Creates Appointment (Status: PENDING_APPROVAL)
    Backend-->>Barber: Real-Time Notification (New Request)
    Barber->>Backend: PUT /api/appointments/:id/approve
    Backend->>Database: Generates Next Queue # (Status: WAITING)
    Backend-->>Customer: Real-Time Socket Event (Queue Position & ETA)
    Barber->>Backend: PUT /api/appointments/:id/start (Status: IN_SERVICE)
    Barber->>Backend: PUT /api/appointments/:id/complete (Status: COMPLETED)
    Customer->>Frontend: Submits Rating & Review for Shop & Barber
```

---

## 📂 Project Structure

```
BarbaeQ/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/               # LoginPage, RegisterPage (OTP), ForgotPasswordPage
│   │   │   ├── barber/
│   │   │   ├── customer/
│   │   │   └── owner/
│   │   ├── redux/
│   │   ├── routes/
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
├── server/                         # Express API + BullMQ email worker
│   ├── config/                     # db.js, env.js, redis.js, mailer.js, cloudinary.js
│   ├── controllers/
│   ├── middlewares/                # auth.js, upload.js, rateLimit.middleware.js
│   ├── models/
│   ├── queues/                     # email.queue.js (BullMQ)
│   ├── routes/
│   ├── services/                   # business logic, email.service.js, Redis caching
│   ├── sockets/
│   ├── utils/                      # cache.js, constants.js, formatError.js
│   ├── validators/                 # Zod schemas
│   ├── workers/                    # email.worker.js (OTP, password reset & welcome emails)
│   ├── Dockerfile
│   ├── app.js
│   ├── server.js
│   └── package.json
├── nginx/
│   └── nginx.conf                  # Upstream round-robin load balancer config
├── docker-compose.yml              # Full multi-container stack
├── .env.example
└── README.md
```

---

## 📊 Database Models & Relationships

```mermaid
erDiagram
    User ||--o{ Shop : "owns"
    User ||--o{ Barber : "profile"
    User ||--o{ Appointment : "books"
    User ||--o{ Review : "writes"

    Shop ||--o{ Barber : "employs"
    Shop ||--o{ Service : "offers"
    Shop ||--o{ Appointment : "hosts"
    Shop ||--o{ Review : "receives"

    Barber ||--o{ Appointment : "serves"
    Barber ||--o{ Review : "rated in"

    Appointment ||--o| Review : "yields"
```

---

## ⚡ Real-Time Queue & ETA Algorithm

Each barber station calculates estimated wait times dynamically in real-time:

$$\text{Estimated Wait (ETA)} = \text{Remaining Time of In-Service Cut} + \sum_{i=1}^{N} \text{Duration}(\text{Appointment}_i) + \text{Barber Delay Minutes}$$

- **`Appointment_i`**: All active appointments waiting ahead in line for that specific barber.
- **`Barber Delay Minutes`**: Real-time buffer added by the barber if current service takes longer.

---

## 🚀 Quick Start & Installation

### Option A: Docker Compose (Recommended)
Starts `client` (`5173`), `nginx` (`5000`), `server1`–`server3` (`7001`–`7003`), `worker`, `redis` (`6379`), and `mongo1`–`mongo3` (`27017`–`27019` initialized as replica set `rs0`):

```bash
# 1. Configure environment variables
cp .env.example .env

# 2. Build and start the full stack
docker compose up --build
```

- **Frontend:** `http://localhost:5173`
- **Load-Balanced API (Nginx):** `http://localhost:5000/api`

---

### Option B: Local Development (Without Docker)
Make sure a MongoDB replica set and Redis server are running locally, then start the API, email worker, and frontend in separate terminals:

```bash
# 1. Backend API
cd server
npm install
npm run dev

# 2. Email Worker (in another terminal)
cd server
node workers/email.worker.js

# 3. Frontend (in another terminal)
cd client
npm install
npm run dev
```

- **Backend API:** `http://localhost:5000`
- **Frontend:** `http://localhost:5173`

---

## ⚙️ Environment Variables

Create a `.env` file in the project root (`BarbaeQ/.env`):

```env
# MongoDB Replica Set
MONGODB_URI=mongodb://mongo1:27017,mongo2:27017,mongo3:27017/BarbaeQ_DB?replicaSet=rs0

# Backend
PORT=5000
NODE_ENV=development
REDIS_URL=redis://redis:6379

JWT_SECRET=your_jwt_super_secret_key_here
JWT_EXPIRE=7d

# Frontend (browser-accessible URLs)
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email (SMTP)
EMAIL_USER=your_smtp_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
```

*(For local non-Docker execution, point `MONGODB_URI` to a local/Atlas MongoDB replica set URI and `REDIS_URL` to `redis://localhost:6379`.)*

---

## 📡 API Endpoint Reference

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Send 6-digit registration OTP (or detect existing multi-role phone) | Public (Rate-Limited) |
| `POST` | `/api/auth/register` | Verify email OTP & register user (or confirm existing password for multi-role) | Public (Rate-Limited) |
| `POST` | `/api/auth/login` | Login user & issue HTTP-only JWT (or temp token for role selection) | Public (Rate-Limited) |
| `POST` | `/api/auth/forgot-password/send-otp` | Send 6-digit password reset OTP to registered email | Public (Rate-Limited) |
| `POST` | `/api/auth/reset-password` | Verify reset OTP & set new password | Public (Rate-Limited) |
| `POST` | `/api/auth/select-role` | Select active role on multi-role login | Public |
| `POST` | `/api/auth/switch-role` | Switch active role context | Authenticated |
| `POST` | `/api/auth/logout` | Logout user & clear cookie | Authenticated |
| `GET` | `/api/auth/me` | Get current logged-in user profile | Authenticated |
| `PATCH` | `/api/auth/profile` | Update user profile & avatar | Authenticated |
| `PATCH` | `/api/auth/change-password` | Update password using current password | Authenticated |

### 🏬 Shops (`/api/shops`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/shops` | List approved salons with city & search filters (Redis-cached) | Public |
| `GET` | `/api/shops/:id` | Get salon details (Redis-cached) | Public |
| `POST` | `/api/shops` | Register a new salon with verification documents | Shop Owner |
| `PATCH` | `/api/shops/:id` | Update salon details or Open/Closed toggle | Shop Owner |
| `GET` | `/api/shops/my` | Get current owner's salon profile | Shop Owner |
| `GET` | `/api/shops/:shopId/queue` | Get live queue status for all barbers in a shop | Public |
| `GET` | `/api/shops/:shopId/appointments` | Get shop appointment history & analytics (Redis-cached) | Shop Owner |

### ✂️ Barbers & Services (`/api`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/shops/:shopId/barbers` | Get all barbers in a shop (Redis-cached) | Public |
| `POST` | `/api/shops/:shopId/barbers` | Add a barber to shop | Shop Owner |
| `PATCH` | `/api/barbers/:id` | Update barber profile or active status | Shop Owner |
| `DELETE` | `/api/barbers/:id` | Soft-delete barber from shop | Shop Owner |
| `GET` | `/api/shops/:shopId/services` | Get services menu for a shop (Redis-cached) | Public |
| `POST` | `/api/shops/:shopId/services` | Add service to shop | Shop Owner |
| `PATCH` | `/api/services/:id` | Update service details | Shop Owner |
| `DELETE` | `/api/services/:id` | Delete service | Shop Owner |

### 📅 Appointments & Barber Station (`/api/appointments`, `/api/barber`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/appointments` | Book an appointment with an on-duty barber | Customer |
| `GET` | `/api/appointments/my` | Get current customer's appointments | Customer |
| `GET` | `/api/appointments/:id` | Get appointment details & live queue position | Authenticated |
| `PATCH` | `/api/appointments/:id/cancel` | Cancel pending/waiting booking | Customer |
| `POST` | `/api/barber/walk-in` | Add an in-store walk-in to queue | Barber |
| `GET` | `/api/barber/queue` | Get live queue line for barber station | Barber |
| `GET` | `/api/barber/appointments` | Get barber appointment history | Barber |
| `GET` | `/api/barber/profile` | Get current barber station profile | Barber |
| `PATCH` | `/api/barber/availability` | Toggle On-Duty / On-Break status | Barber |
| `PATCH` | `/api/barber/delay` | Adjust live queue buffer delay (mins) | Barber |
| `POST` | `/api/barber/appointments/:id/approve` | Approve customer booking into queue | Barber |
| `POST` | `/api/barber/appointments/:id/reject` | Reject customer booking | Barber |
| `POST` | `/api/barber/appointments/:id/start` | Start in-chair haircut service | Barber |
| `POST` | `/api/barber/appointments/:id/complete` | Complete service | Barber |
| `POST` | `/api/barber/appointments/:id/no-show` | Mark customer as no-show | Barber |

### ⭐ Reviews (`/api/reviews`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reviews` | Submit/update review for shop & barber | Customer (Completed only) |
| `GET` | `/api/reviews/shop/:shopId` | Get reviews for a salon (Redis-cached) | Public |
| `GET` | `/api/reviews/barber/:barberId` | Get reviews for a barber (Redis-cached) | Public |
| `GET` | `/api/reviews/my` | Get customer's submitted reviews | Customer |
| `GET` | `/api/reviews/my-barber` | Get reviews for logged-in barber | Barber |

### 🛡️ Admin Moderation (`/api/admin`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/shops/pending` | List pending shop applications | Admin |
| `GET` | `/api/admin/shops/approved` | List approved shops | Admin |
| `GET` | `/api/admin/shops/rejected` | List rejected shops | Admin |
| `GET` | `/api/admin/shops/:id/details` | Get full shop, barbers & services details | Admin |
| `POST` | `/api/admin/shops/:id/approve` | Approve shop application | Admin |
| `POST` | `/api/admin/shops/:id/reject` | Reject shop application | Admin |
| `PATCH` | `/api/admin/shops/:id/status` | Activate / Deactivate shop | Admin |
| `DELETE` | `/api/admin/shops/:id` | Delete shop and associated records | Admin |

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
