import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatDate } from '../bookingUtils.js'

const REFRESH_SECONDS = 3

function formatMoney(cents) {
  return (cents / 100).toFixed(2)
}

const KIND_LABELS = {
  booking: 'Sitter calendar',
  payment: 'Payment',
}

const STATUS_LABELS = {
  open: 'Waiting for a decision',
  retried: 'Sent back to the queue',
  closed: 'Closed',
}

// The jobs that gave up. The operator decides for each one: try again, or close it.
export default function DeadLettersPanel() {
  const [jobs, setJobs] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    try {
      setJobs(await api('/api/deadletters'))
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

  // Sends the job back to its queue, or closes it. Then the list shows the new state.
  async function decide(job, action) {
    setMessage('')
    try {
      const data = await api(`/api/deadletters/${job.id}/${action}`, { method: 'POST' })
      setMessage(data.message)
      load()
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <section>
      <h2>Jobs that gave up</h2>
      <p className="lead">Jobs the app stopped trying. Each one waits for a decision here.</p>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {jobs && jobs.length === 0 && <p className="empty">Nothing has given up.</p>}

      {jobs && jobs.length > 0 && (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Job</th>
                <th>Booking</th>
                <th>Owner</th>
                <th>Tries</th>
                <th>Last answer</th>
                <th>Captured</th>
                <th>Decision</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td>{KIND_LABELS[job.kind] ?? job.kind}</td>
                  <td>#{job.sourceId}</td>
                  <td>{job.ownerName}</td>
                  <td>{job.attempts}</td>
                  <td>
                    <div className="muted">{job.lastAnswer}</div>
                    <div className="muted">{formatDate(job.createdAt)}</div>
                  </td>
                  <td>{formatMoney(job.capturedCents)}</td>
                  <td>
                    <span className="badge">{STATUS_LABELS[job.status] ?? job.status}</span>
                    {job.status === 'open' && (
                      <div className="actions">
                        <button type="button" className="button secondary" onClick={() => decide(job, 'retry')}>
                          Try again
                        </button>
                        <button type="button" className="button secondary" onClick={() => decide(job, 'close')}>
                          Close
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
