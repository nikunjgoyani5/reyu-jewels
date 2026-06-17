# Reyu Jewels

B2B diamond marketplace platform on branch `new_web`.

This repository contains:
- `client/` - React + Vite frontend (user marketplace + admin operations UI)
- `server/` - Node.js + Express + TypeScript API

For architecture, environment variables, business rules, integrations, and operational notes, see `TECHNICAL_HANDOVER.md`.

## Repository

- Remote: `https://github.com/nikunjgoyani5/reyu-jewels.git`
- Branch: `new_web`

## Quick start

### Server

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

### Client

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Default local ports (from repository config):
- Client (Vite): `5173` (`client/vite.config.ts`)
- Server API: value of `PORT` in server `.env` (default `5000` in `.env.example`)

## Documentation

- Root handover: `TECHNICAL_HANDOVER.md`
- Client setup: `client/README.md`
- Server setup: `server/README.md`
- API reference: `server/API_DOCUMENTATION.md`
