import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { UserRole } from '../data/types'

interface ProtectedRouteProps {
  children: React.ReactNode
  role?: UserRole
}

export function ProtectedRoute({
  children,
  role,
}: ProtectedRouteProps) {
  const { isAuthenticated, loading, can } = useAuth()
  const location = useLocation()

  if (loading || !isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (role && !can(role)) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
