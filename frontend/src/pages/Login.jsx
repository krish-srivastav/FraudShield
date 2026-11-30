
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../styles/auth.css'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const account = await login({ username, password })

      if (account.role === 'ROLE_CUSTOMER') {
        navigate('/customer/dashboard', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-top">
        <Link to="/" className="auth-back">
          <ArrowLeft size={15} />
          Return to homepage
        </Link>

        <div className="auth-wordmark">
          <strong>FRAUDSHIELD</strong>
          <span>FINANCIAL INTELLIGENCE</span>
        </div>
      </div>

      <section className="auth-card">
        <div className="auth-icon">
          <LockKeyhole size={23} />
        </div>

        <span className="auth-eyebrow">SECURE ACCESS / 01</span>

        <h1>Welcome back.</h1>
        <p className="auth-subtitle">
          Sign in to access your FraudShield environment.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Enter your username"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
          />

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign in securely'}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="auth-divider">
          <span />
          <small>NEW TO FRAUDSHIELD?</small>
          <span />
        </div>

        <Link to="/register" className="auth-secondary">
          Create a customer account
        </Link>
      </section>

      <footer className="auth-footer">
        <span>SRIVASTAV GROUP</span>
        <span>K.A.C TECHNOLOGIES</span>
        <span>SECURED BY FRAUDSHIELD</span>
      </footer>
    </main>
  )
}

export default Login
