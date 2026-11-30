import { useId, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, Loaded } from '../components/States'
import { useApp, useLoad } from '../lib/context'
import { formatDay, formatMonth, monthKey, monthRange, today } from '../lib/dates'
import { plainName } from '../lib/emoji'
import { money } from '../lib/money'
import { CatIcon, CatLabel } from '../components/CatIcon'
import type { Category, GroceryItem } from '../lib/types'

/** The Groceries category: by its preset id, else by name. */
export function groceryCategory(categories: Category[]): Category | undefined {
  return categories.find((c) => c.id === 'groceries') ?? categories.find((c) => c.kind === 'expense' && /grocer|barang dapur/i.test(plainName(c.name)))
}

function ShoppingList({ items }: { items: GroceryItem[] }) {
  const { store, changed } = useApp()
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const todo = items.filter((i) => !i.done)
  const done = items.filter((i) => i.done)

  async function run(fn: () => Promise<void>) {
    setError('')
    try {
      await fn()
      changed()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    }
  }

  async function add(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const input = inputRef.current!
    // Several at once: "eggs, milk, bread".
    const names = input.value.split(/[,\n]/).map((n) => n.trim()).filter(Boolean)
    if (!names.length) return
    input.value = ''
    await run(async () => {
      for (const n of names) await store.addGroceryItem(n)
    })
    input.focus()
  }

  const row = (i: GroceryItem) => (
    <li key={i.id} className={`glist__item${i.done ? ' is-done' : ''}`}>
      <label className="glist__check">
        <input type="checkbox" checked={i.done} onChange={() => run(() => store.setGroceryDone(i.id, !i.done))} />
        <span>{i.name}</span>
      </label>
      <button type="button" className="glist__remove" aria-label={`Remove ${i.name}`} onClick={() => run(() => store.deleteGroceryItems([i.id]))}>
        ×
      </button>
    </li>
  )

  return (
    <section className="sheet" aria-labelledby="list-h">
      <div className="sheet__head">
        <h2 id="list-h" className="ihead"><CatIcon glyph="list" />To buy</h2>
        <p className="muted small">{todo.length ? `${todo.length} ${todo.length === 1 ? 'item' : 'items'}` : 'Nothing to buy'}</p>
      </div>
      <form className="glist__add" onSubmit={add}>
        <label className="visually-hidden" htmlFor="g-new">Add to the list</label>
        <input ref={inputRef} id="g-new" autoComplete="off" placeholder="Eggs, milk, bread…" enterKeyHint="done" />
        <button type="submit" className="btn btn--primary">Add</button>
      </form>
      {items.length === 0 ? (
        <p className="muted glist__empty">The list is empty. Add what you need, then tick things off in the shop.</p>
      ) : (
        <ul className="glist" role="list">
          {todo.map(row)}
          {done.map(row)}
        </ul>
      )}
      {done.length > 0 && (
        <button type="button" className="btn btn--quiet btn--small glist__clear" onClick={() => run(() => store.deleteGroceryItems(done.map((d) => d.id)))}>
          Clear {done.length} ticked
        </button>
      )}
      {error && <p className="status status--error" role="alert">{error}</p>}
    </section>
  )
}

