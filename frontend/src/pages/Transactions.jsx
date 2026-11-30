
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  Search,
  RefreshCw,
  ShieldCheck,
  XCircle,
  FileSearch,
  UserRound,
  Database,
  Clock3,
  X,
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

function statusOf(transaction) {
  return String(transaction.status || 'UNKNOWN').toUpperCase()
}

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Not available'
    : dateFormatter.format(date)
}

function Transactions() {
  const { apiFetch } = useAuth()

  const [transactions, setTransactions] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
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
        throw new Error(
          `Unable to retrieve transactions (${response.status}).`
        )
      }

      const data = await response.json()
      const records = Array.isArray(data) ? data : []

      setTransactions(records)

      setSelectedId((currentId) => {
        if (records.some((item) => item.id === currentId)) {
          return currentId
        }

        return records[0]?.id ?? null
      })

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

  useEffect(() => {
    loadTransactions()

    const interval = window.setInterval(() => {
      loadTransactions(true)
    }, 30000)

    return () => window.clearInterval(interval)
  }, [loadTransactions])

  const counts = useMemo(() => {
    const safe = transactions.filter(
      (item) => statusOf(item) === 'SAFE'
    ).length

    const review = transactions.filter(
      (item) => ['REVIEW', 'SUSPICIOUS'].includes(statusOf(item))
    ).length

    const highRisk = transactions.filter(
      (item) => statusOf(item) === 'HIGH_RISK'
    ).length

    const unassigned = transactions.filter(
      (item) => !item.customer_username
    ).length

    return {
      total: transactions.length,
      safe,
      review,
      highRisk,
      unassigned,
    }
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    const term = search.trim().toLowerCase()

    return transactions.filter((transaction) => {
      const status = statusOf(transaction)

      const matchesSearch = !term || [
        transaction.id,
        transaction.customer_username,
        transaction.customer_id,
        transaction.type,
        transaction.location,
        transaction.status,
      ].some((value) =>
        String(value ?? '').toLowerCase().includes(term)
      )

      let matchesFilter = true

      if (filter === 'SAFE') {
        matchesFilter = status === 'SAFE'
      } else if (filter === 'REVIEW') {
        matchesFilter = ['REVIEW', 'SUSPICIOUS'].includes(status)
      } else if (filter === 'HIGH_RISK') {
        matchesFilter = status === 'HIGH_RISK'
      } else if (filter === 'UNASSIGNED') {
        matchesFilter = !transaction.customer_username
      }

      return matchesSearch && matchesFilter
    })
  }, [transactions, search, filter])

  const selectedTransaction = transactions.find(
    (item) => item.id === selectedId
  )

  const selectedStatus = selectedTransaction
    ? statusOf(selectedTransaction)
    : ''

  return (
    <div className="investigation-page">

      {/* Page header */}
      <motion.section
        className="page-heading investigation-heading"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div>
          <p className="eyebrow">INVESTIGATION / TRANSACTION MONITOR</p>

          <h1>
            Transaction <span className="gradient-text">Intelligence</span>
          </h1>

          <p className="page-description">
            Search, classify and inspect recorded transaction activity.
          </p>

          <div className="investigation-sync">
            <Clock3 size={13} />
            {lastUpdated
              ? `Last synced ${formatDate(lastUpdated)}`
              : 'Connecting to transaction service...'}
          </div>
        </div>

        <button
          type="button"
          className="investigation-refresh"
          onClick={() => loadTransactions()}
          disabled={loading || refreshing}
        >
          <RefreshCw size={15} />
          {refreshing ? 'Refreshing...' : 'Refresh records'}
        </button>
      </motion.section>

      {/* Summary metrics */}
      <section className="investigation-summary">
        <div className="investigation-summary-card">
          <Activity size={18} />
          <span>Total records</span>
          <strong>{loading ? '—' : counts.total}</strong>
        </div>

        <div className="investigation-summary-card">
          <ShieldCheck size={18} />
          <span>Safe</span>
          <strong>{loading ? '—' : counts.safe}</strong>
        </div>

        <div className="investigation-summary-card">
          <AlertTriangle size={18} />
          <span>Review / suspicious</span>
          <strong>{loading ? '—' : counts.review}</strong>
        </div>

        <div className="investigation-summary-card">
          <XCircle size={18} />
          <span>High risk</span>
          <strong>{loading ? '—' : counts.highRisk}</strong>
        </div>
      </section>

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

      {/* Main workspace */}
      <section className="investigation-workspace">

        {/* Transaction register */}
        <div className="glass-panel transaction-register">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">DATABASE REGISTER</p>
              <h2>Recorded transactions</h2>
            </div>

            <span className="distribution-count">
              {filteredTransactions.length} RESULTS
            </span>
          </div>

          <div className="investigation-controls">
            <div className="investigation-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search ID, customer, type, location..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search transactions"
              />
            </div>

            <select
              className="investigation-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Filter transactions"
            >
              <option value="ALL">All decisions</option>
              <option value="SAFE">Safe</option>
              <option value="REVIEW">Review / suspicious</option>
              <option value="HIGH_RISK">High risk</option>
              <option value="UNASSIGNED">Unassigned records</option>
            </select>
          </div>

          {loading ? (
            <div className="investigation-empty">
              Loading transaction records...
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="investigation-empty">
              <FileSearch size={25} />
              <strong>No matching transactions</strong>
              <span>Try changing your search or filter.</span>
            </div>
          ) : (
            <div className="investigation-table-wrap">
              <table className="investigation-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Decision</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map((transaction) => {
                    const status = statusOf(transaction)
                    const selected = selectedId === transaction.id

                    return (
                      <tr
                        key={transaction.id}
                        className={selected ? 'selected-record' : ''}
                      >
                        <td>
                          <button
                            type="button"
                            className="transaction-select"
                            onClick={() => setSelectedId(transaction.id)}
                            aria-pressed={selected}
                          >
                            <span>#{transaction.id}</span>
                            <small>{transaction.type}</small>
                          </button>
                        </td>

                        <td>
                          {transaction.customer_username || (
                            <span className="unassigned-label">
                              Legacy / unassigned
                            </span>
                          )}
                        </td>

                        <td>
                          {money.format(Number(transaction.amount || 0))}
                        </td>

                        <td>
                          <span className={`dashboard-status status-${status.toLowerCase()}`}>
                            {status.replaceAll('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          <p className="investigation-table-note">
            Select a transaction reference to inspect its available record details.
          </p>
        </div>

        {/* Investigation detail panel */}
        <aside className="glass-panel investigation-detail-panel">
          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">CASE INSPECTION</p>
              <h2>Investigation record</h2>
            </div>

            <FileSearch size={20} className="detail-heading-icon" />
          </div>

          {!selectedTransaction ? (
            <div className="investigation-empty">
              <FileSearch size={28} />
              <strong>No record selected</strong>
              <span>Select a transaction from the register.</span>
            </div>
          ) : (
            <>
              <div className="case-identity">
                <span>TRANSACTION REFERENCE</span>
                <strong>#{selectedTransaction.id}</strong>
                <span className={`dashboard-status status-${selectedStatus.toLowerCase()}`}>
                  {selectedStatus.replaceAll('_', ' ')}
                </span>
              </div>

              <div className="case-amount">
                <span>RECORDED AMOUNT</span>
                <strong>
                  {money.format(Number(selectedTransaction.amount || 0))}
                </strong>
              </div>

              <div className="case-detail-list">
                <div>
                  <span>Transaction type</span>
                  <strong>{selectedTransaction.type || '—'}</strong>
                </div>

                <div>
                  <span>Location</span>
                  <strong>{selectedTransaction.location || '—'}</strong>
                </div>

                <div>
                  <span>Customer username</span>
                  <strong>
                    {selectedTransaction.customer_username || 'Unassigned'}
                  </strong>
                </div>

                <div>
                  <span>Customer ID</span>
                  <strong>
                    {selectedTransaction.customer_id ?? 'Not assigned'}
                  </strong>
                </div>

                <div>
                  <span>Recorded at</span>
                  <strong>
                    {formatDate(selectedTransaction.created_at)}
                  </strong>
                </div>
              </div>

              <div className="case-ownership">
                <UserRound size={17} />
                <div>
                  <strong>
                    {selectedTransaction.customer_username
                      ? 'Customer-linked record'
                      : 'Legacy / unassigned record'}
                  </strong>
                  <span>
                    {selectedTransaction.customer_username
                      ? 'Ownership is linked to a customer account.'
                      : 'No customer ownership was recorded for this transaction.'}
                  </span>
                </div>
              </div>

              <div className="case-history-note">
                <Database size={16} />
                <div>
                  <strong>Historical analysis availability</strong>
                  <p>
                    This transaction record stores its final decision and
                    transaction details. Historical risk scores, individual
                    risk-factor contributions and investigation notes are
                    not currently persisted in the transaction record.
                  </p>
                </div>
              </div>
            </>
          )}
        </aside>

      </section>
    </div>
  )
}

export default Transactions
