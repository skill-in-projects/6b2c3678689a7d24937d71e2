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
  const [sortBy, setSortBy] = useState('newest')
  const [starFilter, setStarFilter] = useState('all')
  const [confirmingId, setConfirmingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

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

  async function handleDelete(id) {
    setDeleteError('')
    setDeletingId(id)
    try {
      await api(`/api/reviews/${id}`, { method: 'DELETE' })
      setConfirmingId(null)
      await load()
    } catch (err) {
      setDeleteError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  const average = reviews.length
    ? (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length).toFixed(1)
    : null

  const shownReviews = reviews
    .filter((review) => starFilter === 'all' || review.rating === Number(starFilter))
    .sort((a, b) => (sortBy === 'rating' ? b.rating - a.rating || b.id - a.id : b.id - a.id))

  return (
    <section className="narrow">
      <GingerCat className="side-cat" />
      <h1>What cat owners say</h1>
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
      {reviews.length > 0 && (
        <div className="review-controls">
          <label>
            Sort by
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="rating">Highest rating first</option>
            </select>
          </label>
          <label>
            Show
            <select value={starFilter} onChange={(event) => setStarFilter(event.target.value)}>
              <option value="all">All ratings</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>
          </label>
        </div>
      )}
      {deleteError && <p className="error">{deleteError}</p>}
      {reviews.length === 0 ? (
        <p className="empty">No reviews yet.</p>
      ) : shownReviews.length === 0 ? (
        <p className="empty">No reviews with this rating.</p>
      ) : (
        <div className="list">
          {shownReviews.map((review) => (
            <article className="card" key={review.id}>
              <div className="booking">
                <h2>{review.ownerName}</h2>
                <span className="badge">{review.rating} / 5</span>
              </div>
              {review.comment && <p>{review.comment}</p>}
              <p className="muted">{formatDate(review.createdAt)}</p>

              {confirmingId === review.id ? (
                <div className="review-controls">
                  <p>Delete this review?</p>
                  <button
                    type="button"
                    className="button"
                    onClick={() => handleDelete(review.id)}
                    disabled={deletingId === review.id}
                  >
                    {deletingId === review.id ? 'Deleting...' : 'Yes, delete'}
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setConfirmingId(null)}
                    disabled={deletingId === review.id}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="review-controls">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => {
                      setDeleteError('')
                      setConfirmingId(review.id)
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
