
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'

import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import CustomerDashboard from './pages/CustomerDashboard'

import Dashboard from './pages/Dashboard'
import AnalyzeTransaction from './pages/AnalyzeTransaction'
import Transactions from './pages/Transactions'
import AuditLogs from './pages/AuditLogs'

import AppShell from './components/AppShell'

function RequireRole({ allowedRoles, children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  if (!allowedRoles.includes(user.role)) {
    const destination = user.role === 'ROLE_CUSTOMER'
      ? '/customer/dashboard'
      : '/dashboard'

    return <Navigate to={destination} replace />
  }

  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin and analyst environment */}
      <Route
        element={
          <RequireRole
            allowedRoles={['ROLE_ADMIN', 'ROLE_ANALYST']}
          >
            <AppShell />
          </RequireRole>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analyze" element={<AnalyzeTransaction />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/audit" element={<AuditLogs />} />
      </Route>

      {/* Customer environment */}
      <Route
        path="/customer/dashboard"
        element={
          <RequireRole allowedRoles={['ROLE_CUSTOMER']}>
            <CustomerDashboard />
          </RequireRole>
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
