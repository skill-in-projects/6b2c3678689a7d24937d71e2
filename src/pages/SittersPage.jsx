import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import GingerCat from '../components/GingerCat.jsx'

export default function SittersPage() {
  const [city, setCity] = useState('')
  const [sitters, setSitters] = useState([])
  const [status, setStatus] = useState('loading')
  const query = city.trim()

  useEffect(() => {
    let ignore = false
    api(`/api/sitters?city=${encodeURIComponent(query)}`)
      .then((data) => {
        if (ignore) return
        setSitters(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [query])

  return (
    <section className="narrow">
      <GingerCat className="side-cat" />
      <h1>Sitters</h1>
      <p className="lead">Find a sitter in your city and read what owners say about them.</p>

      <div className="search">
        <input
          type="search"
          placeholder="Search by city"
          aria-label="Search by city"
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />
      </div>

      {status === 'loading' && <p className="empty">Loading sitters...</p>}
      {status === 'error' && <p className="error">Sitters could not be loaded. Please try again.</p>}
      {status === 'ready' && sitters.length === 0 && (
        <p className="empty">{query ? 'No sitters in this city yet.' : 'No sitters yet.'}</p>
      )}
      {status === 'ready' && sitters.length > 0 && (
        <div className="list">
          {sitters.map((sitter) => (
            <article className="card" key={sitter.id}>
              <div className="booking">
                <h2>{sitter.name}</h2>
                <span className="badge">{sitter.pricePerVisit} per visit</span>
              </div>
              <p className="muted">{sitter.city}</p>
              <p>{sitter.bio}</p>
              <p>
                <Link to={`/sitters/${sitter.id}`} className="button secondary">
                  View sitter
                </Link>
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
