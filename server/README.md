# Reyu Jewels - Server (Backend API)

Node.js + Express + TypeScript API for authentication, diamond inventory, inquiries, orders, wishlist, saved searches, and admin operations.

For full project handover details, see `../TECHNICAL_HANDOVER.md`.

## Stack

- Express 5 + TypeScript
- MongoDB + Mongoose
- JWT auth (cookie or Bearer header)
- Zod validation, Winston logging
- Cloudinary (media), Brevo (email)

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

API base path: `/api`

Verify server is running:

```bash
curl http://localhost:5000/api/health
```

(Use the `PORT` value from your `.env`.)

## Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `npm run dev` | Start with `ts-node-dev` |
| `build` | `npm run build` | Compile TypeScript to `dist/` |
| `start` | `npm start` | Run compiled `dist/server.js` |

## Environment

See `.env.example` and validated keys in `src/config/env.ts`. Required integrations include `MONGO_URI`, `JWT_SECRET`, and Cloudinary credentials.

In development, `src/config/env.ts` loads `.env.dev` first, then falls back to `.env`.

Do not commit `.env` or `.env.dev`.

## API documentation

Detailed endpoint reference: `API_DOCUMENTATION.md`

Postman collection: `Reyu Jewels BE API.postman_collection.json`
