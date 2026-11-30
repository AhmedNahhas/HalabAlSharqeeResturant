# Frontend Progress — حلب الشرقي (Lazzeh)

## What was done

### 1. Fixed white / blank page
**Root cause:** `frontend/src/main.tsx` rendered `<App />` inside `<BrowserRouter>` but never wrapped it with the React context providers.  
`CustomerLayout` calls `useStore()` / `useCart()`, and `ProtectedRoute` calls `useAuth()`. Each hook throws `"must be used within XProvider"`, which unmounted the React tree and left a blank page.

**Fix:** Wrapped the app in `main.tsx` with all three providers (`StoreProvider` outermost → `CartProvider` → `AuthProvider` → `App`):

```tsx
<BrowserRouter>
  <StoreProvider>
    <CartProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </CartProvider>
  </StoreProvider>
</BrowserRouter>
```

### 2. Auto-redirect login by role
**Before:** `LoginPage` always redirected to `/menu` after login, so admin/chef users landed on the customer menu instead of the dashboard/kitchen.

**Fix:** `LoginPage.tsx` now reads `user.role` from `useAuth()` and redirects:
- `ADMIN` → `/admin` (dashboard)
- `CHEF` → `/kitchen` (chief / kitchen screen)
- default → `/menu` (customer)

### 3. Demo credentials
Seeded users in `frontend/src/data/mock.ts` (`seedUsers`):

| Username | Role | Page | Password |
|----------|------|------|----------|
| `admin` | `ADMIN` | `/admin` | any non-empty string (e.g. `admin`) |
| `chef` | `CHEF` | `/kitchen` | any non-empty string (e.g. `chef`) |
| `chef2` | `CHEF` | `/kitchen` | any non-empty string |

Login only checks that the username exists and the password field is not empty.

### 4. Verification
- `tsc -b` typecheck passes with no errors.
- Dev server runs on `http://localhost:5174` (port 5174, strict).
- Build script: `npm run build` (`tsc -b && vite build`).
- Lint: `npm run lint` (`oxlint`).
- Preview: `npm run preview` (port 4174).

## Remaining / next
- Backend integration (currently uses in-memory mock store + localStorage, no real API).

## Dark mode (completed)
Inverted the design system from light to dark in `frontend/src/index.css`:

- **Background:** `--off-white` `#faf8f5` → `#191817` (charcoal)
- **Panels:** `--panel` `#ffffff` → `#272624` (charcoal-soft)
- **Borders:** `--border` `#e7e4df` → `#3a3835`, `--border-soft` `#efece8` → `#2c2a27`
- **Text:** `--text` `#1a1816` → `#f3f0ec` (light), `--text-muted` → `#b9b3aa`, `--text-dim` → `#8a7d6e`
- **Success/danger backgrounds:** darkened (`--success-bg` `#1b2f24`, `--danger-bg` `#3d1f18`)
- **Shadows:** darkened to work on dark canvas
- **Hardcoded light backgrounds** (`#efece8` used in food images, meal cards, cart thumbnails, tracking notes, timeline markers) → `var(--charcoal-pane)`
- **Badges, notices, icon buttons:** recolored for dark canvas
- Gold accent kept as primary brand color; dark text (`#1a1816`) retained only on gold surfaces (buttons, badges, active states)

---

# Backend Integration (Step 3 — connected to real API)

The frontend now talks to the NestJS backend instead of the in-memory mock/localStorage.

## What changed
- **`src/lib/api.ts`** (new): typed fetch client for every backend endpoint
  (auth, public menu/settings/table/orders, admin categories/menu-items/tables/orders/
  payments/users/settings, kitchen). Uses `credentials: 'include'` (cookie auth) and
  sends `x-order-token` / `Idempotency-Key` headers where required.
- **`src/lib/socket.ts`** (new): Socket.IO client for realtime order/menu/table events.
- **`src/lib/config.ts`**: added `API_BASE_URL` (`/api/v1`) + `resolveAssetUrl`.
- **`AuthContext`**: real `POST /auth/login`, `/auth/logout`, `GET /auth/me`.
  `login()` now returns the logged-in `User` (used by LoginPage for routing).
- **`StoreContext`**: API-backed. Loads admin data when authenticated, otherwise public
  menu + settings. All mutations call the API then refresh. Subscribes to realtime
  events. `createOrder` is now async and returns `{ order, orderAccessToken }`.
  Menu images sent as data URLs are uploaded via the image endpoint.
- **`ProtectedRoute`**: shows a loading state while `me()` resolves (no false redirect).
- **Customer pages** (`CustomerMenuPage`, `MealDetailsPage`, `CartPage`,
  `OrderTrackingPage`, `CustomerLayout`): resolve the table via `GET /public/tables/:token`,
  create orders via `POST /public/orders`, and track via `GET /public/orders/:id` using the
  one-time order token stored in `sessionStorage` (`hsh-order-token-<orderId>`).
- **`vite.config.ts`**: dev proxy for `/api` and `/uploads` → `http://localhost:3000`.
- Admin/kitchen pages were left unchanged (StoreContext interface preserved).

## How to run (full stack)
- Backend: `cd backend && npm run start:dev` (serves API + built frontend at :3000).
- Frontend dev: `cd frontend && npm run dev` (Vite on :5174, proxies to :3000).
- Production: `cd frontend && npm run build`, then open `http://localhost:3000/`.
- Demo login: `admin` / `admin` (ADMIN), `chef` / `admin` (CHEF).

## Verified
- `npm run build` passes (tsc + vite).
- Backend serves the built SPA; `/api/v1/public/settings`, login (cookie),
  `/admin/orders`, `/admin/payments` all return 200 with correct data.
