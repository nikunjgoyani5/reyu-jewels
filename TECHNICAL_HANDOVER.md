# Reyu Jewels - Technical Handover

Branch: `new_web`  
Repository: `https://github.com/nikunjgoyani5/reyu-jewels.git`

Evidence labels used in this document:
- **Verified from repository** - directly present in source, config, or docs
- **Inferred from code** - derived from implementation patterns
- **Not Found in Repository** - not documented or configured in this repo

---

# Project Overview

**Status: Verified from repository**

## Purpose

Reyu Jewels is a B2B diamond marketplace. Clients browse natural and lab-grown diamond inventory, manage wishlists and saved searches, build inquiry baskets, submit inquiries, and track orders. Admins manage stock (including bulk Excel import), inquiries, orders, and platform profile settings.

## Main user types

| Role | Source | Capabilities (summary) |
|------|--------|------------------------|
| `CLIENT` | `server/src/models/Role.model.ts`, `server/src/utils/seedRoles.ts` | Marketplace browsing, cart/inquiry basket, inquiries, orders, wishlist, saved searches |
| `ADMIN` | Same | Stock import/management, inquiry and order administration, dashboard, admin profile |

## Major modules/features

| Area | Client | Server module path |
|------|--------|-------------------|
| Authentication (register, OTP, login, password reset) | `client/src/pages/auth/` | `server/src/modules/auth/` |
| Diamond catalog and filters | `client/src/pages/user/diamonds/` | `server/src/modules/diamond/` |
| Bulk diamond import (Excel) | Admin stock UI | `server/src/modules/diamondImport/` |
| Inquiry basket | `client/src/pages/user/cart/` | `server/src/modules/inquiryBasket/` |
| Inquiries | User + admin pages | `server/src/modules/inquiry/` |
| Orders / sales | User + admin pages | `server/src/modules/order/` |
| Wishlist | `client/src/pages/user/wishlist/` | `server/src/modules/wishlist/` |
| Saved searches | `client/src/pages/user/saved-searches/` | `server/src/modules/savedSearch/` |
| User dashboard | `client/src/pages/user/dashboard/` | `server/src/modules/userDashboard/` |
| Admin dashboard and profile | `client/src/pages/admin/` | `server/src/modules/admin/` |
| Contact / support | `client/src/pages/user/support/` | `server/src/modules/contact/` |

---

# Tech Stack

**Status: Verified from repository** (`client/package.json`, `server/package.json`)

## Frontend

- React 19, TypeScript, Vite 7
- Redux Toolkit, Redux Saga, Redux Persist
- React Router 7, React Hook Form, Zod
- Tailwind CSS 4, Material UI 7, Lucide React
- Axios, CryptoJS (client-side encryption helper)

## Backend

- Node.js, Express 5, TypeScript
- Mongoose (MongoDB)
- JWT (`jsonwebtoken`), bcrypt, cookie-parser
- Zod (env and request validation), Winston (logging)
- Multer (uploads), xlsx (Excel parsing)
- Cloudinary SDK, Brevo (`sib-api-v3-sdk`)

## Database

- MongoDB via `MONGO_URI` (`server/src/config/env.ts`, `server/src/config/db.ts`)

## Infrastructure

**Status: Not Found in Repository**

No Dockerfile, docker-compose, Kubernetes manifests, PM2 config, Nginx config, or deployment scripts were found in this repository.

## Third-party services

| Service | Usage | Status |
|---------|-------|--------|
| MongoDB | Primary datastore | Verified from repository |
| Cloudinary | Diamond/media file storage | Verified from repository (`server/src/utils/cloudinary.ts`) |
| Brevo (Sendinblue) | Transactional email (OTP, notifications) | Verified from repository (`server/src/utils/mail.ts`) |

---

# High-Level Architecture

**Status: Verified from repository**

## Application flow

