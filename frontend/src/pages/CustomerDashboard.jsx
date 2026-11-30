
import { useCallback, useEffect, useState } from 'react'
import {
  LogOut,
  RefreshCw,
  ShieldCheck,
  ScanSearch,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/auth.css'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

function CustomerDashboard() {
  const { user, apiFetch, logout } = useAuth()
  const navigate = useNavigate()

  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')

  const [amount, setAmount] = useState('')
  const [type, setType] = useState('TRANSFER')
  const [location, setLocation] = useState('')

  const [screening, setScreening] = useState(false)
  const [screeningError, setScreeningError] = useState('')
  const [screeningResult, setScreeningResult] = useState(null)

  const loadTransactions = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true)
    setHistoryError('')

    try {
      const response = await apiFetch('/api/customer/transactions')

      if (!response.ok) {
        throw new Error(`Could not load history (${response.status}).`)
      }

      const data = await response.json()
      setTransactions(Array.isArray(data) ? data : [data])
    } catch (err) {
      setHistoryError(err.message || 'Unable to load your transactions.')
    } finally {
      if (showLoading) setLoading(false)
    }
  }, [apiFetch])

  useEffect(() => {
    loadTransactions()
  }, [loadTransactions])

  const handleScreenTransaction = async (event) => {
    event.preventDefault()
    setScreeningError('')
    setScreeningResult(null)

    const numericAmount = Number(amount)

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setScreeningError('Enter a valid amount greater than zero.')
      return
    }

    if (!location.trim()) {
      setScreeningError('Enter the transaction location.')
      return
    }

    setScreening(true)

    try {
      const response = await apiFetch(
        '/api/customer/transactions/check',
        {
          method: 'POST',
          body: JSON.stringify({
            amount: numericAmount,
            type,
            location: location.trim(),
          }),
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.message || data.error ||
          `Screening failed (${response.status}).`
        )
      }

      setScreeningResult(data)
      setAmount('')
      await loadTransactions(false)
    } catch (err) {
      setScreeningError(err.message || 'Unable to screen this transaction.')
    } finally {
      setScreening(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const safeCount = transactions.filter(
    (item) => item.status === 'SAFE'
  ).length

  const attentionCount = transactions.filter(
    (item) => ['REVIEW', 'SUSPICIOUS', 'HIGH_RISK'].includes(item.status)
  ).length

  const resultDecision =
    screeningResult?.decision || screeningResult?.status || ''

  const resultClass = String(resultDecision).toLowerCase()

  const riskFactors = screeningResult?.riskFactors
  const factorEntries = Array.isArray(riskFactors)
    ? riskFactors.map((factor, index) => [
        factor.name || factor.code || `Indicator ${index + 1}`,
        factor.description || factor.message || factor.score || 'Triggered',
      ])
    : Object.entries(riskFactors || {})
    const riskScore = Math.min(
  100,
  Math.max(0, Number(screeningResult?.riskScore ?? 0))
)

const attentionTransactions = transactions.filter(
  (transaction) =>
    ['REVIEW', 'SUSPICIOUS', 'HIGH_RISK'].includes(transaction.status)
)

  const ResultIcon =
    resultDecision === 'SAFE'
      ? CheckCircle2
      : ['REVIEW', 'SUSPICIOUS'].includes(resultDecision)
        ? AlertTriangle
        : XCircle

  return (
    <main className="customer-page">
      <header className="customer-nav">
        <div className="customer-brand">
          <ShieldCheck size={22} />
          <div>
            <strong>FRAUDSHIELD</strong>
            <span>CUSTOMER ENVIRONMENT</span>
          </div>
        </div>

        <div className="customer-account">
          <span>{user?.username}</span>
          <button onClick={handleLogout} type="button">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>

      <section className="customer-content">
        <div className="customer-heading">
          <div>
            <span className="auth-eyebrow">
              PERSONAL FINANCIAL SECURITY
            </span>
            <h1>Your account overview.</h1>
            <p>
              Review your transaction screenings and assess new
              transaction details.
            </p>
          </div>

          <button
            className="customer-refresh"
            onClick={() => loadTransactions()}
            type="button"
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="customer-stats">
          <article>
            <span>Total screened</span>
            <strong>{transactions.length}</strong>
          </article>

          <article>
            <span>Safe transactions</span>
            <strong>{safeCount}</strong>
          </article>

          <article>
            <span>Needs attention</span>
            <strong>{attentionCount}</strong>
          </article>
        </div>

        {/* Customer transaction screening */}
        <section className="screening-panel">
          <div className="screening-heading">
            <div className="screening-icon">
              <ScanSearch size={22} />
            </div>

            <div>
              <span className="auth-eyebrow">
                TRANSACTION INTELLIGENCE
              </span>
              <h2>Screen a transaction.</h2>
              <p>
                Submit transaction details for a risk assessment.
              </p>
            </div>
          </div>

          <form
            className="screening-form"
            onSubmit={handleScreenTransaction}
          >
            <div className="screening-field">
              <label htmlFor="transaction-amount">
                Transaction amount (INR)
              </label>
              <input
                id="transaction-amount"
                type="number"
                min="0.01"
                step="0.01"
                max="9999999999.99"
                placeholder="e.g. 5000"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>

            <div className="screening-field">
              <label htmlFor="transaction-type">
                Transaction type
              </label>
              <select
                id="transaction-type"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="TRANSFER">Transfer</option>
                <option value="CASH_WITHDRAWAL">Cash withdrawal</option>
                <option value="PAYMENT">Payment</option>
              </select>
            </div>

            <div className="screening-field">
              <label htmlFor="transaction-location">
                Transaction location
              </label>
              <input
                id="transaction-location"
                type="text"
                maxLength="100"
                placeholder="e.g. Delhi"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                required
              />
            </div>

            {screeningError && (
              <div className="screening-error" role="alert">
                {screeningError}
              </div>
            )}

            <button
              type="submit"
              className="screening-submit"
              disabled={screening}
            >
              <ScanSearch size={17} />
              {screening ? 'Assessing transaction...' : 'Screen transaction'}
            </button>
          </form>

          <p className="screening-disclaimer">
            This tool assesses the details you submit. It does not initiate,
            transfer or block money in a bank account.
          </p>

          {screeningResult && (
            <div className={`screening-result result-${resultClass}`}>
              <div className="result-topline">
                <div className="result-title">
                  <ResultIcon size={23} />
                  <div>
                    <span className="auth-eyebrow">
                      SCREENING COMPLETE · #{screeningResult.id}
                    </span>
                    <h3>{resultDecision.replace('_', ' ')}</h3>
                  </div>
                </div>

                <span className={`customer-status status-${resultClass}`}>
                  {resultDecision.replace('_', ' ')}
                </span>
              </div>
              <div className="risk-meter-row">
  <div
    className={`risk-meter risk-meter-${resultClass}`}
    style={{ '--risk-score': `${riskScore}%` }}
    role="img"
    aria-label={`Risk score ${riskScore} out of 100`}
  >
    <div className="risk-meter-inner">
      <strong>{riskScore}</strong>
      <span>OUT OF 100</span>
    </div>
  </div>

  <div className="risk-meter-copy">
    <span className="auth-eyebrow">RULE-BASED RISK ASSESSMENT</span>
    <h4>{resultDecision.replace('_', ' ')}</h4>
    <p>
      This score represents the configured risk indicators
      triggered during this screening. It is not a probability
      of fraud.
    </p>
  </div>
</div>

              <div className="result-metrics">
                <div>
                  <span>Risk score</span>
                  <strong>{screeningResult.riskScore ?? '—'}</strong>
                </div>
                <div>
                  <span>Severity</span>
                  <strong>{screeningResult.severity || '—'}</strong>
                </div>
                <div>
                  <span>Amount</span>
                  <strong>
                    {money.format(Number(screeningResult.amount))}
                  </strong>
                </div>
              </div>

              <p className="result-message">
                {screeningResult.message ||
                  'The screening has been completed.'}
              </p>

              <div className="result-factors">
                <h4>Risk indicators</h4>

                {factorEntries.length === 0 ? (
                  <p>No configured risk indicators were triggered.</p>
                ) : (
                  <ul>
                    {factorEntries.map(([name, detail], index) => (
                      <li key={`${name}-${index}`}>
                        <span>{String(name).replaceAll('_', ' ')}</span>
                        <strong>
                          {typeof detail === 'object'
                            ? JSON.stringify(detail)
                            : String(detail)}
                        </strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>

{/* Customer alerts based on saved screening decisions */}
<section className="customer-alerts">
  <div className="customer-history-heading">
    <div>
      <span className="auth-eyebrow">ACCOUNT MONITORING</span>
      <h2>Attention required</h2>
    </div>

    <span className="customer-private-label">
      {attentionTransactions.length} REQUIRING ATTENTION
    </span>
  </div>

  {attentionTransactions.length === 0 ? (
    <p className="customer-message">
      No transactions currently require attention.
    </p>
  ) : (
    <div className="customer-alert-list">
      {attentionTransactions.slice(0, 5).map((transaction) => (
        <div
          className="customer-alert-item"
          key={transaction.id}
        >
          <div className="customer-alert-icon">
            <AlertTriangle size={19} />
          </div>

          <div className="customer-alert-detail">
            <strong>
              Transaction #{transaction.id} · {transaction.status.replace('_', ' ')}
            </strong>
            <span>
              {transaction.type} · {transaction.location}
            </span>
          </div>

          <strong className="customer-alert-amount">
            {money.format(Number(transaction.amount))}
          </strong>
        </div>
      ))}
    </div>
  )}
</section>


        {/* Customer transaction history */}
        <section className="customer-history">
          <div className="customer-history-heading">
            <div>
              <span className="auth-eyebrow">YOUR RECORDS</span>
              <h2>Transaction history</h2>
            </div>

            <span className="customer-private-label">
              <ShieldCheck size={14} /> PRIVATE ACCOUNT
            </span>
          </div>

          {loading && (
            <p className="customer-message">
              Loading your transactions...
            </p>
          )}

          {historyError && (
            <p className="customer-message customer-error">
              {historyError}
            </p>
          )}

          {!loading && !historyError && transactions.length === 0 && (
            <p className="customer-message">
              No transactions have been screened through your account yet.
            </p>
          )}

          {!loading && !historyError && transactions.length > 0 && (
            <div className="customer-table-wrap">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Amount</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Decision</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>#{transaction.id}</td>
                      <td>
                        {money.format(Number(transaction.amount))}
                      </td>
                      <td>{transaction.type}</td>
                      <td>{transaction.location}</td>
                      <td>
                        <span className={`customer-status status-${String(
                          transaction.status
                        ).toLowerCase()}`}>
                          {transaction.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {transaction.created_at
                          ? new Date(
                              transaction.created_at
                            ).toLocaleDateString('en-IN')
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}

export default CustomerDashboard
