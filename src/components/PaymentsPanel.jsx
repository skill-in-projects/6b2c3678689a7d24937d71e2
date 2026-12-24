import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatDate } from '../bookingUtils.js'

const REFRESH_SECONDS = 3

function formatMoney(cents) {
  return (cents / 100).toFixed(2)
}

// Shows what the worker is doing with each payment, and the stand-in provider's ledger next to it.
export default function PaymentsPanel() {
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')
  const [testMessage, setTestMessage] = useState('')

  const load = useCallback(async () => {
    try {
      setOverview(await api('/api/payments'))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    load()
    const timer = setInterval(load, REFRESH_SECONDS * 1000)
    return () => clearInterval(timer)
  }, [load])

  // Test switch: the next charge takes the money, then its reply is lost and the worker stops.
  async function loseNextReply() {
    setTestMessage('')
    try {
      await api('/api/payments/stop-after-next-capture', { method: 'POST' })
      setTestMessage('The next charge will lose its reply after the money is taken. Press Book on a visit to watch.')
    } catch (err) {
      setTestMessage(err.message)
    }
  }

  // Test switch: the next charge is refused, so the job goes to the list for a person.
  async function declineNextCharge() {
    setTestMessage('')
    try {
      await api('/api/payments/decline-next-charge', { method: 'POST' })
      setTestMessage('The next charge will be refused. Press Book on a visit to watch.')
    } catch (err) {
      setTestMessage(err.message)
    }
  }

  function jobStatus(job) {
    if (job.status === 'waiting') return 'Waiting to be charged'
    if (job.status === 'done') return 'Charged'
    if (job.leaseUntil && new Date(job.leaseUntil) < new Date()) return 'Lease ended, back in line'
    return 'Charging (lease running)'
  }

  return (
    <section className="payments">
      <div className="row">
        <div>
          <h2>Payments</h2>
          {overview && (
            <p className="lead">
              Captured {formatMoney(overview.capturedCents)} of {formatMoney(overview.owedCents)} owed.
            </p>
          )}
        </div>
        <div className="actions">
          <button type="button" className="button secondary" onClick={loseNextReply}>
            Test: lose the reply after the next charge
          </button>
          <button type="button" className="button secondary" onClick={declineNextCharge}>
            Test: decline the next charge
          </button>
        </div>
      </div>

      {testMessage && <p className="success">{testMessage}</p>}
      {error && <p className="error">{error}</p>}

      {overview && overview.jobs.length === 0 && <p className="empty">No payments yet.</p>}

      {overview && overview.jobs.length > 0 && (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Booking</th>
                <th>Owner</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Tries</th>
                <th>Queued</th>
              </tr>
            </thead>
            <tbody>
              {overview.jobs.map((job) => (
                <tr key={job.id}>
                  <td>#{job.bookingId}</td>
                  <td>{job.ownerName}</td>
                  <td>{formatMoney(job.amountCents)}</td>
                  <td>
                    <span className="badge">{jobStatus(job)}</span>
                    {job.resultNote && <div className="muted">{job.resultNote}</div>}
                  </td>
                  <td>{job.attempts}</td>
                  <td>{formatDate(job.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {overview && overview.ledger.length > 0 && (
        <>
          <h2>Provider ledger</h2>
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Charge</th>
                  <th>Owner</th>
                  <th>Amount</th>
                  <th>Taken</th>
                </tr>
              </thead>
              <tbody>
                {overview.ledger.map((entry) => (
                  <tr key={entry.chargeKey}>
                    <td>{entry.chargeKey}</td>
                    <td>{entry.ownerName}</td>
                    <td>{formatMoney(entry.amountCents)}</td>
                    <td>{formatDate(entry.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
