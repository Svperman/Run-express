import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { MAIN_NAV } from '../data.js'
import Logo from './Logo.jsx'

export default function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Referme le menu mobile à chaque changement de page
  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header>
      <Link to="/" className="logo" aria-label="Run Express — accueil">
        <Logo />
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="main-nav"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? '✕' : '☰'}
      </button>
      <nav id="main-nav" className={open ? 'open' : ''} aria-label="Navigation principale">
        {MAIN_NAV.map((item) => (
          <NavLink key={item.to} to={item.to}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
