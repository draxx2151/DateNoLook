# dateNoLook

An exclusive single-campus college dating platform built around blind-first connections, symmetric department/batch privacy blocking, and mutual-consent identity reveal.

> **Project Status:** Phases 1–6 (frontend prototype) and Phases 7A–7B (backend architecture + PostgreSQL/Prisma auth & campus foundation) are implemented. The frontend currently runs on simulated mock data and `localStorage`, while the Phase 7B backend API lives in [`server/`](./server) ready for subsequent integration phases.

---

## Key Features

### Frontend (Phases 1–6)
- **Configurable Single-Campus Landing & Verification:** Domain-validated student email entry, 6-digit OTP verification flow, and college ID upload fallback (`/verify`, `/verify/otp`, `/verify/id`, `/verify/pending`, `/verify/success`).
- **Multi-Step Student Onboarding (`/onboarding`):** Age validation (18+), centralized department & batch selection, profile photo & prompts, interests, campus vibe questionnaire, and independent privacy configuration for each mode.
- **Two-Way Privacy Blocker:** Symmetric mutual-invisibility engine (`canUsersSeeEachOther`) ensuring that if Student A blocks a department or graduation batch in Standard or Anonymous mode, neither discovers the other.
- **Dual-Mode Discovery (`/discover`):**
  - **Standard Dating Mode:** Full student profiles, shared interests, deterministic compatibility score, and filters.
  - **Anonymous Casual Mode:** Heavily veiled avatar, randomized non-identifying alias, vibe tags, and sanitized view models preventing identity exposure prior to reveal.
- **Matches & Real-Time Style Chat (`/matches`, `/chat/:conversationId`):**
  - Dynamic engagement-bounded compatibility scoring.
  - **48-hour inactivity expiry** on Anonymous Casual matches (resets on message activity; wipes local casual state on expiry).
  - **Unmatch & Wipe** for Anonymous Casual conversations without affecting Standard matches.
  - **Mutual Identity Reveal State Machine:** Both participants must explicitly consent (`none` → `requested_by_me` / `requested_by_them` → `mutual_pending` → `revealed`), with decline and cancel flows.

### Backend Foundation (Phase 7B — `server/`)
- **PostgreSQL 18 + Prisma ORM:** Normalized schema for `Campus`, `CampusEmailDomain`, `User`, `StudentVerification`, and `Session`, keeping identity fields isolated from future public profile models.
- **Student Authentication & Campus Validation:** Zod input validation, campus email-domain enforcement, Argon2id password hashing, CSPRNG single-use hashed OTP verification with attempt limits and resend cooldowns, rate limiting, and `HttpOnly` server-side hashed session cookies.
- **Isolated Test Database Guards:** Automated Supertest + Vitest suite verified against an isolated `datenolook_test` database with safety guards preventing execution against `datenolook_dev`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Framer Motion, React Router 7, Lucide React |
| **Backend (`server/`)** | Node.js, TypeScript, Express, PostgreSQL 18, Prisma ORM, Zod, Argon2id, Helmet, CORS, `express-rate-limit`, Nodemailer |
| **Testing** | Node native test runner (`tests/*.test.ts`), Vitest + Supertest (`server/tests/*.test.ts`) |

---

## Project Structure

```text
DateNoLook/
├── src/                        # Frontend React application (Phases 1–6)
│   ├── components/             # UI primitives, landing, verification, onboarding, discovery, chat
│   ├── config/                 # Campus settings & route definitions
│   ├── data/                   # Mock campus profiles & local portrait/veiled assets
│   ├── hooks/                  # Verification, onboarding, discovery, matches & chat state hooks
│   ├── pages/                  # Route pages
│   ├── services/               # Privacy engine, compatibility, discovery, chat & reveal services
│   └── types/                  # TypeScript models & sanitized anonymous view types
├── tests/                      # Frontend unit & state-machine tests (28 tests)
├── server/                     # Backend API & PostgreSQL/Prisma foundation (Phase 7B)
│   ├── prisma/                 # Prisma schema, SQL migrations & idempotent DEMO001 seed
│   ├── src/                    # Express app, routes, auth/campus/OTP/session services & validators
│   └── tests/                  # Supertest API & test-DB isolation tests (17 tests)
├── PHASE_7_ARCHITECTURE.md
├── PHASE_7_DATABASE_DESIGN.md
├── PHASE_7_API_SPECIFICATION.md
├── PHASE_7_SECURITY_PLAN.md
└── PHASE_7_IMPLEMENTATION_ROADMAP.md
```

