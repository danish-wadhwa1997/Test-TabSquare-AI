# Architecture & API Design

## System overview

- **Frontend**: Next.js (App Router), React Query, Zustand, Socket.IO client.
- **Backend**: Express (TypeScript), Prisma (PostgreSQL), Socket.IO.
- **Real-time**: Socket.IO namespace `/orders`; rooms `order:{orderId}` (customer) and `kitchen:orders` (admin).

## ER diagram (conceptual)

- **User**: id, name, email, passwordHash, role (ADMIN/KITCHEN).
- **MenuCategory**: id, name, sortOrder.
- **MenuItem**: id, categoryId, name, description, imageUrl, basePrice, prepTimeMinutes, isAvailable, stockQuantity (null = unlimited).
- **MenuTag** / **MenuItemTag**: tags (e.g. vegetarian, vegan) for filtering.
- **MenuItemOptionGroup** / **MenuItemOption**: sizes/add-ons with price deltas.
- **Order**: id, customerSessionId, userId (optional), status (RECEIVED→PREPARING→READY→COMPLETED), subtotalAmount, taxAmount, totalAmount, paymentStatus, receivedAt, preparingAt, readyAt, completedAt, createdAt, updatedAt.
- **OrderItem**: id, orderId, menuItemId, nameSnapshot, unitPriceSnapshot, quantity, prepTimeMinutesSnapshot, specialInstructions.
- **OrderItemOption**: id, orderItemId, nameSnapshot, priceDeltaSnapshot.

Relations: User → Order; MenuCategory → MenuItem; MenuItem → OrderItem (snapshots); Order → OrderItem → OrderItemOption.

## API (REST)

Base: `http://localhost:4000/api/v1`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/login | no | Body: `{ email, password }`. Returns `{ user, token }`. Sets httpOnly cookie. |
| POST | /auth/logout | no | Clears cookie. |
| GET | /auth/me | yes | Returns current user. |
| GET | /menu | no | Menu by categories (array of categories with items). |
| GET | /menu/search | no | Query: search, categoryId, minPrice, maxPrice, tags (comma-separated). Returns flat item list. |
| GET | /menu/:id | no | Single menu item. |
| POST | /orders | no | Body: `{ customerSessionId, items: [{ menuItemId, quantity, selectedOptionIds?, specialInstructions? }] }`. Returns order. |
| GET | /orders | yes | Query: status, limit, offset. List orders (admin). |
| GET | /orders/:id | no | Single order. |
| PATCH | /orders/:id/status | yes | Body: `{ status }`. Allowed: RECEIVED→PREPARING→READY→COMPLETED. |
| POST | /orders/:id/payments/mock | no | Body: `{ success?: boolean }`. Sets paymentStatus SUCCESS/FAILED. |

Error response: `{ error: { code, message, details? } }`. Codes: VALIDATION_ERROR, NOT_FOUND, UNAUTHORIZED, INVALID_STATUS_TRANSITION, ITEM_UNAVAILABLE, INSUFFICIENT_STOCK.

## WebSocket (Socket.IO)

- **URL**: `http://localhost:4000`, path `/ws`, namespace `/orders`.
- **Client connect**: `io(baseUrl + '/orders', { path: '/ws' })`.
- **Events (client→server)**: `join_order` (payload: orderId), `join_kitchen` (no payload).
- **Events (server→client)**:
  - `order_created`: `{ orderId, order }` — to kitchen room.
  - `order_status_updated`: `{ orderId, status, timestamps }` — to order room and kitchen room.

## Trade-offs

- **Express over NestJS**: Faster to implement with existing Express experience; layering and modules are manual but clear.
- **PostgreSQL**: ACID and transactions for order + stock; snapshot columns on order items for historical accuracy.
- **Socket.IO**: Single namespace for orders; room-based targeting keeps logic simple.
