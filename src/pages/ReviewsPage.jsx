import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import { OWNER_KEY, formatDate } from '../bookingUtils.js'
import GingerCat from '../components/GingerCat.jsx'

const emptyForm = { ownerName: '', rating: '5', comment: '' }

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ownerName: localStorage.getItem(OWNER_KEY) ?? '',
  }))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      setReviews(await api('/api/reviews'))
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    setSaving(true)
    try {
      await api('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({ ...form, rating: Number(form.rating) }),
      })
      localStorage.setItem(OWNER_KEY, form.ownerName.trim())
      setMessage('Thank you! Your review is saved.')
      setForm({ ...emptyForm, ownerName: form.ownerName })
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const average = reviews.length
    ? (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <section className="narrow">
      <GingerCat className="side-cat" />
      <h1>Reviews</h1>
      <p className="lead">
        {average
          ? `Average rating ${average} out of 5, from ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}.`
          : 'Leave a rating and a comment for the sitter after a visit.'}
      </p>

      <form className="panel form" onSubmit={handleSubmit}>
        <label>
          Your name
          <input name="ownerName" value={form.ownerName} onChange={updateField} required />
        </label>
        <label>
          Rating
          <select name="rating" value={form.rating} onChange={updateField}>
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Fine</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Very poor</option>
          </select>
        </label>
        <label>
          Comment
          <textarea name="comment" rows="3" value={form.comment} onChange={updateField} placeholder="How did the visit go?" />
        </label>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <div className="actions">
          <button type="submit" className="button" disabled={saving}>
            {saving ? 'Saving...' : 'Send review'}
          </button>
        </div>
      </form>

      <h2>All reviews</h2>
      {reviews.length === 0 ? (
        <p className="empty">No reviews yet.</p>
      ) : (
        <div className="list">
          {reviews.map((review) => (
            <article className="card" key={review.id}>
              <div className="booking">
                <h2>{review.ownerName}</h2>
                <span className="badge">{review.rating} / 5</span>
              </div>
              {review.comment && <p>{review.comment}</p>}
              <p className="muted">{formatDate(review.createdAt)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
