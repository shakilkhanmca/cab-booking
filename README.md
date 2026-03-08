# 🚖 CabRush – Full-Stack Cab Booking Application

> A complete, industry-level ride-hailing platform built with **Java 17 + Spring Boot** backend and **React + Vite** frontend. Unique premium UI design (NOT an Uber clone).

---

## 🚀 Quick Start – Demo (No Backend Needed)

```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5173
```

**Demo Credentials (work offline):**

| Role   | Email               | Password   | Dashboard       |
|--------|---------------------|------------|-----------------|
| 🧑 Rider  | rider@cabapp.com    | rider123   | /rider          |
| 🚖 Driver | driver@cabapp.com   | driver123  | /driver         |
| ⚙️ Admin  | admin@cabapp.com    | admin123   | /admin          |

---

## 🏗️ Full Stack Setup

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- PostgreSQL 15 (or use H2 for dev)

### Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
# Server starts at http://localhost:8080
# H2 Console: http://localhost:8080/h2-console
```

The backend auto-seeds demo data on first run.

### Frontend (React)

```bash
cd frontend
npm install
npm run dev
# App opens at http://localhost:5173
```

### Docker (Full Stack)

```bash
# Start everything with one command
docker compose up -d

# Frontend: http://localhost:3000
# Backend:  http://localhost:8080
# DB UI:    http://localhost:5432
```

---

## 📧 Email Setup (Gmail — Free)

Edit `backend/src/main/resources/application.properties`:

```properties
spring.mail.username=your_gmail@gmail.com
spring.mail.password=your_16char_app_password
```

> Get App Password: Google Account → Security → 2-Step Verification → App passwords

Emails are sent for:
- ✅ **Email verification** on registration
- 🚖 **Ride confirmation** after booking
- 💳 **Payment receipt** after payment

---

## 🗺️ Maps (OpenStreetMap — 100% Free)

Uses **Leaflet.js** + **OpenStreetMap**. No API key required, no credit card, no rate limits.

---

## 💳 Payments (Demo Mode)

Payments are simulated — no real money, no Stripe account needed.
- Click "💳 Card", "💵 Cash" or "👛 Wallet" in payment modal
- A transaction ID is generated (e.g. `DEMO_A4F3C9B1`)
- Receipt email is sent automatically

To switch to real Stripe: add `stripe.api-key=sk_test_...` to `application.properties` and update `PaymentService.java`.

---

## 🏛️ Architecture

```
cab-booking-app/
├── backend/                    ← Spring Boot (Java 17)
│   ├── src/main/java/com/cabapp/
│   │   ├── CabAppApplication.java
│   │   ├── config/             ← JWT, Security, WebSocket, DataInitializer
│   │   │   ├── JwtUtil.java
│   │   │   ├── JwtAuthFilter.java
│   │   │   ├── SecurityConfig.java
│   │   │   ├── WebSocketConfig.java
│   │   │   └── DataInitializer.java   ← Seed data
│   │   ├── entity/             ← User, Driver, Ride, Payment, Rating
│   │   ├── repository/         ← 5 JPA Repos
│   │   ├── service/            ← AuthService, RideService, PaymentService, EmailService
│   │   └── controller/         ← Auth, Ride, Driver, Payment, Admin
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/                   ← React + Vite
│   ├── src/
│   │   ├── App.jsx             ← Router (protected routes)
│   │   ├── context/AuthContext.jsx   ← JWT + offline demo mode
│   │   ├── services/api.js           ← Axios API layer
│   │   ├── components/
│   │   │   ├── MapView.jsx           ← Leaflet/OpenStreetMap
│   │   │   ├── SidebarLayout.jsx     ← Shared sidebar nav
│   │   │   └── RateRide.jsx          ← Star rating widget
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx         ← Two-panel auth
│   │   │   ├── RegisterPage.jsx      ← Role selector (Rider/Driver)
│   │   │   ├── RiderDashboard.jsx    ← Book rides, map, payment
│   │   │   ├── DriverDashboard.jsx   ← Accept/decline, earnings
│   │   │   ├── AdminDashboard.jsx    ← Users, drivers, stats
│   │   │   └── TrackRidePage.jsx     ← Live tracking animation
│   │   └── index.css           ← Full design system
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
└── docker-compose.yml
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#080C17` (deep navy) |
| Card | `#111827` (dark slate) |
| Accent Primary | `#6C63FF` (electric indigo) |
| Accent Highlight | `#F5A623` (amber) |
| Success | `#10B981` (emerald) |
| Font Heading | Plus Jakarta Sans |
| Font Body | Inter |
| Style | Glassmorphism + subtle grid |

---

## 📡 REST API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register user/driver |
| POST | `/api/auth/login` | — | Login → JWT |
| GET | `/api/auth/verify-email?token=` | — | Email verify |
| GET | `/api/auth/me` | ✅ | Current user |
| POST | `/api/rides/fare-estimate` | — | Estimate fare |
| POST | `/api/rides/book` | ✅ RIDER | Book ride |
| GET | `/api/rides/my` | ✅ RIDER | Ride history |
| PATCH | `/api/rides/{id}/status` | ✅ | Update status |
| GET | `/api/driver/requests` | ✅ DRIVER | Active requests |
| POST | `/api/driver/accept/{id}` | ✅ DRIVER | Accept ride |
| PATCH | `/api/driver/availability` | ✅ DRIVER | Online/offline |
| POST | `/api/payments/process` | ✅ | Pay for ride |
| GET | `/api/admin/stats` | ✅ ADMIN | Platform stats |
| GET | `/api/admin/users` | ✅ ADMIN | All users |
| PATCH | `/api/admin/users/{id}/suspend` | ✅ ADMIN | Suspend user |
| PATCH | `/api/admin/drivers/{id}/verify` | ✅ ADMIN | Verify driver |

---

## 🔌 WebSocket Events (STOMP)

| Destination | Direction | Event |
|-------------|-----------|-------|
| `/topic/ride-requests` | Broadcast | New ride posted |
| `/topic/ride/{id}` | Broadcast | Status update for ride |

Connect via SockJS at `ws://localhost:8080/ws`

---

## 🛡️ Security

- **JWT RS256** tokens (24h expiry)
- **BCrypt** password hashing
- **Role-based access**: `RIDER`, `DRIVER`, `ADMIN`
- **Email verification** on signup
- **CORS** restricted to localhost:5173 / :3000

---

## 🧪 Tech Stack Summary

| Layer | Technology | Cost |
|-------|-----------|------|
| Backend | Java 17 + Spring Boot 3.2 | 🆓 Free |
| Database | PostgreSQL / H2 (dev) | 🆓 Free |
| Security | Spring Security + JWT | 🆓 Free |
| Real-time | Spring WebSocket (STOMP) | 🆓 Free |
| Maps | Leaflet + OpenStreetMap | 🆓 Free |
| Email | Gmail SMTP | 🆓 Free |
| Payment | Demo mode (Stripe-ready) | 🆓 Free |
| Frontend | React 18 + Vite 5 | 🆓 Free |
| Charts | Recharts | 🆓 Free |
| Docker | Docker Compose | 🆓 Free |

---

Built with ❤️ as an industry-level Java project demo.
