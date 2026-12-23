import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { formatDate, statusLabel } from '../bookingUtils.js'

const REFRESH_SECONDS = 3

export default function OperatorPage() {
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)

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
        <button type="button" className="button secondary" onClick={load}>
          Refresh now
        </button>
      </div>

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
                    <span className="badge">{statusLabel(booking.status)}</span>
                    {booking.resultNote && <div className="muted">{booking.resultNote}</div>}
                  </td>
                  <td>{formatDate(booking.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
