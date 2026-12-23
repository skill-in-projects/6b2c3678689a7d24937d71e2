import { Link } from 'react-router-dom'
import GingerCat from '../components/GingerCat.jsx'

export default function HomePage() {
  return (
    <section className="hero">
      <GingerCat className="hero-cat" />
      <p className="eyebrow">Away from home?</p>
      <h1>A sitter visits your cat while you are away</h1>
      <p className="lead">
        Pick a day and time, book a visit, and follow each booking until a sitter has it confirmed.
      </p>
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
