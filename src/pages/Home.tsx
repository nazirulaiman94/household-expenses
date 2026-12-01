import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { calendarState, listEvents, type CalEvent } from '../lib/calendar'
import { QuickAdd } from '../components/QuickAdd'
import { Loaded } from '../components/States'
import { useApp, useLoad } from '../lib/context'
import { addMonths, formatMonth, monthKey, monthRange, today } from '../lib/dates'
import { money } from '../lib/money'
import { CatIcon } from '../components/CatIcon'
import { HeroScene, phaseNow } from '../components/HeroScene'
import { RollingMoney } from '../components/MonthPanel'
import { totalsFor } from '../lib/stats'

/** The homepage: pick a month, add an entry to it, then land on that month's overview. */
function greeting() {
  const h = new Date().getHours()
  return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 19 ? 'Good afternoon' : 'Good evening'
}
const firstName = (n: string) => n.trim().split(/\s+/)[0] || 'there'

/** Shortcuts to the groceries list and the next reminder, like a phone home screen. */
function HomeCards() {
  const load = useLoad((s) => s.groceryItems())
  const [next, setNext] = useState<CalEvent | null | 'off'>('off')
  useEffect(() => {
    let live = true
    // Only when the calendar is already allowed: the home page never asks.
    calendarState().then((s) =>
      s === 'granted'
        ? listEvents(30).then((ev) => live && setNext(ev[0] ?? null), () => live && setNext('off'))
        : undefined,
    )
    return () => {
      live = false
    }
  }, [])
  const todo = load.state === 'ready' ? load.data.filter((i) => !i.done) : []
  const when = (e: CalEvent) => {
    const d = new Date(e.allDay ? `${e.start}T00:00:00` : e.start)
    const day = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    return e.allDay ? day : `${day}, ${d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()}`
  }
  return (
    <div className="home-cards">
      <Link to="/groceries" className="home-card">
        <span className="home-card__label"><CatIcon name="Groceries" size="sm" />Groceries</span>
        <span className="home-card__figure">{load.state === 'ready' ? todo.length : '–'}<small> {todo.length === 1 ? 'item' : 'items'}</small></span>
        <span className="home-card__sub">{load.state !== 'ready' ? ' ' : todo.length ? todo.slice(0, 3).map((i) => i.name).join(', ') + (todo.length > 3 ? '…' : '') : 'Nothing to buy'}</span>
      </Link>
      <Link to="/reminders" className="home-card">
        <span className="home-card__label"><CatIcon glyph="bell" size="sm" />Coming up</span>
        {next && next !== 'off' ? (
          <>
            <span className="home-card__event">{next.title}</span>
            <span className="home-card__sub">{when(next)}</span>
          </>
        ) : (
          <>
            <span className="home-card__event">{next === null ? 'Nothing soon' : 'Your calendar'}</span>
            <span className="home-card__sub">{next === null ? 'Next 30 days are clear' : 'Open reminders'}</span>
          </>
        )}
      </Link>
    </div>
  )
}

export function Home() {
  const { household, me } = useApp()
  const [phase] = useState(phaseNow)
  const cur = household.currency
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const thisMonth = monthKey(today())
  const lastMonth = addMonths(thisMonth, -1)
  const nextMonth = addMonths(thisMonth, 1)
  const raw = params.get('m') ?? ''
  const month = /^\d{4}-\d{2}$/.test(raw) && raw <= nextMonth ? raw : thisMonth
  const pick = (m: string) => setParams(m === thisMonth ? {} : { m }, { replace: true })
  const overviewHref = month === thisMonth ? '/overview' : `/overview?m=${month}`

  const load = useLoad((s) => s.entries(monthRange(month).from, monthRange(month).to), [month])

  return (
    <div className="home">
      <section className="hero" data-time={phase} aria-labelledby="hero-h">
        <HeroScene phase={phase} />
        <p className="hero__date">{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
        <p className="hero__hello">{greeting()}, {firstName(me.name)}</p>
        <h1 id="hero-h" className="visually-hidden">Add an entry</h1>
        <Loaded load={load} what={formatMonth(month)} rows={1}>
          {(entries) => {
            const t = totalsFor(entries, month)
            return (
              <>
                <p className="hero__label">Left over in {formatMonth(month)}</p>
                <p className={`hero__figure num${t.saved < 0 ? ' is-negative' : ''}`}><RollingMoney value={t.saved} currency={cur} /></p>
                <dl className="hero__split">
                  <div>
                    <dt>Came in</dt>
                    <dd className="num">{money(t.income, cur)}</dd>
                  </div>
                  <div>
                    <dt>Went out</dt>
                    <dd className="num">{money(t.spent, cur)}</dd>
                  </div>
                </dl>
                {!entries.length && <p className="hero__note">Nothing recorded for this month yet.</p>}
              </>
            )
          }}
        </Loaded>
        <Link to={overviewHref} className="hero__link">See the overview</Link>
      </section>

      <HomeCards />

      <div className="home__month">
        <div className="tabs" role="group" aria-label="Month">
          <button type="button" className="tab" aria-pressed={month === lastMonth} onClick={() => pick(lastMonth)}>
            Last month
          </button>
          <button type="button" className="tab" aria-pressed={month === thisMonth} onClick={() => pick(thisMonth)}>
            This month
          </button>
          <button type="button" className="tab" aria-pressed={month === nextMonth} onClick={() => pick(nextMonth)}>
            Next month
          </button>
        </div>
        <div className="field home__month-select">
          <label htmlFor="home-month">Or choose a month</label>
          <select id="home-month" value={month} onChange={(e) => pick(e.target.value)}>
            {Array.from({ length: 25 }, (_, i) => addMonths(nextMonth, -i)).map((m) => (
              <option key={m} value={m}>{formatMonth(m)}</option>
            ))}
          </select>
        </div>
      </div>

      <QuickAdd
        key={month}
        month={month}
        title={`New entry for ${formatMonth(month)}`}
        onSaved={(message, date) => {
          const m = monthKey(date)
          navigate(m === thisMonth ? '/overview' : `/overview?m=${m}`, { state: { added: message } })
        }}
      />

    </div>
  )
}
