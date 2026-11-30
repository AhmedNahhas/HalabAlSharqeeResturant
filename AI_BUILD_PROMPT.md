# AI Build Prompt — Lazzeh Restaurant QR Ordering System (حلب الشرقي)

> Copy everything below and send it to any coding AI. It contains the full idea,
> architecture, database schema, API contract, frontend behavior, and the exact
> setup + LAN/QR testing steps so the AI can rebuild the same system on any laptop.

---

## 1. Goal
Build a **local, offline-first restaurant ordering system** for a single restaurant
("حلب الشرقي" / Lazzeh). One laptop acts as the **server** (backend + serves the built
frontend). Customers connect on the **same Wi-Fi**, scan a **per-table QR code**, reach the
customer menu in their phone browser, and send orders **without creating an account**.
Staff (Chef/Admin) use the same laptop. All UI is **Arabic + RTL**. No cloud, no external
services, no customer accounts, no online payment gateway.

## 2. Roles
- **Customer** (no account): browse menu by table QR, add items, send order, track status, cancel/modify only while status is NEW.
- **Chef** (login): kitchen display — accept → prepare → ready → served; order history.
- **Admin** (login): dashboard, orders (edit/cancel/status/payments), menu & categories
  CRUD + image upload, tables + QR management, reports, settings, staff management.

## 3. Tech Stack
- **Backend:** Node.js + NestJS + TypeScript + Prisma ORM + PostgreSQL. JWT auth in an
  HttpOnly cookie. Socket.IO for realtime. `qrcode` for table QR. Swagger at `/api/docs`.
  Local image storage in `backend/uploads/`. Serves the built React app with SPA fallback.
- **Frontend:** React + TypeScript + Vite + React Router. Context providers for
  Store/Cart/Auth. `qrcode` for client-side QR. Socket.IO client for live updates.
- **DB:** PostgreSQL (local). All money uses `Decimal(10,2)`. Order numbers are `BigInt`.

## 4. Database (Prisma) — 9 tables
Enums: `UserRole{ADMIN,CHEF}`, `OrderStatus{NEW,ACCEPTED,PREPARING,READY,SERVED,CANCELLED}`,
`PaymentStatus{UNPAID,PARTIALLY_PAID,PAID,REFUNDED}`,
`PaymentMethod{CASH,CARD,OTHER}`, `PaymentRecordStatus{COMPLETED,REFUNDED}`.

Tables (UUID PKs unless noted):
- `users(id, fullName, username unique, passwordHash, role, isActive, createdAt, updatedAt)`
- `dining_tables(id, tableNumber unique, label?, publicToken unique, isActive, createdAt, updatedAt)`
- `categories(id, name, description?, sortOrder, isActive, createdAt, updatedAt)`
- `menu_items(id, categoryId→categories, name, description?, price Decimal(10,2), imagePath?, isAvailable, isActive, sortOrder, createdAt, updatedAt)`
- `orders(id, orderNumber BigInt unique, tableId→dining_tables, status, paymentStatus, subtotal, discountAmount, totalAmount, customerNote?, orderAccessTokenHash?, idempotencyKey? unique, createdAt, updatedAt, acceptedAt?, preparingAt?, readyAt?, servedAt?, cancelledAt?, cancelledReason?)`
- `order_items(id, orderId→orders, menuItemId?→menu_items, itemNameSnapshot, unitPrice, quantity, lineTotal, notes?, createdAt)`
- `order_status_history(id, orderId→orders, changedByUserId?→users, oldStatus?, newStatus, note?, createdAt)`
- `payments(id, orderId→orders, amount, method, status, receivedByUserId?→users, paidAt, note?)`
- `restaurant_settings(id, restaurantName, currencyCode, timezone, updatedAt)` (single row)

Rules: money stored as Decimal and **always recalculated server-side from the DB** (never
trust client prices). Order items snapshot `itemNameSnapshot` + `unitPrice`. Every status
change is written to `order_status_history`. Customer order access uses a **one-time token**
returned at creation; only its hash is stored. Soft-delete (disable) categories/items/tables.

