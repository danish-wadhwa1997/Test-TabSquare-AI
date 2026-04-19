# Restaurant Ordering — Frontend

Next.js 14 (App Router) + TypeScript, React Query, Zustand, Socket.IO client.

## Setup

1. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_API_URL` — Backend API URL (e.g. `http://localhost:4000`)
   - `NEXT_PUBLIC_WS_URL` — Backend URL for WebSocket (e.g. `http://localhost:4000`)

2. Install and run:

   ```bash
   npm install
   npm run dev
   ```

   App: `http://localhost:3000`

## Routes

- `/` — Menu (browse, add to cart)
- `/cart` — Cart (edit, checkout)
- `/checkout` — Place order and mock payment
- `/order/[id]` — Order tracking (real-time status)
- `/admin/orders` — Kitchen dashboard (list orders, update status); login required
- `/admin/login` — Admin login (e.g. admin@restaurant.local / admin123)

## Stack

- **State**: Zustand (cart + session), React Query (server state)
- **Real-time**: Socket.IO client (order tracking, kitchen updates)
- **API**: Typed `api()` helper with `credentials: 'include'` for cookies

Ensure backend is running and CORS allows `http://localhost:3000`.
