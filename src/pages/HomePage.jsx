import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import GingerCat from '../components/GingerCat.jsx'

export default function HomePage() {
  const [rating, setRating] = useState(null)

  useEffect(() => {
    api('/api/reviews')
      .then((reviews) => {
        setRating(
          reviews.length
            ? {
                average: (reviews.reduce((total, review) => total + review.rating, 0) / reviews.length).toFixed(1),
                count: reviews.length,
              }
            : { average: null, count: 0 },
        )
      })
      .catch(() => setRating({ error: true }))
  }, [])

  return (
    <section className="hero">
      <GingerCat className="hero-cat" />
      <p className="eyebrow">Away from home?</p>
      <h1>A sitter visits your cat while you are away</h1>
      <p className="lead">
        Pick a day and time, book a visit, and follow each booking until a sitter has it confirmed.
      </p>
      {rating && (
        <p className="muted">
          {rating.error
            ? 'Reviews are unavailable right now.'
            : rating.average
              ? `Owners rate the sitter ${rating.average} out of 5, from ${rating.count} ${rating.count === 1 ? 'review' : 'reviews'}.`
              : 'No reviews yet.'}{' '}
          <Link to="/reviews">Read or leave a review</Link>
        </p>
      )}
      <div className="actions">
        <Link to="/book" className="button">
          Book a visit
        </Link>
        <Link to="/bookings" className="button secondary">
          My bookings
        </Link>
      </div>

      <div className="cards">
        <article className="card">
          <h2>1. Book</h2>
          <p>Tell us your name, your cat’s name and when the visit should happen.</p>
        </article>
        <article className="card">
          <h2>2. Wait</h2>
          <p>Each booking is saved and shows as waiting until the sitter confirms it.</p>
        </article>
        <article className="card">
          <h2>3. Relax</h2>
          <p>Check My bookings any time to see where yours stands.</p>
        </article>
      </div>
    </section>
  )
}
