import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { OWNER_KEY } from '../bookingUtils.js'
import GingerCat from '../components/GingerCat.jsx'

const emptyForm = { ownerName: '', catName: '', visitAt: '', notes: '' }

export default function BookVisitPage() {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ownerName: localStorage.getItem(OWNER_KEY) ?? '',
  }))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!form.visitAt) {
      setError('Please pick a date and time for the visit.')
      return
    }

    setSaving(true)
    try {
      await api('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      localStorage.setItem(OWNER_KEY, form.ownerName.trim())
      setMessage('Received! Your booking is in the queue and will be checked shortly.')
      setForm({ ...emptyForm, ownerName: form.ownerName })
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
        <label>
          Visit date and time
          <input type="datetime-local" name="visitAt" value={form.visitAt} onChange={updateField} required />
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
