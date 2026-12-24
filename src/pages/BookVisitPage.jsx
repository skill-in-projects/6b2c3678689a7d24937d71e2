import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DayPicker } from 'react-day-picker'
import { api } from '../api.js'
import { OWNER_KEY } from '../bookingUtils.js'
import GingerCat from '../components/GingerCat.jsx'

const emptyForm = { ownerName: '', catName: '', visitTime: '', notes: '' }

// Writes a date as YYYY-MM-DD using the local calendar day (not UTC).
function toDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export default function BookVisitPage() {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ownerName: localStorage.getItem(OWNER_KEY) ?? '',
  }))
  const [visitDate, setVisitDate] = useState(undefined)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!visitDate || !form.visitTime) {
      setError('Please pick a date and time for the visit.')
      return
    }

    setSaving(true)
    try {
      await api('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ownerName: form.ownerName,
          catName: form.catName,
          visitAt: `${toDateKey(visitDate)}T${form.visitTime}`,
          notes: form.notes,
        }),
      })
      localStorage.setItem(OWNER_KEY, form.ownerName.trim())
      setMessage('Received! Your booking is in the queue and will be checked shortly.')
      setForm({ ...emptyForm, ownerName: form.ownerName })
      setVisitDate(undefined)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="narrow">
      <GingerCat className="side-cat" />
      <h1>Book a visit</h1>
      <p className="lead">Choose when the sitter should come to see your cat.</p>

      <form className="panel form" onSubmit={handleSubmit}>
        <label>
          Your name
          <input name="ownerName" value={form.ownerName} onChange={updateField} required />
        </label>
        <label>
          Your cat’s name
          <input name="catName" value={form.catName} onChange={updateField} required />
        </label>
        <div className="visit-picker">
          <span className="visit-picker-label">Visit date</span>
          <DayPicker
            mode="single"
            selected={visitDate}
            onSelect={setVisitDate}
            disabled={{ before: startOfToday }}
            className="day-picker"
          />
        </div>
        <label>
          Visit time
          <input type="time" name="visitTime" value={form.visitTime} onChange={updateField} required />
        </label>
        <label>
          Notes for the sitter
          <textarea name="notes" rows="3" value={form.notes} onChange={updateField} placeholder="Food, medicine, where the cat likes to sleep..." />
        </label>

        {error && <p className="error">{error}</p>}
        {message && (
          <p className="success">
            {message} <Link to="/bookings">See My bookings</Link>
          </p>
        )}

        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Booking...' : 'Book'}
        </button>
      </form>
    </section>
  )
}