---

## Getting Started

### 1. Run the Frontend

From the repository root:

```bash
npm install
npm run dev
```

Frontend verification commands:

```bash
npm test       # Runs 28 frontend unit & privacy/reveal tests
npm run lint   # TypeScript check (tsc --noEmit)
npm run build  # Production build (dist/)
```

### 2. Run the Backend (`server/`)

Prerequisites: **Node.js 22 LTS+** and a running local **PostgreSQL** instance with two databases (`datenolook_dev` and `datenolook_test`).

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and configure your local values:
- `DATABASE_URL` pointing to `datenolook_dev`
- `TEST_DATABASE_URL` pointing to `datenolook_test`
- `SESSION_SECRET` (cryptographically random string of at least 32 characters)

Initialize the database and start the server:

```bash
npx prisma migrate dev
npm run prisma:seed   # Seeds development-only campus DEMO001 (@demo001.edu)
npm run dev           # Starts Express server on http://localhost:4000
```

Backend verification commands:

```bash
npm test       # Runs 17 Vitest + Supertest checks against datenolook_test
npm run lint   # TypeScript check (tsc --noEmit)
npm run build  # Compiles server to server/dist/
```

---

## Implemented Routes & Endpoints

### Frontend Routes
- `/` — Landing page
- `/verify`, `/verify/otp`, `/verify/id`, `/verify/pending`, `/verify/success` — Campus verification flow
- `/onboarding` — Multi-step profile creation & dual-mode privacy blocker setup
- `/discover` — Dual-mode discovery deck (Standard & Anonymous Casual)
- `/matches` — Matches & conversations dashboard
- `/chat/:conversationId` — Chat screen with engagement scoring, casual expiry, Unmatch & Wipe, and mutual reveal

### Backend API (`Phase 7B`)
- `GET /health` — Service & database connectivity check
- `GET /api/v1/campuses` — List active public campuses
- `GET /api/v1/campuses/:code` — Fetch public campus details by code
- `POST /api/v1/auth/register` — Student registration with campus domain check
- `POST /api/v1/auth/verify-email` — Single-use hashed OTP verification
- `POST /api/v1/auth/resend-otp` — Cooldown-protected OTP resend
- `POST /api/v1/auth/login` — Argon2id authentication & `HttpOnly` session cookie
- `GET /api/v1/auth/me` — Authenticated student session check
- `POST /api/v1/auth/logout` — Session revocation & cookie clearing

---

## Architecture & Security Documentation

- [`PHASE_7_ARCHITECTURE.md`](./PHASE_7_ARCHITECTURE.md)
- [`PHASE_7_DATABASE_DESIGN.md`](./PHASE_7_DATABASE_DESIGN.md)
- [`PHASE_7_API_SPECIFICATION.md`](./PHASE_7_API_SPECIFICATION.md)
- [`PHASE_7_SECURITY_PLAN.md`](./PHASE_7_SECURITY_PLAN.md)
- [`PHASE_7_IMPLEMENTATION_ROADMAP.md`](./PHASE_7_IMPLEMENTATION_ROADMAP.md)

> **Security Note:** The Phase 1–6 frontend uses `localStorage` only for local prototype state and must not be treated as production security. Real server-authoritative verification, session cookies, and transactional mutual-reveal enforcement follow the backend architecture documented in `PHASE_7_SECURITY_PLAN.md`.
