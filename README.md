# 🎓 Campus Placement Tracker

> A production-grade, full-stack Campus Placement Management System (CPMS) built with React, Node.js, PostgreSQL, and Redis.

![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)

---

## 📌 Features

### For Students
- 🔐 Secure registration & JWT-based login
- 👤 Profile management (CGPA, branch, skills, resume)
- 🏢 Company listings with eligibility checker
- 📊 Application status tracking (Applied → OA → Interview → Selected/Rejected)
- 📅 Interview & OA schedule viewer
- 🧠 DSA Progress Tracker (LeetCode-style)
- 💼 ATS Resume Score Analyzer
- 📝 Interview Experience Repository

### For Coordinators
- 🏢 Company & Drive management
- 👥 Student application management
- 📆 Schedule creation (OA / Technical / HR)
- 🔔 Push notifications to students
- 📈 Placement statistics

### For Admins
- 📊 Advanced analytics dashboard
- 👤 User management (activate/deactivate)
- 🏷️ Branch-wise & company-wise placement stats
- 📦 Package distribution charts
- 🗂️ System-wide data export

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                          │
│   React 18 + TypeScript + Tailwind CSS (Vite SPA)       │
│   Zustand (state) | React Query (server state)          │
└────────────────────────┬────────────────────────────────┘
                         │ HTTPS / REST
                    ┌────▼────┐
                    │  Nginx  │ (Reverse Proxy)
                    └────┬────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│             BACKEND (Node.js + Express + TypeScript)     │
│  JWT Auth | RBAC Middleware | Rate Limiting | Helmet     │
│  Controllers → Services → Repository (Prisma ORM)       │
│  Multer (uploads) | Nodemailer (email) | Bull (queues)  │
└──────┬─────────────────┬───────────────────────────────┘
       │                 │
  ┌────▼────┐       ┌────▼────┐
  │PostgreSQL│      │  Redis  │
  │  Prisma  │      │Cache+   │
  │   ORM    │      │ Queues  │
  └──────────┘      └─────────┘
```

---

## 🗄️ Database Schema

| Table | Description |
|-------|-------------|
| `users` | Authentication & roles |
| `student_profiles` | Student academic & personal data |
| `companies` | Company listings with eligibility criteria |
| `placement_drives` | Drive details with rounds |
| `applications` | Student-drive applications with status tracking |
| `schedules` | OA/Interview scheduling |
| `notifications` | In-app notification system |
| `dsa_problems` | Problem bank (LeetCode/GFG) |
| `dsa_progress` | Per-student DSA progress |
| `interview_experiences` | Community interview experiences |
| `prep_resources` | Company-wise prep resources |

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Tailwind CSS, Vite |
| State | Zustand, React Query (TanStack) |
| Backend | Node.js, Express.js, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL 16 |
| Cache/Queue | Redis 7, Bull |
| Auth | JWT (Access + Refresh tokens), bcrypt |
| File Upload | Multer |
| Email | Nodemailer |
| Logging | Winston |
| Documentation | Swagger / OpenAPI 3.0 |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Nginx |

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### 1. Clone & Setup

```bash
git clone https://github.com/tlnarayana005/Campus_Placement_Tracker.git
cd Campus_Placement_Tracker
cp .env.example .env
# Edit .env with your credentials
```

### 2. Run with Docker (Recommended)

```bash
docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Docs: http://localhost:5000/api-docs
- Nginx: http://localhost:80

### 3. Run Locally (Manual)

```bash
# Backend
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campus.edu | Admin@123 |
| Coordinator | coordinator@campus.edu | Coord@123 |
| Student | alice@student.edu | Student@123 |

---

## 📡 API Endpoints

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
```

### Students
```
GET    /api/students/profile
PUT    /api/students/profile
POST   /api/students/resume
GET    /api/students/ats-score
GET    /api/students              (Coordinator/Admin)
```

