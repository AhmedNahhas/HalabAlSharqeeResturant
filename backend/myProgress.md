# Backend Progress — Lazzeh Restaurant (حلب الشرقي)

## Summary
Built the complete NestJS + Prisma + PostgreSQL backend in `backend/`, following
`backend_specification_english.txt` (converted from BACKEND.pdf) exactly. Swagger is
enabled. The backend serves the built React frontend as static files and exposes the API
under `/api/v1`.

## Tech Stack
- NestJS 10 + TypeScript
- Prisma 5 + PostgreSQL 18 (local)
- Passport + JWT (HttpOnly cookie `access_token`)
- bcryptjs for password hashing
- Socket.IO for realtime kitchen/dashboard updates
- `qrcode` for table QR generation
- `@nestjs/swagger` (Swagger UI at `/api/docs`)
- Local image storage in `backend/uploads/menu/`

## Database
- DB: `HalabSharqee` on `localhost:5432` (user `postgres`).
- Connection set in `backend/.env` (`DATABASE_URL`).
- Migration created and applied: `prisma/migrations/20261130104211_init/migration.sql`.
- Seed run (`prisma db seed`) creates:
  - Demo users: `admin` (ADMIN), `chef`, `chef2` (CHEF) — password `admin`.
  - 4 categories (مشويات، مقبلات، مشروبات، حلويات).
  - 15 menu items with prices (SYP).
  - 8 tables with random public tokens.
  - Restaurant settings (currency SYP, timezone Asia/Damascus).

## Modules Implemented
- **Auth** (`/auth`): login (sets HttpOnly cookie), logout, me. Public + JWT guard.
- **Users** (`/admin/users`, ADMIN): list/create/details/update/change-password.
- **Settings** (`/admin/settings`, ADMIN): get/update restaurant name, currency, timezone.
- **Categories** (`/admin/categories`, ADMIN): CRUD + soft delete + activation.
- **Menu Items** (`/admin/menu-items`, ADMIN): CRUD, soft delete, image upload/replace/delete,
  availability toggle, reorder. Public menu under `/public/menu` (menu, categories,
  category items, item details).
- **Tables & QR** (`/admin/tables`, ADMIN): CRUD, disable, rotate-token, download QR PNG.
  Public `/public/tables/:token` validates the QR token.
- **Orders**:
  - Public (`/public/orders`): create (server-side price calc in a transaction, idempotency
    via `Idempotency-Key`, returns one-time `orderAccessToken`), details/status (require
    `x-order-token`), modify (only when NEW), cancel (only when NEW).
  - Admin (`/admin/orders`, ADMIN): list/search/filter, details, edit (audit logged),
    cancel with reason, status change.
- **Kitchen** (`/kitchen/orders`, CHEF/ADMIN): active orders (oldest→newest), details,
  status update (validated flow NEW→ACCEPTED→PREPARING→READY→SERVED), history.
- **Payments** (`/admin/...`, ADMIN): record payment, list order payments, refund.
  Recomputes order `paymentStatus` (UNPAID/PARTIALLY_PAID/PAID/REFUNDED).
- **Reports** (`/admin/reports`, ADMIN): summary (today/week/month, timezone-aware),
  revenue by range, per-table stats, top items, order counts by status.
- **Realtime** (Socket.IO): emits `order.created`, `order.updated`,
  `order.status.updated`, `menu.updated`, `table.updated`.
- **Uploads**: served at `/uploads/...`; menu images saved to `backend/uploads/menu/`.

## Key Guarantees (from spec)
- Prices/totals always recalculated from DB; client prices ignored.
- Order items store `itemNameSnapshot` + `unitPrice` (history preserved).
- Order status changes recorded in `order_status_history` with who/when/note.
- Customer order access via hashed one-time token (plaintext never stored).
- Soft deletes for categories/items/tables (no hard delete of referenced records).
- Global `ValidationPipe` (whitelist), global JWT + Roles guards, Decimal/BigInt-safe
  JSON serialization interceptor.

## How to Run
```
cd backend
npm run prisma:generate      # after schema changes
npm run prisma:migrate       # dev migrations
npm run seed                 # seed demo data
npm run start:dev            # dev server (port 3000)
npm run build && npm run start:prod
```
- API base: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api/docs`
- Frontend (built) served at `http://localhost:3000/` once `frontend/dist` exists.

## Verified
- `nest build` passes (no TS errors).
- Server boots, all routes mapped, Swagger returns 200.
- Public menu, admin login, and public order creation tested successfully
  (order #1001, total 190000 computed from DB).

## Notes / Next
- Frontend still uses its mock store; Step 3 will replace it with the real API
  (base URL `/api/v1`, cookie auth, `x-order-token` for customer tracking).
- `.env` is git-ignored; never commit secrets.

## Step 3 — Frontend connected
- Added `GET /public/settings` (public restaurant name/currency/timezone) and
  `GET /admin/payments` (list all payments) to support the existing frontend data layer.
- Frontend now uses the real API (see `frontend/myProgress.md`). Rebuild after changes:
  `npm run build && npm run start:prod` serves the SPA + API on port 3000.