```
Browser (React SPA)
    |
    |  HTTP /api (dev: Vite proxy; prod: configured API URL)
    v
Express API (server/src/server.ts)
    |
    +-- MongoDB (Mongoose models)
    +-- Cloudinary (uploads)
    +-- Brevo (email)
```

1. Client loads as a Vite-built SPA with route guards for user and admin areas (`client/src/routes/AppRoutes.tsx`).
2. API requests go to `/api` on the Express server (`server/src/routes/index.routes.ts`).
3. Protected routes use JWT from cookie `jwt` or `Authorization: Bearer` header (`server/src/middlewares/auth.middleware.ts`).
4. On server startup, MongoDB connects and `seedDatabase()` runs (`server/src/server.ts`, `server/src/utils/seedRoles.ts`).

## Key services

- **Auth service** - registration with OTP verification, login, password reset (`server/src/modules/auth/`)
- **Diamond service** - listing, filtering, availability (`server/src/modules/diamond/`)
- **Diamond import service** - chunked Excel upload, preview, commit (`server/src/modules/diamondImport/`)
- **Inquiry / inquiry basket** - client basket to formal inquiry workflow
- **Order service** - orders created from inquiries (`server/src/modules/order/order.service.ts`)

## External integrations

See [External Integrations](#external-integrations) section.

## Architecture diagram

```
+------------------+       +-------------------+       +-------------+
|  React Client    | HTTP  |  Express API      |       |  MongoDB    |
|  (client/)       |------>|  (server/)        |------>|             |
|  Port 5173 dev   |       |  /api routes      |       |             |
+------------------+       +---------+---------+       +-------------+
                                     |
                         +-----------+-----------+
                         |                       |
                         v                       v
                  +-------------+         +-------------+
                  | Cloudinary  |         | Brevo Email |
                  +-------------+         +-------------+
```

---

# Repository Structure

**Status: Verified from repository**

| Path | Purpose |
|------|---------|
| `client/` | React frontend (Vite, Redux, pages, components, routes) |
| `client/src/routes/` | Route definitions and protected route wrappers |
| `client/src/store/` | Redux store, slices, sagas |
| `server/src/modules/` | Feature modules (auth, diamond, order, admin, etc.) |
| `server/src/models/` | Mongoose schemas |
| `server/src/middlewares/` | Auth and permission middleware |
| `server/src/config/` | Environment and database configuration |
| `server/src/utils/` | Logging, mail, Cloudinary, Excel parsing, seeding |
| `server/API_DOCUMENTATION.md` | Detailed API endpoint reference |
| `server/Reyu Jewels BE API.postman_collection.json` | Postman collection |

---

# Environment Configuration

**Status: Verified from repository** (`server/src/config/env.ts`, `server/.env.example`, `client/.env.example`)

## Server environment files

| File | Usage |
|------|-------|
| `.env.example` | Template committed to repository |
| `.env` | Local runtime (gitignored) |
| `.env.dev` | Loaded first in development when present (`server/src/config/env.ts`) |

## Server variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `NODE_ENV` | No (default `development`) | Runtime mode |
| `PORT` | No (default `5000`) | HTTP listen port |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | JWT signing secret |
| `JWT_EXPIRES_IN` | No (default `1d`) | JWT token lifetime |
| `JWT_COOKIE_EXPIRES_IN` | No (default `1`) | Cookie expiry (days) |
| `CLIENT_URL` | No (default `http://localhost:3000`) | CORS allowed origin (trailing slashes stripped) |
| `BREVO_API_KEY` | Yes | Brevo API key for email |
| `BREVO_SENDER_EMAIL` | Yes | Sender email address |
| `BREVO_SENDER_NAME` | No (default `Reyu Jewels`) | Sender display name |
| `BREVO_ADMIN_EMAIL` | No (default `admin@reyujewels.com`) | Admin notification recipient |
| `LOG_LEVEL` | No (default `info`) | Winston log level |
| `OTP_EXPIRY_MINUTES` | No (default `10`) | OTP validity window |
| `RESET_TOKEN_EXPIRES_IN` | No (default `10`) | Password reset token expiry (minutes) |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |

## Client variables

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | Backend origin for Vite dev proxy (`client/vite.config.ts`) |
| `VITE_ENCRYPTION_KEY` | AES key for encrypting selected auth payloads (`client/src/utils/encryptionUtils.ts`) |

**Note:** `server/.env.example` lists a subset of variables. `server/src/config/env.ts` is the authoritative schema.

---

# Local Development Setup

**Status: Verified from repository**

## Prerequisites

- Node.js and npm (versions not pinned in repository)
- MongoDB instance reachable via `MONGO_URI`
- Cloudinary and Brevo credentials for full feature testing

## Installation and run

**Server:**

```bash
cd server
npm install
cp .env.example .env
# Edit .env with MONGO_URI, JWT_SECRET, BREVO_*, CLOUDINARY_*
npm run dev
```

**Client:**

```bash
cd client
npm install
cp .env.example .env
# Set VITE_API_BASE_URL to server origin (e.g. http://localhost:5000)
npm run dev
```

## Startup order

**Status: Inferred from code**

1. Start MongoDB (external to this repository).
2. Start server (`npm run dev` in `server/`). Seeding runs automatically on startup.
3. Start client (`npm run dev` in `client/`).

## CORS / proxy note

**Status: Verified from repository**

- Server CORS uses `CLIENT_URL` (`server/src/server.ts`).
- Vite dev server uses port `5173` (`client/vite.config.ts`).
- Set `CLIENT_URL=http://localhost:5173` for local cross-origin requests if not using the Vite `/api` proxy exclusively.

---

# Deployment Process

**Status: Not Found in Repository**

No hosting platform, CI/CD pipeline, Docker configuration, PM2 process file, or deployment script is present in this repository.

---

# External Integrations

## MongoDB

- **Purpose:** Primary application database
- **Files:** `server/src/config/db.ts`, `server/src/models/`
- **Notes:** Connection established before routes mount; import and order flows use MongoDB transactions when `NODE_ENV` is `production` (`server/src/modules/diamondImport/diamondImport.service.ts`, `server/src/modules/order/order.service.ts`)

## Cloudinary

- **Purpose:** Store uploaded diamond/media files
- **Files:** `server/src/utils/cloudinary.ts`, diamond and import modules
- **Notes:** Requires `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

## Brevo (Sendinblue)

- **Purpose:** Send OTP, password reset, order notification emails
- **Files:** `server/src/utils/mail.ts`, `server/src/config/env.ts`
- **Notes:** Requires `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`; uses `sib-api-v3-sdk`

---

# Critical Business Logic

**Status: Verified from repository**

## Roles and permissions

- Only two roles exist: `CLIENT` and `ADMIN` (`server/src/models/Role.model.ts`).
- `authenticate` middleware requires active, verified users (`server/src/middlewares/auth.middleware.ts`).
- `isAdmin` restricts admin routes (`server/src/middlewares/permission.middleware.ts`).
- New registrations assign the `CLIENT` role (`server/src/modules/auth/auth.service.ts`).

## Database seeding on startup

- `seedDatabase()` runs every server start (`server/src/server.ts`).
- Seeds `CLIENT` and `ADMIN` roles if missing (`server/src/utils/seedRoles.ts`).
- Seeds a default admin user if no matching profile/user exists. Credentials are hardcoded in source (`server/src/utils/seedRoles.ts`). Change or remove before production use.

## Inquiry and order workflow

**Status: Inferred from code** (from module structure and `order.service.ts`)

1. Clients add diamonds to an inquiry basket (`inquiryBasket` module).
2. Inquiries are submitted and managed by admin (`inquiry` module).
3. Orders are created from inquiries via `createOrderFromInquiry` (`server/src/modules/order/order.service.ts`).
4. Order status uses `SaleStatus`; inquiry line items use `InquiryItemStatus`; diamond availability uses `AvailabilityStatus` (`server/src/models/constant`).

## Diamond bulk import

- Admin uploads Excel files; parsed in chunks of 100 rows (`CHUNK_SIZE` in `diamondImport.service.ts`).
- File hash deduplication prevents re-import of the same stock file.
- Import session states: processing, preview ready, imported (`ImportStatus` in constants).
- Unknown Excel columns can be mapped via preview step (`DataPreview` model).

## Client-side password encryption

- Login/register payloads may be AES-encrypted in the browser before transmission (`client/src/utils/encryptionUtils.ts`).
- Fallback default key exists in source when `VITE_ENCRYPTION_KEY` is unset. Set a strong key in all environments.

## OTP and account verification

- `OTP_EXPIRY_MINUTES` controls OTP validity (`server/src/config/env.ts`).
- Unverified users receive HTTP 403 with `NOT_VERIFIED` on protected routes.

---

# Scheduled Jobs

**Status: Not Found in Repository**

No cron definitions, job schedulers, background workers, or queue systems (Bull, Agenda, etc.) were found in source code.

---

# Known Issues / Technical Debt

**Status: Verified from repository**

| Item | Detail |
|------|--------|
| Hardcoded seed admin | Default admin email and password are in `server/src/utils/seedRoles.ts` |
| Hardcoded encryption fallback | `client/src/utils/encryptionUtils.ts` uses a default key when env is missing |
| Vite proxy default IP | `client/vite.config.ts` falls back to `http://192.168.1.9:5000` when `VITE_API_BASE_URL` is unset |
| `CLIENT_URL` default mismatch | Server default `CLIENT_URL` is `http://localhost:3000`; Vite dev port is `5173` |
| Incomplete `.env.example` | Server `.env.example` does not list all variables validated in `env.ts` |
| `package.json` main field | Server `main` points to `index.js`; entry point is `src/server.ts` |
| Stale README references | Prior READMEs referenced `reyu-jewels-be` as a separate repository; current monorepo remote is `nikunjgoyani5/reyu-jewels` |

---

# Operational Notes

**Status: Partial** (only repository-verified items)

| Topic | Status | Detail |
|-------|--------|--------|
| Branching strategy | Verified from repository | Branches observed: `main`, `new_web` (current work on `new_web`) |
| Release process | Not Found in Repository | |
| Feature flags | Not Found in Repository | |
| Data migrations | Not Found in Repository | No migration scripts; schema defined in Mongoose models |
| Manual deployment steps | Not Found in Repository | |
| Service startup order | Inferred from code | MongoDB, then server, then client |
| Administrative scripts | Verified from repository | No standalone seed CLI; seeding runs on server startup |
| Backup / restore | Not Found in Repository | |

---

# Infrastructure Ownership

**Status: Partial**

| Item | Status | Detail |
|------|--------|--------|
| Repository hosting | Verified from repository | `https://github.com/nikunjgoyani5/reyu-jewels.git` |
| Database provider | Not Found in Repository | Connection string format implies MongoDB; host not specified in repo |
| Server hosting | Not Found in Repository | |
| DNS / CDN | Not Found in Repository | |
| Cloudinary account | Not Found in Repository | Credentials via env vars only |
| Brevo account | Not Found in Repository | Credentials via env vars only |

---

# Handover Checklist

| Item | Status |
|------|--------|
| Source code available | Verified - `client/` and `server/` present |
| Deployment process documented | Not Found in Repository |
| Environment variables documented | Verified - this document and `.env.example` files |
| Integrations documented | Verified - MongoDB, Cloudinary, Brevo |
| Known issues documented | Verified - see Known Issues section |
| Infrastructure documented | Partial - repository URL only; hosting not in repo |

---

# Quick reference

| Component | Dev command | Default port |
|-----------|-------------|--------------|
| Client | `cd client && npm run dev` | 5173 |
| Server | `cd server && npm run dev` | 5000 (from `.env.example`) |
| Health check | `GET /api/health` | |

Further API detail: `server/API_DOCUMENTATION.md`
