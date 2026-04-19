# Restaurant Ordering — Backend

Express + TypeScript backend with REST API, Socket.IO for real-time order updates, and PostgreSQL (Prisma).

## Setup

1. Copy `.env.example` to `.env` and set:
   - `DATABASE_URL`: PostgreSQL connection string (e.g. `postgresql://user:pass@localhost:5432/restaurant_ordering`)
   - `JWT_SECRET`: Secret for admin JWT tokens
   - `PORT`: Optional, default 4000

2. Install and generate Prisma client:

   ```bash
   npm install
   npx prisma generate
   ```

3. Create DB and run migrations (or push schema):

   ```bash
   npx prisma db push
   ```

4. Seed admin user and sample menu:

   ```bash
   npm run db:seed
   ```

   Demo admin: `admin@restaurant.local` / `admin123`

5. Start dev server:

   ```bash
   npm run dev
   ```

   API: `http://localhost:4000`  
   WebSocket path: `http://localhost:4000/ws` (namespace `/orders`).

## Scripts

- `npm run dev` — development (ts-node-dev)
- `npm run build` / `npm start` — production
- `npm run db:generate` — Prisma generate
- `npm run db:push` — Push schema (no migration files)
- `npm run db:migrate` — Run migrations
- `npm run db:seed` — Seed admin + menu
- `npm test` — tests

## Architecture

- **Layered**: Controllers → Services → Repositories; shared middleware (auth, validation, error handling).
- **Modules**: `auth`, `menu`, `orders`, `payment`, `realtime` (Socket.IO).
- **Real-time**: Socket.IO namespace `/orders`; rooms `order:{id}` (customer) and `kitchen:orders` (admin). Events: `order_created`, `order_status_updated`.

## API Overview

- `POST /api/v1/auth/login` — Admin login (email, password)
- `GET /api/v1/auth/me` — Current user (auth)
- `GET /api/v1/menu` — Menu by categories
- `GET /api/v1/menu/search?search=&categoryId=&minPrice=&maxPrice=&tags=` — Filtered menu
- `GET /api/v1/menu/:id` — Menu item detail
- `POST /api/v1/orders` — Create order (customerSessionId, items)
- `GET /api/v1/orders` — List orders (auth, admin)
- `GET /api/v1/orders/:id` — Get order
- `PATCH /api/v1/orders/:id/status` — Update status (auth, admin)
- `POST /api/v1/orders/:id/payments/mock` — Mock payment (success/failure)

See repository root or docs folder for full API and ER diagram.
