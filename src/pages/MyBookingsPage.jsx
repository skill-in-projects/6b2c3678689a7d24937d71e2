import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { OWNER_KEY, formatDate, isPending, statusLabel } from '../bookingUtils.js'

export default function MyBookingsPage() {
  const [name, setName] = useState('')
  const [bookings, setBookings] = useState([])
  const [searchedName, setSearchedName] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async (owner) => {
    setError('')
    try {
      const data = await api(`/api/bookings?owner=${encodeURIComponent(owner)}`)
      setBookings(data)
      setSearchedName(owner)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const pending = bookings.some((booking) => isPending(booking.status))

  // While a booking is still in the queue, check its status every few seconds.
  useEffect(() => {
    if (!pending) return
    const timer = setInterval(() => load(searchedName), 3000)
    return () => clearInterval(timer)
  }, [pending, searchedName, load])

  // Remember the name from the last booking, so the list opens on it.
  useEffect(() => {
    const saved = localStorage.getItem(OWNER_KEY)
    if (saved) {
      setName(saved)
      load(saved)
    }
  }, [load])

  function handleSubmit(event) {
    event.preventDefault()
    const owner = name.trim()
    if (!owner) return
    localStorage.setItem(OWNER_KEY, owner)
    load(owner)
  }

  return (
    <section>
      <h1>My bookings</h1>
      <p className="lead">See the status of each visit you have booked.</p>

      <form className="panel search" onSubmit={handleSubmit}>
        <input
          aria-label="Your name"
          placeholder="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className="button">
          Show my bookings
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {searchedName && bookings.length === 0 && (
        <p className="empty">
          No bookings for this name yet. <Link to="/book">Book a visit</Link>
        </p>
      )}

      <div className="list">
        {bookings.map((booking) => (
          <article key={booking.id} className="panel booking">
            <div>
              <h2>{booking.catName}</h2>
              <p>{formatDate(booking.visitAt)}</p>
              {booking.notes && <p className="muted">{booking.notes}</p>}
              {booking.resultNote && <p className="muted">{booking.resultNote}</p>}
            </div>
            <span className="badge">{statusLabel(booking.status)}</span>
          </article>
        ))}
      </div>
    </section>
  )
}