## 5. API Contract (base path `/api/v1`)
**Auth:** `POST /auth/login` (sets HttpOnly `access_token` cookie), `POST /auth/logout`, `GET /auth/me`.
**Public (no auth):**
- `GET /public/settings` → `{restaurantName,currencyCode,timezone}`
- `GET /public/menu` → `{categories, items}` (active categories + available items)
- `GET /public/menu/categories`, `GET /public/menu/categories/:id/items`, `GET /public/menu/items/:id`
- `GET /public/tables/:token` → validate QR, return `{id,tableNumber,label}`
- `POST /public/orders` (header `Idempotency-Key`) body `{tableToken, items:[{menuItemId,quantity,notes?}], customerNote?}` → `{order, orderAccessToken, replayed}`
- `GET /public/orders/:id` and `/status` (header `x-order-token`)
- `PATCH /public/orders/:id` (modify, only if NEW), `POST /public/orders/:id/cancel`
**Admin (ADMIN):**
- `/admin/users` CRUD + `/:id/password`; `/admin/settings` GET/PATCH
- `/admin/categories` CRUD + `/:id/activation`; `/admin/menu-items` CRUD + `/:id/image` (POST/DELETE) + `/:id/availability` + `/reorder`
- `/admin/tables` CRUD + `/:id/rotate-token` + `/:id/qr` (PNG); `/admin/orders` list/detail/edit/cancel/status; `/admin/payments` (list all), `/admin/orders/:id/payments` (POST/GET), `/admin/payments/:id/refund`
- `/admin/reports/{summary,revenue,tables,top-items,orders}`
**Kitchen (CHEF/ADMIN):** `/kitchen/orders`, `/kitchen/orders/history`, `/kitchen/orders/:id`, `PATCH /kitchen/orders/:id/status`.
**Realtime (Socket.IO):** emits `order.created`, `order.updated`, `order.status.updated`, `menu.updated`, `table.updated`.
Status flow: NEW→ACCEPTED→PREPARING→READY→SERVED; CANCELLED from NEW/ACCEPTED/PREPARING.

## 6. Frontend Behavior
- Customer routes: `/menu` (optional `?table=<token>`), `/menu/item/:id`, `/cart`, `/orders/:id`.
- Staff routes: `/login`, `/kitchen`, `/admin` (+ orders/menu/tables/reports/settings), `/qr-sign`.
- `StoreContext` loads admin data when authenticated else public menu+settings; all mutations
  call the API then refresh; subscribes to realtime. `AuthContext` uses real cookie auth.
- Cart persists in localStorage; the one-time order token is kept in `sessionStorage`
  (`hsh-order-token-<orderId>`) for tracking. Table is resolved via `/public/tables/:token`.
- Vite dev proxy: `/api` and `/uploads` → `http://localhost:3000`.

## 7. Environment / Config
`backend/.env`:
```
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://postgres:12345678@localhost:5432/HalabSharqee?schema=public"
SESSION_SECRET="change-me-long-random"
APP_BASE_URL="http://<LAPTOP_LAN_IP>:3000"
UPLOAD_DIR="./uploads"
RESTAURANT_TIMEZONE="Asia/Damascus"
```
`frontend/.env`:
```
VITE_APP_BASE_URL=http://<LAPTOP_LAN_IP>:3000
```
Demo seed users (password `admin`): `admin` (ADMIN), `chef`, `chef2` (CHEF). Seed also creates
4 categories, ~15 menu items (SYP prices), 8 tables with random tokens, and settings.

## 8. Build & Run (on the laptop server)
```
# 1) PostgreSQL: create DB "HalabSharqee" (user postgres / password 12345678)
# 2) Backend
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run build
npm run start:prod        # serves API + built frontend on 0.0.0.0:3000
# 3) Frontend (once, to produce dist/ with the LAN IP baked into QR)
cd frontend
npm install
npm run build
```
Open `http://localhost:3000/` (laptop) and `http://<LAPTOP_LAN_IP>:3000/` (phone).

## 9. Wi-Fi / QR Testing (the key scenario)
1. Find the laptop LAN IP: `ipconfig` (Wi-Fi adapter IPv4, e.g. `192.168.1.108`).
2. Put that IP in **both** `backend/.env` `APP_BASE_URL` and `frontend/.env`
   `VITE_APP_BASE_URL`, then rebuild the frontend (`npm run build`).
3. Allow the port (run once in an **Administrator** PowerShell):
   `New-NetFirewallRule -DisplayName "Lazzeh 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow`
4. Start the backend. On the laptop log in at `http://<IP>:3000/login`.
5. In **Tables**, download/print a table QR (encodes `http://<IP>:3000/menu?table=<token>`).
6. Phone on the same Wi-Fi scans the QR → menu → add items → send order → appears live on the
   laptop kitchen/admin screen.
Notes: the QR must encode the LAN IP (not localhost). If the laptop IP changes (DHCP), update
both `.env` files, rebuild the frontend, and reprint QRs. Use a DHCP reservation/static IP to
avoid this. Keep the laptop awake and on the same Wi-Fi.

## 10. Conventions / Guardrails
- Do not invent schema/routes beyond this contract without confirming with the owner.
- Never commit `.env` or secrets. Never store the plaintext customer order token.
- Keep all UI Arabic + RTL. Money is SYP by default (configurable in settings).
- Prices/totals are authoritative on the server; the client display is advisory only.