### Companies
```
GET    /api/companies
POST   /api/companies
GET    /api/companies/:id
PUT    /api/companies/:id
DELETE /api/companies/:id
GET    /api/companies/:id/eligible-students
```

### Applications
```
POST   /api/applications
GET    /api/applications/my
PUT    /api/applications/:id/status
DELETE /api/applications/:id
```

### Analytics
```
GET    /api/analytics/overview
GET    /api/analytics/placement-rate
GET    /api/analytics/company-wise
GET    /api/analytics/branch-wise
GET    /api/analytics/package-distribution
```

Full API docs: http://localhost:5000/api-docs

---

## 🐳 Docker Services

```yaml
services:
  postgres    # PostgreSQL 16
  redis       # Redis 7
  backend     # Node.js API server
  frontend    # React dev server
  nginx       # Reverse proxy
```

---

## 🏛️ Project Structure

```
campus-placement-tracker/
├── docker-compose.yml
├── nginx/nginx.conf
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # All DB models
│   │   └── seed.ts
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── students/
│       │   ├── companies/
│       │   ├── drives/
│       │   ├── applications/
│       │   ├── schedules/
│       │   ├── notifications/
│       │   ├── dsa/
│       │   ├── analytics/
│       │   └── experiences/
│       ├── middlewares/
│       ├── jobs/
│       └── utils/
└── frontend/
    └── src/
        ├── pages/
        │   ├── auth/
        │   ├── student/
        │   ├── coordinator/
        │   └── admin/
        ├── components/
        ├── store/
        ├── hooks/
        └── api/
```

---

## 🔐 Authentication Flow

```
1. Register → Email verification → Login
2. Login → Returns: { accessToken (15min), refreshToken (7d) }
3. All API calls → Authorization: Bearer <accessToken>
4. Token expired → POST /auth/refresh → New accessToken
5. Role-based routes enforced via RBAC middleware
```

---

## 📊 Application Status Flow

```
APPLIED → OA_PENDING → OA_CLEARED → INTERVIEW_SCHEDULED → SELECTED
                                                        ↘ REJECTED
                   ↘ REJECTED
       ↘ WITHDRAWN (student can withdraw anytime before selection)
```

---

## 🧪 Testing Strategy

```bash
# Unit tests
cd backend && npm test

# Integration tests  
npm run test:integration

# Frontend tests
cd frontend && npm test
```

### Test Coverage Goals
- Auth flows: 100%
- Eligibility logic: 100%
- ATS scorer: 90%
- API endpoints: 80%

---

## 🚢 Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.prod.yml up --build -d

# Run migrations
docker exec cpt_backend npx prisma migrate deploy

# Seed initial data
docker exec cpt_backend npx ts-node prisma/seed.ts
```

---

## 🎯 Resume Description

> **Campus Placement Tracker** — Designed and developed a production-grade full-stack web application managing end-to-end campus placement processes for 500+ students. Built REST APIs (40+ endpoints) with Node.js/Express, implemented JWT-based RBAC with 3 user roles, designed a normalized PostgreSQL schema (11 tables) with Prisma ORM, integrated Redis caching & Bull job queues for async email notifications, and implemented an ATS resume scoring engine. Containerized with Docker Compose and served via Nginx reverse proxy.

---

## ❓ Interview Questions

1. Explain the JWT access/refresh token strategy and why two tokens are used.
2. How does the RBAC middleware work? How would you extend it to field-level permissions?
3. Why did you choose Prisma over raw SQL? What are the trade-offs?
4. How does the ATS scorer work? How would you improve it with NLP?
5. Explain the Bull job queue setup for email notifications.
6. How would you scale this system to 10,000 concurrent users?
7. What indexes did you add to the PostgreSQL schema and why?
8. How does the eligibility checker handle edge cases?
9. What is the N+1 query problem? Where might it occur in this project?
10. How would you implement real-time notifications (WebSockets)?

---

## 📄 License

MIT © 2024 Campus Placement Tracker
