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
