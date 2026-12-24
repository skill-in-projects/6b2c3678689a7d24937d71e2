import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatDate, statusLabel } from '../bookingUtils.js'
import DeadLettersPanel from '../components/DeadLettersPanel.jsx'
import PaymentsPanel from '../components/PaymentsPanel.jsx'

const REFRESH_SECONDS = 3

export default function OperatorPage() {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [testMessage, setTestMessage] = useState('')

  // Test switch: the stand-in calendar fails every call for one minute.
  async function breakCalendar() {
    setTestMessage('')
    try {
      await api('/api/bookings/outage', { method: 'POST' })
      setTestMessage('The stand-in calendar is down for 1 minute. Press Book on a visit to watch the retries.')
    } catch (err) {
      setTestMessage(err.message)
    }
  }

  const load = useCallback(async () => {
    try {
      const data = await api('/api/bookings')
      setBookings(data)
      setUpdatedAt(new Date())
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [])

  // Refresh the list every few seconds, so new bookings show up on their own.
  useEffect(() => {
    load()
    const timer = setInterval(load, REFRESH_SECONDS * 1000)
    return () => clearInterval(timer)
  }, [load])

  return (
    <section>
      <div className="row">
        <div>
          <h1>Operator view</h1>
          <p className="lead">Every booking, newest first. Refreshes every {REFRESH_SECONDS} seconds.</p>
        </div>
        <div className="actions">
          <button type="button" className="button secondary" onClick={load}>
            Refresh now
          </button>
          <button type="button" className="button secondary" onClick={breakCalendar}>
            Take the calendar down for 1 minute
          </button>
        </div>
      </div>

      {testMessage && <p className="success">{testMessage}</p>}
      {error && <p className="error">{error}</p>}
      {updatedAt && <p className="muted">Last updated {updatedAt.toLocaleTimeString()}</p>}

      {bookings.length === 0 ? (
        <p className="empty">No bookings yet.</p>
      ) : (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cat</th>
                <th>Owner</th>
                <th>Visit</th>
                <th>Status</th>
                <th>Tries</th>
                <th>Booked</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>{booking.catName}</td>
                  <td>{booking.ownerName}</td>
                  <td>{formatDate(booking.visitAt)}</td>
                  <td>
                    <span className="badge">{statusLabel(booking)}</span>
                    {booking.resultNote && <div className="muted">{booking.resultNote}</div>}
                  </td>
                  <td>{booking.attempts}</td>
                  <td>{formatDate(booking.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DeadLettersPanel />
      <PaymentsPanel />
    </section>
  )
}
