import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage.jsx'
import BookVisitPage from './pages/BookVisitPage.jsx'
import MyBookingsPage from './pages/MyBookingsPage.jsx'
import OperatorPage from './pages/OperatorPage.jsx'
import ReviewsPage from './pages/ReviewsPage.jsx'
import SittersPage from './pages/SittersPage.jsx'
import SitterPage from './pages/SitterPage.jsx'
import RestingPage from './pages/RestingPage.jsx'
import './App.css'

export default function App() {
  const [resting, setResting] = useState(false)

  // api.js sends this event when the backend says the app is resting.
  useEffect(() => {
    const showResting = () => setResting(true)
    window.addEventListener('app-resting', showResting)
    return () => window.removeEventListener('app-resting', showResting)
  }, [])

  if (resting) return <RestingPage />

  return (
    <HashRouter>
      <header className="topbar">
        <NavLink to="/" className="brand">
          🐾 Cat Sitter Booking
        </NavLink>
        <nav className="nav">
          <NavLink to="/book">Book a visit</NavLink>
          <NavLink to="/bookings">My bookings</NavLink>
          <NavLink to="/sitters">Sitters</NavLink>
          <NavLink to="/reviews">Reviews</NavLink>
          <NavLink to="/operator">Operator view</NavLink>
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/book" element={<BookVisitPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />
          <Route path="/operator" element={<OperatorPage />} />
          <Route path="/sitters" element={<SittersPage />} />
          <Route path="/sitters/:id" element={<SitterPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
        </Routes>
      </main>
    </HashRouter>
  )
}
