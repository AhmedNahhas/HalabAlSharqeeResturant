import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Logo } from '../../components/Logo'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const loggedIn = await login(username, password)
      if (!loggedIn) {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة.')
        setLoading(false)
        return
      }
      const defaultRoute =
        loggedIn.role === 'ADMIN'
          ? '/admin'
          : loggedIn.role === 'CHEF'
          ? '/kitchen'
          : '/menu'
      navigate(searchParams.get('from') || defaultRoute, { replace: true })
    } catch {
      setError('تعذر تسجيل الدخول. حاول مرة أخرى.')
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Logo tone="dark" size="lg" />
        <h1>تسجيل الدخول</h1>
        <p>أدخل اسم المستخدم وكلمة المرور للدخول إلى لوحة الإدارة.</p>

        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="field">
            <span>اسم المستخدم</span>
            <input
              className="input"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="مثال: admin"
              aria-label="اسم المستخدم"
            />
          </div>
          <div className="field">
            <span>كلمة المرور</span>
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              aria-label="كلمة المرور"
            />
          </div>
          <button
            type="submit"
            className="btn btn--gold btn--block btn--lg"
            disabled={loading}
          >
            {loading ? 'جاري الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>

        <div className="auth-footer">
          <p>بيانات الدخول التجريبية: <strong>admin</strong> / <strong>chef</strong></p>
        </div>

        <div className="auth-footer" style={{ marginTop: 10 }}>
          <Link to="/menu">الذهاب إلى قائمة العملاء</Link>
        </div>
      </div>
    </div>
  )
}
