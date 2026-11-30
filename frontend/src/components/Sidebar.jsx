
import BrandLogo from './BrandLogo'

import {
  Activity,
  BarChart3,
  FileClock,
  LayoutDashboard,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react'

import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navigation = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    label: 'Analyze Transaction',
    path: '/analyze',
    icon: ScanSearch,
  },
  {
    label: 'Transactions',
    path: '/transactions',
    icon: BarChart3,
  },
  {
    label: 'Audit Logs',
    path: '/audit',
    icon: FileClock,
  },
]

function Sidebar() {
  const { user } = useAuth()

  const workspaceLabel =
    user?.role === 'ROLE_ADMIN'
      ? 'Administrator workspace'
      : 'Analyst workspace'

  return (
    <aside className="sidebar">

      {/* Brand identity */}
      <div className="brand">
        <BrandLogo compact />
      </div>

      {/* Role-aware workspace indicator */}
      <div className="system-status">
        <span className="status-dot" />
        <span>{workspaceLabel}</span>
      </div>

      {/* Main navigation */}
      <nav
        className="navigation"
        aria-label="Primary navigation"
      >
        <div className="nav-section-title">
          WORKSPACE
        </div>

        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/dashboard'}
            aria-label={label}
            className={({ isActive }) =>
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="active-nav"
                    className="active-nav-indicator"
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 30,
                    }}
                  />
                )}

                <Icon
                  size={19}
                  strokeWidth={1.8}
                />

                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Sidebar footer */}
      <div className="sidebar-bottom">

        <div className="engine-card">

          <div className="engine-icon">
            <Activity size={19} />
          </div>

          <div>
            <div className="engine-title">
              Detection Engine
            </div>

            <div className="engine-status">
              Rule-based risk scoring
            </div>
          </div>

          <ShieldCheck
            size={15}
            className="engine-shield"
          />

        </div>

        <div className="sidebar-version">
          <span>K.A.C TECHNOLOGIES</span>
          <span>FRAUDSHIELD · VERSION 1.0</span>
        </div>

      </div>

    </aside>
  )
}

export default Sidebar
