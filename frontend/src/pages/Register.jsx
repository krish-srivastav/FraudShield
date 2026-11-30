
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../styles/auth.css'

function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const account = await register({
        username,
        email,
        password,
      })

      if (account.role !== 'ROLE_CUSTOMER') {
        throw new Error('Unexpected account role.')
      }

      navigate('/customer/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Registration failed.')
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
          <UserPlus size={23} />
        </div>

        <span className="auth-eyebrow">CUSTOMER ENROLMENT / 02</span>

        <h1>Create your account.</h1>
        <p className="auth-subtitle">
          Establish your secure personal FraudShield environment.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="new-username">Username</label>
          <input
            id="new-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Choose a username"
            minLength={4}
            maxLength={30}
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            maxLength={255}
            required
          />

          <label htmlFor="new-password">Password</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create a strong password"
            minLength={14}
            required
          />

          <p className="auth-hint">
            Use at least 14 characters. Maximum 72 UTF-8 bytes.
          </p>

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
            {loading ? 'Creating account...' : 'Create customer account'}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="auth-divider">
          <span />
          <small>ALREADY REGISTERED?</small>
          <span />
        </div>

        <Link to="/login" className="auth-secondary">
          Sign in to your account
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

export default Register