function RecordShop({ category, ticked }: { category: Category; ticked: GroceryItem[] }) {
  const { store, household, changed } = useApp()
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null)
  const [amountError, setAmountError] = useState('')
  const [fileName, setFileName] = useState('')
  const [clearTicked, setClearTicked] = useState(true)

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = ev.currentTarget
    const d = new FormData(form)
    const amount = Number(String(d.get('amount')).replace(/,/g, ''))
    if (!Number.isFinite(amount) || amount <= 0) return setAmountError('Enter what you paid, for example 86.40.')
    setAmountError('')
    const file = d.get('receipt')
    setBusy(true)
    setStatus(null)
    try {
      let receipt: string | null = null
      if (file instanceof File && file.size > 0 && store.uploadReceipt) {
        if (file.size > 20 * 1024 * 1024) throw new Error('That receipt is over 20 MB. Take a smaller photo.')
        receipt = await store.uploadReceipt(file)
      }
      const date = String(d.get('date') || today())
      await store.addEntry({ kind: 'expense', amount: Math.round(amount * 100) / 100, categoryId: category.id, note: String(d.get('note') ?? '').trim() || 'Groceries', date, receipt })
      if (clearTicked && ticked.length) await store.deleteGroceryItems(ticked.map((t) => t.id))
      form.reset()
      setFileName('')
      setStatus({ tone: 'ok', text: `Added ${money(amount, household.currency)} to ${plainName(category.name)}${receipt ? ', with the receipt' : ''}. It's on the overview now.` })
      changed()
    } catch (e) {
      setStatus({ tone: 'error', text: `Not saved: ${e instanceof Error ? e.message : 'something went wrong'}.` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="sheet gshop" onSubmit={submit} noValidate aria-labelledby={`${id}-h`}>
      <div className="sheet__head">
        <h2 id={`${id}-h`} className="ihead"><CatIcon glyph="receipt" />Record a shop</h2>
        <p className="muted small gshop__into">Goes into <CatLabel name={category.name} /></p>
      </div>
      <div className="gshop__fields">
        <div className="field">
          <label htmlFor={`${id}-amt`}>Amount paid, {household.currency}</label>
          <input id={`${id}-amt`} name="amount" inputMode="decimal" className="num" autoComplete="off" placeholder="0.00" aria-invalid={amountError ? true : undefined} />
          <p className="field__help field__help--error">{amountError}</p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-date`}>Date</label>
          <input id={`${id}-date`} name="date" type="date" defaultValue={today()} max={today()} />
          <p className="field__help" />
        </div>
        <div className="field">
          <label htmlFor={`${id}-note`}>Where, optional</label>
          <input id={`${id}-note`} name="note" autoComplete="off" placeholder="Lotus's, Mydin, pasar…" />
          <p className="field__help" />
        </div>
        {store.uploadReceipt ? (
          <div className="field">
            <span className="field__label" id={`${id}-rl`}>Receipt, optional</span>
            <label className="gshop__file">
              <input type="file" name="receipt" accept="image/*,application/pdf" aria-labelledby={`${id}-rl`} onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')} />
              <CatIcon glyph="camera" size="sm" />
              <span className="gshop__file-name">{fileName || 'Add a photo or PDF'}</span>
            </label>
            <p className="field__help" />
          </div>
        ) : (
          <p className="muted small gshop__nofile">Receipts can be added by anyone the household is shared with as a Contributor or above.</p>
        )}
      </div>
      {ticked.length > 0 && (
        <label className="gshop__tick">
          <input type="checkbox" checked={clearTicked} onChange={(e) => setClearTicked(e.target.checked)} />
          <span>Take the {ticked.length} ticked {ticked.length === 1 ? 'item' : 'items'} off the list</span>
        </label>
      )}
      <div className="quick-add__foot">
        <button type="submit" className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Save shop'}</button>
        <p className={`status status--${status?.tone ?? 'ok'}`} role="status" aria-live="polite">{status?.text}</p>
      </div>
    </form>
  )
}

export function Groceries() {
  const { categories, household, store } = useApp()
  const cur = household.currency
  const month = monthKey(today())
  const category = groceryCategory(categories)
  const load = useLoad(async (s) => {
    const [items, entries] = await Promise.all([s.groceryItems(), s.entries(monthRange(month).from, monthRange(month).to)])
    return { items, entries }
  })

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Groceries</h1>
          <p className="muted">One list for the household. Tick things off in the shop, then record what you paid and it goes straight to the overview.</p>
        </div>
      </div>
      <Loaded load={load} what="the groceries list" rows={6}>
        {({ items, entries }) => {
          const shops = category ? entries.filter((e) => e.kind === 'expense' && e.categoryId === category.id) : []
          const total = shops.reduce((a, e) => a + e.amount, 0)
          return (
            <div className="groceries">
              <ShoppingList items={items} />
              {category ? (
                <RecordShop category={category} ticked={items.filter((i) => i.done)} />
              ) : (
                <EmptyState action={<Link to="/budgets" className="btn">Open categories</Link>}>There is no Groceries category. Add one called Groceries to record shops here.</EmptyState>
              )}
              {category && (
                <section className="sheet groceries__wide" aria-labelledby="shops-h">
                  <div className="sheet__head">
                    <h2 id="shops-h">Shops in {formatMonth(month)}</h2>
                    <p className="muted small num">{money(total, cur)}</p>
                  </div>
                  {shops.length === 0 ? (
                    <p className="muted">No grocery shops recorded this month yet.</p>
                  ) : (
                    <ul className="gshops" role="list">
                      {shops.map((e) => (
                        <li key={e.id}>
                          <span className="gshops__date">{formatDay(e.date)}</span>
                          <span className="gshops__what">{e.note || 'Groceries'}</span>
                          {e.receipt ? (
                            <a className="gshops__receipt" href={store.receiptUrl(e.receipt)} target="_blank" rel="noopener"><CatIcon glyph="receipt" size="sm" /> Receipt</a>
                          ) : (
                            <span />
                          )}
                          <span className="num gshops__amt">{money(e.amount, cur)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
            </div>
          )
        }}
      </Loaded>
    </>
  )
}
