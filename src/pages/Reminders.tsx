import { useCallback, useEffect, useId, useState, type FormEvent } from 'react'
import { addEvent, calendarError, calendarState, deleteEvent, listEvents, type CalEvent } from '../lib/calendar'
import { CatIcon } from '../components/CatIcon'
import { today } from '../lib/dates'

type View =
  | { s: 'loading' }
  | { s: 'unavailable' }
  | { s: 'error'; code: string; text: string }
  | { s: 'ready'; events: CalEvent[] }

const dayLabel = (iso: string) => {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  const t = new Date()
  const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() !== t.getFullYear() ? 'numeric' : undefined })
}
const timeLabel = (e: CalEvent) => (e.allDay ? 'All day' : new Date(e.start).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase())

function AddReminder({ onAdded }: { onAdded: () => void }) {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = ev.currentTarget
    const d = new FormData(form)
    const title = String(d.get('title')).trim()
    const date = String(d.get('date'))
    const time = String(d.get('time') ?? '')
    if (!title) return setStatus({ tone: 'error', text: 'Say what to be reminded about.' })
    if (!date) return setStatus({ tone: 'error', text: 'Pick a date.' })
    setBusy(true)
    setStatus(null)
    try {
      await addEvent(title, date, time)
      form.reset()
      setStatus({ tone: 'ok', text: `Added “${title}” to your Google Calendar.` })
      onAdded()
    } catch (e) {
      // A write that timed out may still have gone through, so say so instead of retrying.
      const { code, text } = calendarError(e)
      setStatus({ tone: 'error', text: code === 'server_unavailable' || code === 'upstream_error' ? 'Google Calendar did not confirm. Check the list below before adding it again.' : text })
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="sheet remind-add" onSubmit={submit} noValidate aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="ihead"><CatIcon glyph="bell" />New reminder</h2>
      <div className="remind-add__fields">
        <div className="field remind-add__title">
          <label htmlFor={`${id}-t`}>What</label>
          <input id={`${id}-t`} name="title" autoComplete="off" placeholder="Pay the water bill" />
        </div>
        <div className="field">
          <label htmlFor={`${id}-d`}>Date</label>
          <input id={`${id}-d`} name="date" type="date" defaultValue={today()} min={today()} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-time`}>Time, optional</label>
          <input id={`${id}-time`} name="time" type="time" />
        </div>
      </div>
      <div className="quick-add__foot">
        <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Adding…' : 'Add to calendar'}</button>
        <p className={`status status--${status?.tone ?? 'ok'}`} role="status" aria-live="polite">{status?.text}</p>
      </div>
    </form>
  )
}

function EventRow({ e, onDeleted }: { e: CalEvent; onDeleted: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  async function remove() {
    if (!confirm) return setConfirm(true)
    try {
      await deleteEvent(e.id)
      onDeleted()
    } catch (err) {
      setError(calendarError(err).text)
      setConfirm(false)
    }
  }
  return (
    <li className="remind">
      <div className="remind__when">
        <span className="remind__time">{timeLabel(e)}</span>
        <span className="remind__day">{dayLabel(e.start)}</span>
      </div>
      <div className="remind__what">
        {e.link ? <a href={e.link} target="_blank" rel="noopener">{e.title}</a> : e.title}
        {error && <span className="field__help--error small" role="alert"> {error}</span>}
      </div>
      <button type="button" className={`btn btn--small ${confirm ? 'btn--danger' : 'btn--quiet'}`} onClick={remove} onBlur={() => setConfirm(false)}>
        {confirm ? 'Confirm delete' : 'Delete'}
      </button>
    </li>
  )
}

export function Reminders() {
  const [view, setView] = useState<View>({ s: 'loading' })
  const load = useCallback(async (fresh = false) => {
    if ((await calendarState()) === 'unavailable') return setView({ s: 'unavailable' })
    try {
      setView({ s: 'ready', events: await listEvents(30, fresh) })
    } catch (e) {
      setView({ s: 'error', ...calendarError(e) })
    }
  }, [])
  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reminders</h1>
          <p className="muted">From your own Google Calendar. Add one here and it shows on your phone like any calendar event.</p>
        </div>
      </div>
      {view.s === 'loading' && <div className="skeleton" role="status" aria-label="Loading your calendar"><div className="skeleton__row"><span className="skeleton__bar" style={{ inlineSize: '60%' }} /></div><div className="skeleton__row"><span className="skeleton__bar" style={{ inlineSize: '45%' }} /></div></div>}
      {view.s === 'unavailable' && (
        <div className="state state--empty">
          <p>Reminders come from Google Calendar, which works when this page is open on claude.ai while you are signed in.</p>
        </div>
      )}
      {view.s === 'error' && (
        <div className="state state--error" role="alert">
          <p>{view.text}</p>
          <button type="button" className="btn" onClick={() => { setView({ s: 'loading' }); load(true) }}>Try again</button>
        </div>
      )}
      {view.s === 'ready' && (
        <div className="reminders">
          <AddReminder onAdded={() => load(true)} />
          <section className="sheet" aria-labelledby="up-h">
            <div className="sheet__head">
              <h2 id="up-h">Coming up</h2>
              <p className="muted small">Next 30 days</p>
            </div>
            {view.events.length === 0 ? (
              <p className="muted">Nothing in your calendar for the next 30 days.</p>
            ) : (
              <ul className="remind-list" role="list">
                {view.events.map((e) => <EventRow key={e.id + e.start} e={e} onDeleted={() => load(true)} />)}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  )
}
