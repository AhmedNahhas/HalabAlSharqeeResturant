import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useStore } from './StoreContext'
import type { User, UserRole } from '../data/types'

const STORAGE_KEY = 'hsh-auth-v1'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  can: (role: UserRole) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const { users } = useStore()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as { userId: string }
        if (parsed?.userId && active) {
          const found = users.find(
            (u) => u.id === parsed.userId && u.isActive,
          )
          if (found) setUser(found)
        }
      }
    } catch {
      // ignore corrupt storage
    }
    setLoading(false)
    return () => {
      active = false
    }
  }, [users])

  const login = useCallback(
    (username: string, password: string) => {
      const found = users.find(
        (u) => u.username === username.trim() && u.isActive,
      )
      if (!found) return Promise.resolve(false)
      if (!password.trim()) return Promise.resolve(false)
      setUser(found)
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ userId: found.id }),
        )
      } catch {
        // ignore storage errors
      }
      return Promise.resolve(true)
    },
    [users],
  )

  const logout = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const can = useCallback((role: UserRole) => user?.role === role, [user])

  const value: AuthContextValue = useMemo(
    () => ({ user, isAuthenticated: !!user, loading, login, logout, can }),
    [user, loading, login, logout, can],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
