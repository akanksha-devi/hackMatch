# HackMatch

Multi-college hackathon discovery, teammate matching, and campus administration platform. Built with React 19, Vite, Tailwind CSS v4, Node.js 24 LTS, Express, and MongoDB.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24.x%20LTS-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20M0-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Tests](https://img.shields.io/badge/Automated%20Tests-211%20Passing-16A34A?style=flat-square)

---

## Table of Contents

- [Overview](#overview)
- [Project Structure](#project-structure)
- [Roles & Unified Login](#roles--unified-login)
- [Key Features](#key-features)
- [Multi-College Isolation & Security](#multi-college-isolation--security)
- [Hackathon Discovery & Sync Engine](#hackathon-discovery--sync-engine)
- [REST API Reference](#rest-api-reference)
- [Automated Test Suites](#automated-test-suites)
- [Demo Accounts](#demo-accounts)
- [Local Development](#local-development)
- [Zero-Cost Deployment (Vercel + Atlas M0)](#zero-cost-deployment-vercel--atlas-m0)
- [License](#license)

---

## Overview

HackMatch solves the common hackathon problem: *"I have an idea, but I can't find teammates with the right skills."*

Students build developer profiles, browse campus and global hackathons, submit experience verification evidence, post team requests, and get ranked teammate matches strictly within their own college institution. College Admins moderate their campus, and Super Admins govern the entire multi-tenant platform.

---

## Project Structure

```text
hackmatch/
├── backend/
│   ├── api/
│   │   └── index.js                  # Vercel serverless Express entry point
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloudinary.js         # Server-signed avatar uploads & demo fallback
│   │   │   └── db.js                 # Pooled MongoDB connection + dev memory fallback
│   │   ├── controllers/              # Route handlers (auth, admin, hackathons, search, etc.)
│   │   ├── middleware/               # JWT auth, RBAC, verification & error handlers
│   │   ├── models/                   # Mongoose schemas (9 collections)
│   │   ├── routes/                   # Express routers
│   │   ├── scripts/                  # CLI sync & DB inspection scripts
│   │   ├── services/
│   │   │   ├── hackathonSync/        # Adapter-based sync, deduplication & expiration
│   │   │   ├── matchingService.js    # Deterministic skill-overlap ranking engine
│   │   │   └── notificationService.js
│   │   ├── utils/
│   │   │   ├── generateToken.js
│   │   │   ├── sanitize.js           # ReDoS escaping, URL checks, timing-safe secret compare
│   │   │   ├── seed.js               # Demo seed data (3 colleges, admins, students)
│   │   │   └── seedAdmin.js
│   │   └── app.js                    # Express app, security headers, CORS & route mounts
│   ├── tests/
│   │   ├── test_isolation.js         # 80 core multi-college isolation tests
│   │   ├── test_hackathon_sync.js    # 50 sync, cron & idempotency tests
│   │   ├── test_search_isolation.js  # 17 universal search isolation tests
│   │   └── test_security.js          # 64 production security regression tests
│   ├── package.json
│   └── server.js                     # Local development server entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── animations/               # WebGL ambient scenes & route transitions
│   │   ├── api/                      # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── home/                 # Living Energy Field hero & live event showcase
│   │   │   ├── search/               # Universal command search (Ctrl+K / Cmd+K)
│   │   │   ├── spatial/              # Shared UI primitives (buttons, inputs, modals, tabs)
│   │   │   ├── Avatar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── HackMatchLogo.jsx     # Clean typographic wordmark
│   │   │   ├── HackathonCard.jsx
│   │   │   ├── Navbar.jsx            # Sticky full-width glass navigation bar
│   │   │   └── NotificationBell.jsx
│   │   ├── context/                  # Auth, Theme & ThemeTransition providers
│   │   ├── design-system/            # Tokens and design contracts
│   │   ├── hooks/
│   │   ├── pages/
│   │   │   ├── admin/                # Overview, colleges, verification, students,
│   │   │   │                         # team requests, hackathons, audit logs
│   │   │   └── *.jsx                 # Home, Login, Signup, Dashboard, Hackathons,
│   │   │                             # BrowseUsers, PostTeamRequest, MyRequests,
│   │   │                             # Profile, EditProfile, Notifications
│   │   ├── services/apiService.js    # Unified frontend API client
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── package.json                      # Root scripts & Node.js 24.x engine pin
├── start_demo.bat                    # One-click Windows launcher
└── vercel.json                       # Unified monorepo build, routing & daily cron
```

---

## Roles & Unified Login

All users — Students, College Admins, and Super Admins — sign in through a single endpoint (`/login`). After authentication, the client automatically routes users based on their server-verified role (`/admin` for admins, `/dashboard` for students).

| Role | Scope | Capabilities |
| :--- | :--- | :--- |
| **Super Admin** | Platform-wide | Global metrics, onboard/deactivate colleges, manage college admins (with Last Admin Protection), approve/reject hackathons, adjust & approve verifications, inspect audit logs, trigger manual hackathon sync. |
| **College Admin** | Single college | Campus dashboard, activate/deactivate students, approve/reject student-submitted hackathons, close/reopen campus team requests (with student notifications), review & adjust experience verifications. |
| **Student** | Single college | Profile & avatar management, hackathon discovery, submit hackathons for admin approval, request experience verification, post team requests (verified students), apply to campus squads, smart teammate matching, universal search. |

---

## Key Features

- **Strict Campus Isolation**: Users only discover, search, match, and apply within their own college. Cross-college reads/writes return `403 Forbidden`.
- **Smart Skill Matching Engine**: Computes deterministic overlap percentages against required skills and ranks same-college candidates live while drafting a team request:

  $$\text{Match Score (\%)} = \left(\frac{|\text{User Skills} \cap \text{Skills Needed}|}{\max(|\text{Skills Needed}|, 1)}\right) \times 100$$

- **Student Hackathon Approval Workflow**: Hackathons submitted by students enter `Pending` status (hidden from the public directory) and notify campus admins. Admins approve (`Active`) or reject (`Rejected`) submissions via `PATCH /api/hackathons/:id/review`.
- **Future-Only Hackathon Dates**: Both client date pickers and backend validation reject past `startDate`, `endDate`, and `registrationDeadline` values or invalid date ordering.
- **Adjustable Experience Verification**: Admins and Super Admins can verify a student at a lower level than requested (e.g., adjusting `Advanced` to `Intermediate`) while recording both levels in the audit log and notifying the student.
- **Team Request Moderation with Notifications**: Same-college admins and Super Admins can close or reopen team requests; the student receives an immediate in-app notification and the action is audited.
- **Avatar Uploads**: Server-signed Cloudinary uploads with ownership validation (`avatarPublicId` namespace check) and client-side `<canvas>` compression fallback for demo/local environments.
- **Universal Search (`Ctrl+K` / `Cmd+K`)**: Debounced, tenant-isolated search across pages, hackathons, teammates, team requests, notifications, and quick actions.
- **Responsive Light & Dark Themes**: Accessible contrast across mobile (`390px`), tablet (`768px`), and desktop viewports.

---

## Multi-College Isolation & Security

- **Server-derived tenant identity**: `collegeId` always comes from the verified JWT session (`req.user.collegeId`), never from untrusted client payloads.
- **Mass-assignment protection**: Explicit field allowlists on hackathon and profile mutations; modifying `experienceLevel` automatically resets verification status to `Unverified`.
- **Injection & XSS hardening**: Escaped/bounded regex helper (`safeRegex`), `typeof === 'string'` guards on query filters, enum validation on status/level inputs, and `http:`/`https:`-only validation on external URLs (`isSafeExternalUrl`).
- **Fail-closed production config**: Startup fails if `JWT_SECRET` or `MONGODB_URI` is missing when `NODE_ENV=production`.
- **Constant-time cron auth**: `CRON_SECRET` is verified via `crypto.timingSafeEqual`.
- **Security headers & strict CORS**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, HSTS in production, 1 MB JSON payload limit, and exact origin allowlisting.

---

## Hackathon Discovery & Sync Engine

External events are ingested through a pluggable adapter architecture (`backend/src/services/hackathonSync/`):

- **`curatedFeedAdapter.js` (LIVE)**: Fetches real upcoming events from the public Hack Club Hackathons API (`https://hackathons.hackclub.com/api/events/upcoming`).
- **`unstopAdapter.js` / `devpostAdapter.js` / `mlhAdapter.js` (DISABLED)**: Disabled by default to respect platform terms and official API requirements.
- **Idempotency**: SHA-256 `contentHash` deduplication prevents duplicate inserts and preserves manual admin overrides.
- **Schedule**: Runs once daily via Vercel Hobby Cron (`0 4 * * *`, typically executing between 04:00 and 04:59 UTC), protected by `CRON_SECRET`. Super Admins can also trigger manual syncs from `/admin/hackathons`.

---

## REST API Reference

| Prefix | Highlights |
| :--- | :--- |
| `/api/auth` | `POST /signup`, `POST /login`, `GET /me` |
| `/api/colleges` | `GET /`, `GET /:id`, `POST /` (SuperAdmin), `PUT /:id`, `PATCH /:id/status`, `DELETE /:id` |
| `/api/users` | `GET /`, `GET /:id`, `PUT /:id`, `POST /me/avatar/signature`, `PATCH /me/avatar`, `DELETE /me/avatar` |
| `/api/hackathons` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id`, `PATCH /:id/review` (Admin), `DELETE /:id` |
| `/api/team-requests` | `GET /`, `GET /:id`, `POST /` (Verified), `PUT /:id`, `DELETE /:id`, `POST /preview-matches`, `GET /:id/matches` |
| `/api/responses` | `POST /` (Verified, same college), `GET /my`, `PUT /:id` |
| `/api/experience-verifications` | `POST /`, `GET /my` |
| `/api/notifications` | `GET /`, `GET /unread-count`, `PATCH /read-all`, `PATCH /:id/read`, `DELETE /:id` |
| `/api/search` | `GET /?q=...` (authenticated & tenant-isolated) |
| `/api/admin` | `GET /dashboard`, `GET /students`, `PATCH /students/:id/status`, `GET /team-requests`, `GET /experience-verifications`, `PATCH /experience-verifications/:id`, college-admin management, `GET /audit-logs`, `GET /hackathons/sync-status`, `POST /hackathons/sync` |
| `/api/cron` | `GET /sync-hackathons` (`Bearer CRON_SECRET`) |

---

## Automated Test Suites

All 211 automated tests run against real Express routes and an embedded MongoDB instance:

```bash
# Run the 147-test baseline (isolation + sync + search)
npm test --prefix backend

# Run the 64-test production security suite
node backend/tests/test_security.js

# Individual baseline suites
npm run test:isolation --prefix backend   # 80 tests
npm run test:sync --prefix backend        # 50 tests
npm run test:search --prefix backend      # 17 tests

# Frontend lint & production build
npm run lint --prefix frontend
npm run build --prefix frontend
```

---

## Demo Accounts

When the database is empty on first run, `backend/server.js` automatically seeds 3 colleges, administrators, students, hackathons, team requests, and verification records:

| Role | Institution | Email | Password |
| :--- | :--- | :--- | :--- |
| Super Admin | Platform-wide | `superadmin@hackmatch.com` | `Admin@123` |
| College Admin | KIET | `admin@kiet.edu` | `Admin@123` |
| College Admin | ABCTECH | `admin@abctech.edu` | `Admin@123` |
| College Admin | XYZUNIV | `admin@xyzuniv.edu` | `Admin@123` |
| Student (Verified, Advanced) | KIET | `alex@example.com` | `password123` |
| Student (Unverified, Intermediate) | KIET | `priya@example.com` | `password123` |
| Student (Pending, Intermediate) | KIET | `sophia@example.com` | `password123` |
| Student (Rejected, Advanced) | ABCTECH | `rahul@example.com` | `password123` |
| Student | XYZUNIV | `aman@example.com` | `password123` |

---

## Local Development

**Prerequisites:** Node.js 24.x LTS (older LTS versions may work, 24.x is pinned in `package.json`).

### One-click (Windows)
Run `start_demo.bat` to launch both servers.

### Manual setup
```bash
# 1. Backend (http://localhost:5000)
cd backend
npm install
npm run seed          # optional: server auto-seeds when DB is empty
npm run dev

# 2. Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

If local MongoDB is not running at `127.0.0.1:27017`, the backend automatically falls back to an embedded in-memory MongoDB instance for local development.

---

## Zero-Cost Deployment (Vercel + Atlas M0)

HackMatch is configured to run at **₹0 recurring cost**:

| Layer | Free Service |
| :--- | :--- |
| Frontend & API | Vercel Hobby (`vercel.json`, Node.js 24.x) |
| Database | MongoDB Atlas Free M0 (512 MB storage, TLS required) |
| Media / Avatars | Cloudinary Free Tier (server-signed uploads) |
| Scheduled Sync | Vercel Hobby Cron (`0 4 * * *`, once daily) |
| Domain & SSL | Free `*.vercel.app` subdomain |

### Required Environment Variables

| Variable | Description |
| :--- | :--- |
| `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `JWT_SECRET` | Random secret (32+ characters) |
| `CRON_SECRET` | Random bearer secret for `/api/cron/sync-hackathons` (32+ characters) |
| `CLIENT_URL` | Deployed frontend origin(s) for CORS (comma-separated if multiple) |
| `NODE_ENV` | `production` |
| `CLOUDINARY_CLOUD_NAME` | Optional — enables direct signed Cloudinary avatar uploads |
| `CLOUDINARY_API_KEY` | Optional |
| `CLOUDINARY_API_SECRET` | Optional |
| `VITE_API_URL` | `/api` (for same-origin Vercel deployment) |

---

## License

MIT
