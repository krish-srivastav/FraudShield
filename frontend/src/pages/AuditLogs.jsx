
import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  Search,
  RefreshCw,
  ShieldCheck,
  FileClock,
  Database,
  Clock3,
  Layers3,
  Fingerprint,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? 'Not available'
    : dateFormatter.format(date)
}

function AuditLogs() {
  const { apiFetch } = useAuth()

  const [logs, setLogs] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [transactionEvents, setTransactionEvents] = useState([])
  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [relatedError, setRelatedError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  // Load all persisted audit events.
  const loadAuditLogs = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await apiFetch('/api/audit')

      if (!response.ok) {
        throw new Error(
          `Unable to load audit records (${response.status}).`
        )
      }

      const data = await response.json()
      const records = Array.isArray(data) ? data : []

      setLogs(records)

      setSelectedId((currentId) => {
        if (records.some(
          (item) => String(item.id) === String(currentId)
        )) {
          return currentId
        }

        return records[0]?.id ?? null
      })

      setLastUpdated(new Date())
    } catch (err) {
      setError(
        err.message || 'Unable to connect to the audit service.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [apiFetch])

  // Initial load and automatic refresh.
  useEffect(() => {
    loadAuditLogs()

    const interval = window.setInterval(() => {
      loadAuditLogs(true)
    }, 30000)

    return () => window.clearInterval(interval)
  }, [loadAuditLogs])

  const selectedEvent = logs.find(
    (event) => String(event.id) === String(selectedId)
  )

  // Retrieve all events associated with the selected transaction.
  useEffect(() => {
    if (!selectedEvent?.transaction_id) {
      setTransactionEvents([])
      setRelatedError('')
      return
    }

    let active = true

    const loadRelatedEvents = async () => {
      setRelatedError('')
      setTransactionEvents([])

      try {
        const response = await apiFetch(
          `/api/audit/transaction/${selectedEvent.transaction_id}`
        )

        if (!response.ok) {
          throw new Error(
            `Unable to retrieve related events (${response.status}).`
          )
        }

        const data = await response.json()

        if (active) {
          setTransactionEvents(
            Array.isArray(data) ? data : []
          )
        }
      } catch (err) {
        if (active) {
          setRelatedError(
            err.message || 'Unable to load related events.'
          )
        }
      }
    }

    loadRelatedEvents()

    return () => {
      active = false
    }
  }, [selectedEvent?.transaction_id, apiFetch])

  // Event category options.
  const eventTypes = useMemo(() => {
    return [
      ...new Set(
        logs.map((event) => event.event_type).filter(Boolean)
      ),
    ]
  }, [logs])

  // Search and event filtering.
  const filteredLogs = useMemo(() => {
    const term = search.trim().toLowerCase()

    return logs.filter((event) => {
      const matchesType =
        eventFilter === 'ALL' ||
        event.event_type === eventFilter

      const matchesSearch =
        !term ||
        [
          event.id,
          event.transaction_id,
          event.event_type,
          event.details,
          event.thread_name,
        ].some((value) =>
          String(value ?? '').toLowerCase().includes(term)
        )

      return matchesType && matchesSearch
    })
  }, [logs, search, eventFilter])

  const analyzedCount = logs.filter(
    (event) => event.event_type === 'TRANSACTION_ANALYZED'
  ).length

  const uniqueTransactions = new Set(
    logs.map((event) => event.transaction_id)
  ).size

  return (
    <div className="audit-page">

      {/* PAGE HEADING */}
      <motion.section
        className="page-heading audit-heading"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div>
          <p className="eyebrow">
            SECURITY OPERATIONS / EVENT HISTORY
          </p>

          <h1>
            Security <span className="gradient-text">Audit Centre</span>
          </h1>

          <p className="page-description">
            Inspect persisted screening events, transaction
            references and execution metadata.
          </p>

          <div className="audit-sync">
            <Clock3 size={13} />

            {lastUpdated
              ? `Last synced ${formatDate(lastUpdated)}`
              : 'Connecting to audit service...'}
          </div>
        </div>

        <button
          type="button"
          className="audit-refresh"
          onClick={() => loadAuditLogs()}
          disabled={loading || refreshing}
        >
          <RefreshCw size={15} />
          {refreshing ? 'Refreshing...' : 'Refresh events'}
        </button>
      </motion.section>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="dashboard-error" role="alert">
          <Activity size={18} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => loadAuditLogs()}
          >
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <section className="audit-summary">

        <div className="audit-summary-card">
          <Database size={19} />
          <span>Persisted events</span>
          <strong>{loading ? '—' : logs.length}</strong>
        </div>

        <div className="audit-summary-card">
          <ShieldCheck size={19} />
          <span>Screening events</span>
          <strong>{loading ? '—' : analyzedCount}</strong>
        </div>

        <div className="audit-summary-card">
          <Layers3 size={19} />
          <span>Transactions referenced</span>
          <strong>{loading ? '—' : uniqueTransactions}</strong>
        </div>

        <div className="audit-summary-card">
          <Fingerprint size={19} />
          <span>Event categories</span>
          <strong>{loading ? '—' : eventTypes.length}</strong>
        </div>

      </section>

      {/* MAIN WORKSPACE */}
      <section className="audit-workspace">

        {/* LEFT: EVENT REGISTER */}
        <div className="glass-panel audit-register">

          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">
                PERSISTENT EVENT REGISTER
              </p>
              <h2>Recorded events</h2>
            </div>

            <span className="distribution-count">
              {filteredLogs.length} RESULTS
            </span>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="audit-controls">

            <div className="audit-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search transaction, event, thread..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search audit events"
              />
            </div>

            <select
              value={eventFilter}
              onChange={(event) => setEventFilter(event.target.value)}
              className="audit-filter"
              aria-label="Filter event type"
            >
              <option value="ALL">All event types</option>

              {eventTypes.map((type) => (
                <option value={type} key={type}>
                  {type.replaceAll('_', ' ')}
                </option>
              ))}
            </select>

          </div>

          {/* EVENT LIST */}
          {loading ? (
            <div className="audit-empty">
              Loading persisted audit events...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="audit-empty">
              <FileClock size={27} />
              <strong>No matching audit events</strong>
              <span>
                Try changing your search or event filter.
              </span>
            </div>
          ) : (
            <div className="audit-event-list">

              {filteredLogs.map((event, index) => (
                <motion.button
                  type="button"
                  key={event.id}
                  className={`audit-event-item ${
                    String(selectedId) === String(event.id)
                      ? 'selected-audit-event'
                      : ''
                  }`}
                  onClick={() => setSelectedId(event.id)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: Math.min(index * 0.04, 0.2),
                  }}
                  aria-pressed={
                    String(selectedId) === String(event.id)
                  }
                >
                  <div className="audit-event-marker">
                    <ShieldCheck size={18} />
                  </div>

                  <div className="audit-event-content">

                    <div className="audit-event-topline">
                      <strong>
                        {event.event_type?.replaceAll('_', ' ')}
                      </strong>

                      <span>EVENT #{event.id}</span>
                    </div>

                    <p>
                      {event.details ||
                        'No additional event details.'}
                    </p>

                    <div className="audit-event-meta">
                      <span>
                        TRANSACTION #{event.transaction_id}
                      </span>

                      <span>
                        {formatDate(event.created_at)}
                      </span>
                    </div>

                  </div>
                </motion.button>
              ))}

            </div>
          )}

          <p className="audit-register-note">
            Showing persisted events retrieved from the
            FraudShield audit database.
          </p>

        </div>

        {/* RIGHT: EVENT INSPECTION */}
        <aside className="glass-panel audit-detail">

          <div className="panel-header">
            <div>
              <p className="panel-eyebrow">EVENT INSPECTION</p>
              <h2>Event details</h2>
            </div>

            <FileClock
              size={20}
              className="audit-detail-icon"
            />
          </div>

          {!selectedEvent ? (
            <div className="audit-empty">
              <FileClock size={27} />
              <strong>No event selected</strong>
              <span>Select a persisted event to inspect it.</span>
            </div>
          ) : (
            <>

              <div className="audit-case-identity">
                <span>AUDIT EVENT REFERENCE</span>

                <strong>#{selectedEvent.id}</strong>

                <span className="audit-event-type">
                  {selectedEvent.event_type?.replaceAll('_', ' ')}
                </span>
              </div>

              <div className="audit-detail-list">

                <div>
                  <span>Transaction reference</span>
                  <strong>
                    #{selectedEvent.transaction_id}
                  </strong>
                </div>

                <div>
                  <span>Event type</span>
                  <strong>{selectedEvent.event_type}</strong>
                </div>

                <div>
                  <span>Recorded at</span>
                  <strong>
                    {formatDate(selectedEvent.created_at)}
                  </strong>
                </div>

                <div>
                  <span>Executor thread</span>
                  <strong>
                    {selectedEvent.thread_name || 'Not available'}
                  </strong>
                </div>

              </div>

              {/* EVENT DESCRIPTION */}
              <div className="audit-description">
                <span>RECORDED EVENT DETAILS</span>

                <p>
                  {selectedEvent.details ||
                    'No additional details recorded.'}
                </p>
              </div>

              {/* RELATED TRANSACTION EVENTS */}
              <div className="audit-related">

                <div className="audit-related-heading">
                  <div>
                    <span className="panel-eyebrow">
                      TRANSACTION EVENT HISTORY
                    </span>

                    <h3>Related audit events</h3>
                  </div>

                  <span className="audit-related-count">
                    {transactionEvents.length}
                  </span>
                </div>

                {relatedError ? (
                  <p className="audit-empty">{relatedError}</p>
                ) : transactionEvents.length === 0 ? (
                  <p className="audit-empty">
                    No related events are currently available.
                  </p>
                ) : (
                  <div className="audit-related-list">

                    {transactionEvents.map((event) => (
                      <div
                        className="audit-related-item"
                        key={event.id}
                      >
                        <span className="related-event-dot" />

                        <div>
                          <strong>
                            {event.event_type?.replaceAll('_', ' ')}
                          </strong>

                          <p>{event.details}</p>

                          <small>
                            {formatDate(event.created_at)}
                          </small>
                        </div>
                      </div>
                    ))}

                  </div>
                )}

              </div>

            </>
          )}

        </aside>

      </section>

      {/* FOOTER NOTE */}
      <div className="audit-footer-note">
        <Database size={14} />

        <span>
          Audit records shown here are persisted screening events.
          The current backend does not yet record administrator
          investigation notes or case-resolution events.
        </span>
      </div>

    </div>
  )
}

export default AuditLogs
