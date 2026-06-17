# Reyu Jewels - Client (Frontend)

React + Vite frontend for the Reyu Jewels B2B diamond marketplace (user flows and admin operations).

For full project handover details, see `../TECHNICAL_HANDOVER.md`.

## Stack

- React 19 + TypeScript + Vite
- Redux Toolkit + Redux Saga + Redux Persist
- Tailwind CSS + Material UI
- React Router, React Hook Form + Zod, Axios

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Dev server runs on port `5173` (`vite.config.ts`). `/api` requests are proxied to `VITE_API_BASE_URL` when set.

## Environment

From `.env.example`:

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | Backend API origin used by Vite dev proxy |
| `VITE_ENCRYPTION_KEY` | Client-side AES key for selected auth payload encryption |

Do not commit `.env` files.

## Main route groups

- Auth: `/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`
- User: `/user/dashboard`, diamond browse/filter/listing, cart, wishlist, saved searches, inquiries, orders
- Admin: `/admin/dashboard`, stock inventory, inquiries, orders, profile
- Public diamond detail: `/diamonds/:diamondId`

## Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
