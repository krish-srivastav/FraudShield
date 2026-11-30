
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'

const AuthContext = createContext(null)

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8080'

function createBasicHeader(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`)
  let binary = ''

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })

  return `Basic ${window.btoa(binary)}`
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)

  const login = useCallback(async ({ username, password }) => {
    const authorization = createBasicHeader(
      username.trim(),
      password
    )

    let response

    try {
      response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: 'GET',
        headers: {
          Authorization: authorization,
        },
      })
    } catch {
      throw new Error(
        'Cannot connect to FraudShield. Check whether the backend is running.'
      )
    }

    const data = await response.json().catch(() => ({}))

    if (response.status === 401) {
      throw new Error('Incorrect username or password.')
    }

    if (!response.ok) {
      throw new Error(
        data.message || 'Login failed. Please try again.'
      )
    }

    if (
      !['ROLE_ADMIN', 'ROLE_ANALYST', 'ROLE_CUSTOMER'].includes(data.role)
    ) {
      throw new Error('Your account has an unsupported role.')
    }

    const authenticatedSession = {
      user: data,
      authorization,
    }

    setSession(authenticatedSession)

    return data
  }, [])

  const register = useCallback(async ({
    username,
    email,
    password,
  }) => {
    let response

    try {
      response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      })
    } catch {
      throw new Error(
        'Cannot connect to FraudShield. Check whether the backend is running.'
      )
    }

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        data.error || data.message || 'Registration failed.'
      )
    }

    // A public registration always creates a customer.
    return login({ username, password })
  }, [login])

  const logout = useCallback(() => {
    setSession(null)
  }, [])

  const apiFetch = useCallback(async (path, options = {}) => {
    if (!session) {
      throw new Error('You must sign in first.')
    }

    const headers = new Headers(options.headers || {})

    headers.set('Authorization', session.authorization)

    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    return fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  }, [session])

  const value = useMemo(() => ({
    user: session?.user || null,
    isAuthenticated: Boolean(session),
    login,
    register,
    logout,
    apiFetch,
  }), [session, login, register, logout, apiFetch])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
