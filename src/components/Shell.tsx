import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { QuickAdd } from './QuickAdd'
import { RegularAutoPost } from './RegularAutoPost'
import { monthKey, today } from '../lib/dates'
import { useApp } from '../lib/context'

const LINKS = [
  { to: '/overview', label: 'Overview' },
  { to: '/entries', label: 'Entries' },
  { to: '/groceries', label: 'Groceries' },
  { to: '/reminders', label: 'Reminders' },
  { to: '/budgets', label: 'Categories' },
  { to: '/regular', label: 'Regular items' },
  { to: '/loans', label: 'Loans' },
  { to: '/savings', label: 'Savings' },
  { to: '/settings', label: 'Settings' },
]
const MORE = ['/reminders', '/savings', '/budgets', '/regular', '/loans', '/settings']

const ico = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
const Icons = {
  overview: <svg {...ico}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>,
  entries: <svg {...ico}><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></svg>,
  groceries: <svg {...ico}><path d="M3 4h2.2l2.1 10.4a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.1" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></svg>,
  savings: <svg {...ico}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>,
  more: <svg {...ico}><path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth={3} /></svg>,
  plus: <svg {...ico} strokeWidth={2.2}><path d="M12 5v14M5 12h14" /></svg>,
}

export function Shell({ children }: { children: ReactNode }) {
  const { store, household, me } = useApp()
  const [more, setMore] = useState(false)
  const [adding, setAdding] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    setMore(false)
    setAdding(false)
  }, [pathname])
  useEffect(() => {
    if (!adding) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAdding(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [adding])
  return (
    <>
      <RegularAutoPost />
      <a className="skip" href="#main">Skip to content</a>
      {store.mode === 'demo' && (
        <p className="demo-note">
          Draft version: entries are saved only in this browser until Supabase is connected.
        </p>
      )}
      <header className="topbar">
        <div className="container topbar__inner">
          <NavLink to="/" className="wordmark" aria-label={`${household.name}, home`}>
            {household.name}
          </NavLink>
          <nav className="topnav" aria-label="Main">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className="topnav__link">
                {l.label}
              </NavLink>
            ))}
          </nav>
          <p className="topbar__who">Signed in as {me.name}</p>
        </div>
      </header>
      <main id="main" className="container main">
        {children}
      </main>

      {more && <button type="button" className="tabbar__scrim" aria-label="Close menu" onClick={() => setMore(false)} />}
      {adding && (
        <div className="add-sheet" role="dialog" aria-modal="true" aria-label="Add an entry">
          <button type="button" className="add-sheet__scrim" aria-label="Close" onClick={() => setAdding(false)} />
          <div className="add-sheet__panel">
            <span className="add-sheet__grip" aria-hidden="true" />
            <QuickAdd
              title="Add an entry"
              onClose={() => setAdding(false)}
              onSaved={(message, date) => {
                setAdding(false)
                const m = monthKey(date)
                navigate(m === monthKey(today()) ? '/overview' : `/overview?m=${m}`, { state: { added: message } })
              }}
            />
          </div>
        </div>
      )}
      <nav className="tabbar" aria-label="Main">
        {more && (
          <div className="tabbar__sheet" id="more-menu">
            {LINKS.filter((l) => MORE.includes(l.to)).map((l) => (
              <NavLink key={l.to} to={l.to} className="tabbar__sheet-link">
                {l.label}
              </NavLink>
            ))}
            <p className="muted small tabbar__who">Signed in as {me.name}</p>
          </div>
        )}
        <NavLink to="/overview" className="tabbar__item">{Icons.overview}<span>Overview</span></NavLink>
        <NavLink to="/entries" className="tabbar__item">{Icons.entries}<span>Entries</span></NavLink>
        <button type="button" className="tabbar__add" aria-label="Add an entry" aria-expanded={adding} onClick={() => { setMore(false); setAdding(true) }}>{Icons.plus}</button>
        <NavLink to="/groceries" className="tabbar__item">{Icons.groceries}<span>Groceries</span></NavLink>
        <button
          type="button"
          className={`tabbar__item${more || MORE.includes(pathname) ? ' active' : ''}`}
          aria-expanded={more}
          aria-controls="more-menu"
          onClick={() => setMore((m) => !m)}
        >
          {Icons.more}<span>More</span>
        </button>
      </nav>
    </>
  )
}
