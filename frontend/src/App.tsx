import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { CustomerLayout } from './components/CustomerLayout'
import { AdminLayout } from './components/AdminLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { CustomerMenuPage } from './features/customer-menu/CustomerMenuPage'
import { MealDetailsPage } from './features/customer-menu/MealDetailsPage'
import { CartPage } from './features/cart/CartPage'
import { OrderTrackingPage } from './features/customer-orders/OrderTrackingPage'
import { KitchenPage } from './features/kitchen/KitchenPage'
import { DashboardPage } from './features/admin-dashboard/DashboardPage'
import { AdminOrdersPage } from './features/admin-orders/AdminOrdersPage'
import { MenuManagementPage } from './features/menu-management/MenuManagementPage'
import { TablesPage } from './features/tables/TablesPage'
import { ReportsPage } from './features/reports/ReportsPage'
import { SettingsPage } from './features/settings/SettingsPage'
import { LoginPage } from './features/auth/LoginPage'
import { QrSignPage } from './features/qr-sign/QrSignPage'

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/qr-sign" element={<QrSignPage />} />

      <Route element={<CustomerLayout />}>
        <Route index element={<Navigate to="/menu" replace />} />
        <Route path="menu" element={<CustomerMenuPage />} />
        <Route path="menu/item/:itemId" element={<MealDetailsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="orders/:orderId" element={<OrderTrackingPage />} />
      </Route>

      <Route
        path="/kitchen"
        element={
          <ProtectedRoute>
            <KitchenPage />
          </ProtectedRoute>
        }
      />

      <Route path="/admin" element={<AdminLayout />}>
        <Route element={<ProtectedRoute role="ADMIN"><Outlet /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="menu" element={<MenuManagementPage />} />
          <Route path="tables" element={<TablesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/menu" replace />} />
    </Routes>
  )
}

export default App
