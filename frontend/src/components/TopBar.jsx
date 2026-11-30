
import { Bell, Search, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function TopBar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const roleLabels = {
    ROLE_ADMIN: 'Administrator',
    ROLE_ANALYST: 'Security Analyst',
    ROLE_CUSTOMER: 'Customer',
  }

  const username = user?.username || 'User'
  const roleLabel = roleLabels[user?.role] || 'Authenticated User'
  const initial = username.charAt(0).toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="topbar">
      <div className="search-container">
        <Search size={18} />

        <input
          type="search"
          placeholder="Search transactions, IDs, locations..."
          aria-label="Search"
        />

        <span className="search-shortcut">⌘ K</span>
      </div>

      <div className="topbar-actions">
        <button
          className="icon-button"
          aria-label="Notifications"
          type="button"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="profile">
          <div className="profile-avatar">{initial}</div>

          <div className="profile-info">
            <span className="profile-name">{username}</span>
            <span className="profile-role">{roleLabel}</span>
          </div>
        </div>

        <button
          className="icon-button"
          type="button"
          aria-label="Sign out"
          title="Sign out"
          onClick={handleLogout}
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}

export default TopBar
