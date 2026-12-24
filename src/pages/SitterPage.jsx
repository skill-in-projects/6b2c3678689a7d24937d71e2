import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { OWNER_KEY, formatDate } from '../bookingUtils.js'
import GingerCat from '../components/GingerCat.jsx'

const emptyForm = { ownerName: '', rating: '5', comment: '' }

export default function SitterPage() {
  const { id } = useParams()
  const [sitter, setSitter] = useState(null)
  const [reviews, setReviews] = useState([])
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ownerName: localStorage.getItem(OWNER_KEY) ?? '',
  }))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const [sitterData, reviewData] = await Promise.all([
        api(`/api/sitters/${id}`),
        api(`/api/sitters/${id}/reviews`),
      ])
      setSitter(sitterData)
      setReviews(reviewData)
      setStatus('ready')
    } catch (err) {
      setLoadError(err.message)
      setStatus('error')
    }
  }, [id])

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
      await api(`/api/sitters/${id}/reviews`, {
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

  if (status === 'loading') {
    return (
      <section className="narrow">
        <p className="empty">Loading sitter...</p>
      </section>
    )
  }

  if (status === 'error') {
    return (
      <section className="narrow">
        <p className="error">{loadError || 'This sitter could not be loaded. Please try again.'}</p>
        <p>
          <Link to="/sitters">Back to all sitters</Link>
        </p>
      </section>
    )
  }

  const average = reviews.length
    ? (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <section className="narrow">
      <GingerCat className="side-cat" />
      <p>
        <Link to="/sitters">Back to all sitters</Link>
      </p>
      <h1>{sitter.name}</h1>
      <p className="lead">
        {sitter.city} · {sitter.pricePerVisit} per visit
      </p>
      <article className="card">
        <p>{sitter.bio}</p>
      </article>

      <h2>Reviews</h2>
      <p className="lead">
        {average
          ? `Average rating ${average} out of 5, from ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}.`
          : 'No reviews for this sitter yet.'}
      </p>

      <h2>Leave a review for {sitter.name}</h2>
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

      {reviews.length > 0 && (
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
