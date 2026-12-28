# PulseEMS — Employee Management System

A full-stack, production-ready **Employee Management System (EMS)** built with React, Vite, Tailwind CSS, Express.js, JWT authentication via secure HttpOnly cookies, and MongoDB Atlas with Mongoose ODM.

---

## Tech Stack

### Frontend (`/client`)
- **React.js (Vite)** & **JavaScript (ES6+)**
- **Tailwind CSS** (modern responsive UI)
- **React Router DOM** (protected & role-based routing)
- **Axios** (pre-configured with `withCredentials: true` for HttpOnly cookies)
- **React Hook Form** (validated forms for auth, employees, departments, leaves, password)
- **Recharts** (HR analytics: payroll trends, headcount by department, attendance breakdown)
- **Lucide React** (clean iconography)

### Backend (`/server`)
- **Node.js** & **Express.js** (RESTful APIs)
- **JWT authentication** stored in secure **HttpOnly cookies**
- **bcrypt** password hashing (salt rounds: 12)
- **Role-Based Access Control (RBAC)** (`admin`, `hr`, `manager`, `employee`)
- **express-validator** input validation & centralized error handling
- **helmet**, **cors**, **express-rate-limit**, **morgan** security & observability middleware

### Database
- **MongoDB Atlas** with **Mongoose ODM** (schemas, indexes, virtuals, pagination, aggregation pipelines)

---

## Project Structure

```text
Employee Management System/
├── client/                  # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── api/             # Axios client configuration
│   │   ├── components/      # Layout, Modal, Badge, StatCard, ProtectedRoute
│   │   ├── context/         # AuthContext, ToastContext
│   │   ├── pages/           # Login, Register, Dashboard, Employees, Departments, Attendance, Leaves, Payroll, Settings
│   │   └── utils/           # Currency/date/time formatting helpers
│   └── vite.config.js       # Dev proxy to backend API
├── server/                  # Express + Mongoose REST API
│   ├── src/
│   │   ├── config/          # Environment & MongoDB Atlas connection
│   │   ├── controllers/     # Route business logic
│   │   ├── middleware/      # JWT auth, RBAC, validation, error handling
│   │   ├── models/          # User, Department, Employee, Attendance, LeaveRequest, Payroll
│   │   ├── routes/          # Modular REST endpoints
│   │   ├── utils/           # ApiError, asyncHandler, JWT cookie helpers
│   │   ├── app.js           # Express app setup
│   │   ├── server.js        # Server entrypoint with graceful shutdown
│   │   └── seed.js          # Sample data seeder
│   └── tests/               # Node test runner API smoke tests
└── package.json             # Root convenience scripts
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy the example environment file for the backend:
```bash
cp server/.env.example server/.env
```
Update `server/.env` with your **MongoDB Atlas** connection string and a strong `JWT_SECRET`:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ems_db?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret_key
```

### 3. Seed Sample Data (Optional)
```bash
npm run seed
```
Demo accounts created by the seed script (password for all: `Password@123`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ems.io` | `Password@123` |
| **HR** | `hr@ems.io` | `Password@123` |
| **Manager** | `manager@ems.io` | `Password@123` |
| **Employee** | `employee@ems.io` | `Password@123` |

### 4. Run in Development
Start the backend and frontend in two separate terminals:
```bash
# Terminal 1 — Backend (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:client
```

### 5. Testing & Production Build
```bash
# Run backend API smoke tests
npm test

# Build frontend for production
npm run build
```

---

## Single-Project Vercel Deployment (Frontend + Backend)

This repository is configured as a **unified Vercel full-stack app**:
- `client/dist` is served as a static React SPA.
- `/api/*` is routed to the Express serverless function at [api/index.js](api/index.js).
- Both run under the **same domain**, so no separate backend host or `VITE_API_URL` is needed.

### Environment Variables in Vercel
Add these under **Vercel → Project Settings → Environment Variables**:

| Key | Value | Required |
| :--- | :--- | :--- |
| `MONGODB_URI` | Your MongoDB Atlas `mongodb+srv://...` URI | Yes |
| `JWT_SECRET` | A long random secret string (32+ chars) | Yes |
| `NODE_ENV` | `production` | Recommended |
| `JWT_EXPIRES_IN` | `7d` | Optional |
| `COOKIE_NAME` | `ems_token` | Optional |

*(Make sure MongoDB Atlas **Network Access** allows `0.0.0.0/0` so Vercel Serverless Functions can connect.)*

---

## REST API Overview

| Prefix | Endpoints | Access |
| :--- | :--- | :--- |
| `/api/health` | `GET /` | Public |
| `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PATCH /password` | Public / Auth |
| `/api/dashboard` | `GET /stats` | Admin, HR, Manager |
| `/api/employees` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | RBAC-protected |
| `/api/departments` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | RBAC-protected |
| `/api/attendance` | `GET /`, `GET /today`, `POST /check-in`, `POST /check-out`, `POST /mark` | Auth / RBAC |
| `/api/leaves` | `GET /`, `POST /`, `PATCH /:id/review`, `PATCH /:id/cancel` | Auth / RBAC |
| `/api/payroll` | `GET /`, `POST /`, `POST /generate-monthly`, `PATCH /:id` | Auth / HR / Admin |
