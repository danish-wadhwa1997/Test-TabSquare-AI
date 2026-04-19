# Real-Time Restaurant Ordering System

Full-stack restaurant ordering platform with real-time order tracking and kitchen management.

## Repositories

- **Backend** — `backend/` — Express + TypeScript, Prisma (PostgreSQL), Socket.IO
- **Frontend** — `frontend/` — Next.js 14, React Query, Zustand, Socket.IO client

## Quick start

1. **Backend**

   ```bash
   cd backend
   cp .env.example .env
   # Set DATABASE_URL and JWT_SECRET in .env
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```

   API: http://localhost:4000

2. **Frontend**

   ```bash
   cd frontend
   cp .env.example .env.local
   # Set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_WS_URL to http://localhost:4000
   npm install
   npm run dev
   ```

   App: http://localhost:3000

3. **Demo**

   - Customer: open http://localhost:3000 — browse menu, add to cart, checkout (mock payment), track order.
   - Kitchen: http://localhost:3000/admin/login — log in with `admin@restaurant.local` / `admin123`, then open Orders to see and update status. Updates appear in real time on the customer order page.

## Architecture

- **Backend**: Layered (Controllers → Services → Repositories), modules: auth, menu, orders, payment, realtime (Socket.IO). Order placement and stock updates run in a single transaction.
- **Frontend**: App Router, React Query for server state, Zustand for cart and session, Socket.IO for live order status.
- **Database**: PostgreSQL; schema and ER diagram described in `backend/` and in the Architecture Documentation below.

## Documentation

- **Backend**: [backend/README.md](backend/README.md) — setup, scripts, API overview.
- **Frontend**: [frontend/README.md](frontend/README.md) — setup, routes.
- **Architecture & API**: See `docs/` (if present) or the take-home assignment document for ER diagram and detailed API request/response formats.

## Testing

- Backend: `cd backend && npm test`
- Frontend: add `npm test` when tests are in place.

## Environment variables

- **Backend** (.env): `PORT`, `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`
- **Frontend** (.env.local): `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`
