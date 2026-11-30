
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  XCircle,
  Clock3,
  Database,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function getStatus(transaction) {
  return String(transaction.status || 'UNKNOWN').toUpperCase()
}

function formatStatus(status) {
  return status.replaceAll('_', ' ')
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? '—'
    : dateFormatter.format(date)
}

function Dashboard() {
  const { apiFetch } = useAuth()

  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadTransactions = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await apiFetch('/api/transactions')

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            'Your account is not authorised to access system-wide transactions.'
          )
        }

        throw new Error(
          `Unable to load transaction data (${response.status}).`
        )
      }

      const data = await response.json()

      setTransactions(
        Array.isArray(data) ? data : []
      )

      setLastUpdated(new Date())
    } catch (err) {
      setError(
        err.message || 'Unable to connect to the transaction service.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [apiFetch])

  // Initial load and automatic refresh every 30 seconds.
  useEffect(() => {
    loadTransactions()

    const interval = window.setInterval(() => {
      loadTransactions(true)
    }, 30000)

    return () => window.clearInterval(interval)
  }, [loadTransactions])

  const metrics = useMemo(() => {
    const total = transactions.length

    const safe = transactions.filter(
      (item) => getStatus(item) === 'SAFE'
    ).length

    // Older records labelled SUSPICIOUS remain visible
    // in the attention/review group.
    const review = transactions.filter((item) =>
      ['REVIEW', 'SUSPICIOUS'].includes(getStatus(item))
    ).length

    const highRisk = transactions.filter(
      (item) => getStatus(item) === 'HIGH_RISK'
    ).length

    const percentage = (count) =>
      total ? ((count / total) * 100).toFixed(1) : '0.0'

    return {
      total,
      safe,
      review,
      highRisk,
      safePercentage: percentage(safe),
      reviewPercentage: percentage(review),
      highRiskPercentage: percentage(highRisk),
    }
  }, [transactions])

  const recentTransactions = transactions.slice(0, 8)

  const highRiskTransactions = transactions
    .filter((item) => getStatus(item) === 'HIGH_RISK')
    .slice(0, 5)

  const reviewTransactions = transactions
    .filter((item) =>
      ['REVIEW', 'SUSPICIOUS'].includes(getStatus(item))
    )
    .slice(0, 5)

  const distributionBackground = metrics.total
    ? `conic-gradient(
        #43d39a 0% ${metrics.safePercentage}%,
        #e6b65d ${metrics.safePercentage}% ${(
          Number(metrics.safePercentage) +
          Number(metrics.reviewPercentage)
        ).toFixed(1)}%,
        #f17b78 ${(
          Number(metrics.safePercentage) +
          Number(metrics.reviewPercentage)
        ).toFixed(1)}% 100%
      )`
    : 'conic-gradient(#263943 0% 100%)'

  const stats = [
    {
      label: 'Total Transactions',
      value: metrics.total.toLocaleString('en-IN'),
      change: 'DATABASE',
      description: 'saved screenings',
      icon: Activity,
      className: 'cyan',
    },
    {
      label: 'Safe Transactions',
      value: metrics.safe.toLocaleString('en-IN'),
      change: `${metrics.safePercentage}%`,
      description: 'of recorded transactions',
      icon: ShieldCheck,
      className: 'safe',
    },
    {
      label: 'Under Review',
      value: metrics.review.toLocaleString('en-IN'),
      change: `${metrics.reviewPercentage}%`,
      description: 'review / suspicious',
      icon: AlertTriangle,
      className: 'review',
    },
    {
      label: 'High Risk',
      value: metrics.highRisk.toLocaleString('en-IN'),
      change: `${metrics.highRiskPercentage}%`,
      description: 'high-risk decisions',
      icon: XCircle,
      className: 'danger',
    },
  ]

  return (
    <div className="dashboard">

      {/* Page heading */}
      <motion.section
        className="page-heading"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <p className="eyebrow">RISK INTELLIGENCE CENTRE</p>

          <h1>
            Transaction <span className="gradient-text">Overview</span>
          </h1>

          <p className="page-description">
            Monitor recorded transaction activity and investigate
            decisions requiring attention.
          </p>

          <div className="dashboard-sync">
            <Clock3 size={13} />
            {lastUpdated
              ? `Last synced ${formatDate(lastUpdated)}`
              : 'Connecting to transaction service...'}
          </div>
        </div>

        <div className="dashboard-heading-actions">
          <div className="live-indicator">
            <span />
            30-second refresh
          </div>

          <button
            type="button"
            className="dashboard-refresh"
            onClick={() => loadTransactions()}
            disabled={loading || refreshing}
          >
            <RefreshCw
              size={15}
              className={refreshing ? 'refresh-spinning' : ''}
            />
            {refreshing ? 'Refreshing...' : 'Refresh data'}
          </button>
        </div>
      </motion.section>

      {error && (
        <div className="dashboard-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadTransactions()}
          >
            Retry
          </button>
        </div>
      )}

      {/* Live database metrics */}
      <section className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon

          return (
            <motion.div
              key={stat.label}
              className={`stat-card ${stat.className}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
              }}
              whileHover={{
                y: -5,
                transition: { duration: 0.2 },
              }}
            >
              <div className="stat-top">
                <div className="stat-icon">
                  <Icon size={19} />
                </div>

                <ArrowUpRight
                  size={17}
                  className="stat-arrow"
                />
              </div>

              <div className="stat-label">{stat.label}</div>

              <div className="stat-value">
                {loading ? '—' : stat.value}
              </div>

              <div className="stat-footer">
                <span className="stat-change">{stat.change}</span>
                <span>{stat.description}</span>
              </div>
            </motion.div>
          )
        })}
      </section>

      {/* Risk distribution and service information */}
      <section className="dashboard-grid">

        <motion.div
          className="glass-panel activity-panel"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">TRANSACTION CLASSIFICATION</p>
              <h2>Risk distribution</h2>
            </div>

            <span className="distribution-count">
              {metrics.total} RECORDS
            </span>
          </div>

          <div className="distribution-visual">
            <div
              className="distribution-donut"
              style={{ background: distributionBackground }}
              role="img"
              aria-label="Transaction classification distribution"
            >
              <div className="distribution-donut-inner">
                <strong>{loading ? '—' : metrics.total}</strong>
                <span>TOTAL</span>
              </div>
            </div>

            <div className="distribution-legend">
              <div>
                <span className="legend-dot safe-dot" />
                <span>Safe</span>
                <strong>{metrics.safe}</strong>
                <small>{metrics.safePercentage}%</small>
              </div>

              <div>
                <span className="legend-dot review-dot" />
                <span>Under review</span>
                <strong>{metrics.review}</strong>
                <small>{metrics.reviewPercentage}%</small>
              </div>

              <div>
                <span className="legend-dot danger-dot" />
                <span>High risk</span>
                <strong>{metrics.highRisk}</strong>
                <small>{metrics.highRiskPercentage}%</small>
              </div>
            </div>
          </div>

          <p className="distribution-note">
            Percentages are calculated from saved transaction records.
          </p>
        </motion.div>

        <motion.div
          className="glass-panel insight-panel"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">SERVICE STATUS</p>
              <h2>Detection environment</h2>
            </div>
          </div>

          <div className="engine-status-large">
            <div className="pulse-ring">
              <ShieldCheck size={28} />
            </div>

            <div>
              <strong>
                {error ? 'Unavailable' : loading ? 'Connecting' : 'Connected'}
              </strong>
              <span>Transaction service</span>
            </div>
          </div>

          <div className="status-list">
            <div>
              <span>Database transaction feed</span>
              <strong className={error ? '' : 'text-safe'}>
                {error ? 'Unavailable' : loading ? 'Checking' : 'Available'}
              </strong>
            </div>

            <div>
              <span>Risk analysis approach</span>
              <strong className="text-safe">Rule-based</strong>
            </div>

            <div>
              <span>Data refresh interval</span>
              <strong>30 seconds</strong>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Recent database transactions */}
      <section className="glass-panel dashboard-wide-panel">
        <div className="panel-header">
          <div>
            <p className="panel-eyebrow">DATABASE RECORDS</p>
            <h2>Recent transactions</h2>
          </div>

          <span className="distribution-count">
            LATEST 8 RECORDS
          </span>
        </div>

        {loading ? (
          <p className="dashboard-empty">
            Loading transaction records...
          </p>
        ) : recentTransactions.length === 0 ? (
          <p className="dashboard-empty">
            No transactions have been recorded yet.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-transaction-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Decision</th>
                  <th>Recorded</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((transaction) => {
                  const status = getStatus(transaction)

                  return (
                    <tr key={transaction.id}>
                      <td>#{transaction.id}</td>
                      <td>
                        {transaction.customer_username ||
                          'Legacy / unassigned'}
                      </td>
                      <td>
                        {money.format(Number(transaction.amount || 0))}
                      </td>
                      <td>{transaction.type}</td>
                      <td>{transaction.location}</td>
                      <td>
                        <span className={`dashboard-status status-${status.toLowerCase()}`}>
                          {formatStatus(status)}
                        </span>
                      </td>
                      <td>{formatDate(transaction.created_at)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Investigation queues */}
      <section className="dashboard-investigation-grid">

        <div className="glass-panel investigation-panel">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">PRIORITY QUEUE</p>
              <h2>High-risk transactions</h2>
            </div>
            <span className="queue-count danger-count">
              {metrics.highRisk}
            </span>
          </div>

          {highRiskTransactions.length === 0 ? (
            <p className="dashboard-empty">
              No high-risk transactions in the current records.
            </p>
          ) : (
            <div className="investigation-list">
              {highRiskTransactions.map((transaction) => (
                <div className="investigation-item" key={transaction.id}>
                  <div className="investigation-icon danger-icon">
                    <XCircle size={18} />
                  </div>

                  <div className="investigation-detail">
                    <strong>Transaction #{transaction.id}</strong>
                    <span>
                      {transaction.type} · {transaction.location}
                    </span>
                  </div>

                  <strong className="investigation-amount">
                    {money.format(Number(transaction.amount || 0))}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel investigation-panel">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">ANALYST ATTENTION</p>
              <h2>Review queue</h2>
            </div>
            <span className="queue-count review-count">
              {metrics.review}
            </span>
          </div>

          {reviewTransactions.length === 0 ? (
            <p className="dashboard-empty">
              No transactions currently require review.
            </p>
          ) : (
            <div className="investigation-list">
              {reviewTransactions.map((transaction) => (
                <div className="investigation-item" key={transaction.id}>
                  <div className="investigation-icon review-icon">
                    <AlertTriangle size={18} />
                  </div>

                  <div className="investigation-detail">
                    <strong>
                      Transaction #{transaction.id} · {formatStatus(getStatus(transaction))}
                    </strong>
                    <span>
                      {transaction.type} · {transaction.location}
                    </span>
                  </div>

                  <strong className="investigation-amount">
                    {money.format(Number(transaction.amount || 0))}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

      </section>

      <div className="dashboard-data-footnote">
        <Database size={13} />
        Metrics reflect the transactions currently stored in the FraudShield database.
        Older records without customer ownership remain classified as unassigned.
      </div>

    </div>
  )
}

export default Dashboard
