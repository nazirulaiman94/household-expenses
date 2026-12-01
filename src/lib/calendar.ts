/**
 * Google Calendar through the viewer's own claude.ai connector (the artifact `mcp` capability).
 * Each person sees and adds to their own calendar. The connector's argument names are read from
 * its schema at run time, so small changes on Google's side don't break the page.
 */

export const SERVER = 'Google Calendar'

type Schema = { properties?: Record<string, { type?: string | string[]; format?: string; properties?: Record<string, unknown> }>; required?: string[] }
type McpError = { code?: string; message?: string; retryable?: boolean }
type Mcp = {
  callTool(server: string, tool: string, input?: unknown, opts?: unknown): Promise<{ payload?: unknown }>
  describeTool(server: string, tool: string): Promise<{ inputSchema?: Schema }>
  invalidate?(server?: string, tool?: string): Promise<void>
}
type Permissions = { state(name: string): Promise<string>; request(names: string[]): Promise<Record<string, string>> }

export interface CalEvent {
  id: string
  title: string
  /** ISO date-time, or YYYY-MM-DD for an all-day event. */
  start: string
  allDay: boolean
  link: string | null
}

export type CalState = 'unavailable' | 'prompt' | 'granted' | 'denied'

declare global {
  interface Window {
    claude?: { use(name: string): Promise<unknown> }
  }
}

let mcpP: Promise<Mcp | null> | null = null
const mcp = () => (mcpP ??= (window.claude?.use('mcp') as Promise<Mcp | null> | undefined)?.catch(() => null) ?? Promise.resolve(null))
const perms = () => (window.claude?.use('permissions') as Promise<Permissions | null> | undefined)?.catch(() => null) ?? Promise.resolve(null)

/** Whether this view can reach the calendar, without asking anything. */
export async function calendarState(): Promise<CalState> {
  const m = await mcp()
  if (!m) return 'unavailable'
  const p = await perms()
  const s = p ? await p.state(`mcp:${SERVER}`).catch(() => 'prompt') : 'prompt'
  return s === 'granted' || s === 'denied' || s === 'unavailable' ? (s as CalState) : 'prompt'
}

/** Asks the viewer to allow the calendar for this page. Call from a click. */
export async function allowCalendar(): Promise<CalState> {
  const p = await perms()
  if (!p) return 'prompt'
  const r = await p.request([`mcp:${SERVER}`]).catch(() => ({}) as Record<string, string>)
  const s = r[`mcp:${SERVER}`]
  return s === 'granted' || s === 'denied' ? s : 'prompt'
}

const schemas = new Map<string, Schema | null>()
async function schema(tool: string): Promise<Schema | null> {
  if (!schemas.has(tool)) {
    const m = await mcp()
    const s = m ? await m.describeTool(SERVER, tool).then((d) => d.inputSchema ?? null, () => null) : null
    if (s) schemas.set(tool, s)
    return s
  }
  return schemas.get(tool) ?? null
}

/** The first of `names` the schema has (any case, camel or snake). With no schema, the first name. */
function key(s: Schema | null, names: string[]): string | null {
  if (!s?.properties) return names[0]
  const props = Object.keys(s.properties)
  const norm = (k: string) => k.toLowerCase().replace(/_/g, '')
  for (const n of names) {
    const hit = props.find((p) => norm(p) === norm(n))
    if (hit) return hit
  }
  return null
}
const isObject = (s: Schema | null, k: string) => {
  const t = s?.properties?.[k]?.type
  return t === 'object' || (Array.isArray(t) && t.includes('object')) || !!s?.properties?.[k]?.properties
}

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kuala_Lumpur'
/** Local time with its offset, e.g. 2026-12-01T09:00:00+08:00. */
function rfc3339(d: Date): string {
  const pad = (n: number) => String(Math.abs(n)).padStart(2, '0')
  const off = -d.getTimezoneOffset()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00${off >= 0 ? '+' : '-'}${pad(Math.trunc(off / 60))}:${pad(off % 60)}`
}

/** Finds the list of events in whatever shape the connector answers with. */
function eventsIn(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload as Record<string, unknown>[]
  if (payload && typeof payload === 'object') {
    const o = payload as Record<string, unknown>
    for (const k of ['events', 'items', 'data', 'results']) if (Array.isArray(o[k])) return o[k] as Record<string, unknown>[]
    const arr = Object.values(o).find(Array.isArray)
    if (arr) return arr as Record<string, unknown>[]
  }
  return []
}
const text = (v: unknown) => (typeof v === 'string' ? v : '')
function toEvent(e: Record<string, unknown>, i: number): CalEvent | null {
  const st = e.start ?? e.startTime ?? e.start_time
  let start = ''
  if (typeof st === 'string') start = st
  else if (st && typeof st === 'object') {
    const o = st as Record<string, unknown>
    start = text(o.dateTime) || text(o.date_time) || text(o.date)
  }
  if (!start) return null
  const link = text(e.htmlLink) || text(e.html_link) || text(e.url) || text(e.link)
  return {
    id: text(e.id) || text(e.eventId) || text(e.event_id) || `e${i}`,
    title: text(e.summary) || text(e.title) || text(e.name) || '(No title)',
    start,
    allDay: /^\d{4}-\d{2}-\d{2}$/.test(start),
    link: link.startsWith('https://') ? link : null,
  }
}

export function calendarError(e: unknown): { code: string; text: string } {
  const err = e as McpError
  const code = err?.code ?? 'unknown'
  const texts: Record<string, string> = {
    server_not_connected: 'Google Calendar is not connected to your Claude account yet. Connect it in Claude’s settings under Connectors, then come back.',
    needs_reauth: 'Your Google Calendar sign-in has expired. Reconnect it in Claude’s settings under Connectors.',
    not_granted: 'You chose not to let this page use your calendar.',
    approval_required: 'This page needs your OK to use your calendar. Open it on claude.ai and allow it when asked.',
    blocked_by_policy: 'Your organization does not allow this page to use Google Calendar.',
    server_unavailable: 'Google Calendar did not answer. Try again in a moment.',
    rate_limited: 'Too many calendar requests just now. Try again in a minute.',
    tool_error: `Google Calendar said: ${err?.message ?? 'something went wrong'}`,
  }
  return { code, text: texts[code] ?? `The calendar could not be reached (${code}).` }
}

/** Events from now until `days` ahead, soonest first. */
export async function listEvents(days = 30, fresh = false): Promise<CalEvent[]> {
  const m = await mcp()
  if (!m) throw { code: 'capability_disabled' }
  const s = await schema('list_events')
  const now = new Date()
  const until = new Date(now.getTime() + days * 86_400_000)
  const input: Record<string, unknown> = {}
  const set = (names: string[], v: unknown) => {
    const k = key(s, names)
    if (k) input[k] = v
  }
  set(['timeMin', 'time_min', 'startTime', 'start_time', 'start', 'from', 'after'], rfc3339(now))
  set(['timeMax', 'time_max', 'endTime', 'end_time', 'end', 'to', 'before'], rfc3339(until))
  if (s) {
    set(['calendarId', 'calendar_id'], 'primary')
    set(['maxResults', 'max_results', 'limit', 'pageSize', 'page_size'], 50)
    set(['singleEvents', 'single_events'], true)
    set(['orderBy', 'order_by'], 'startTime')
    set(['timeZone', 'time_zone'], tz())
  }
  const r = await m.callTool(SERVER, 'list_events', input, fresh ? { cache: { refresh: true, staleTime: 60_000 } } : { cache: { staleTime: 60_000 } })
  return eventsIn(r.payload)
    .map(toEvent)
    .filter((e): e is CalEvent => !!e)
    .sort((a, b) => (a.start < b.start ? -1 : 1))
}

/** Adds an event to the viewer's main calendar. `date` is YYYY-MM-DD, `time` HH:MM or empty for all day. */
export async function addEvent(title: string, date: string, time: string, minutes = 30, notes = ''): Promise<void> {
  const m = await mcp()
  if (!m) throw { code: 'capability_disabled' }
  const s = await schema('create_event')
  const input: Record<string, unknown> = {}
  const set = (names: string[], v: unknown) => {
    const k = key(s, names)
    if (k) input[k] = v
  }
  const [y, mo, d] = date.split('-').map(Number)
  let startV: unknown, endV: unknown
  const startKey = key(s, ['start', 'startTime', 'start_time', 'startDateTime', 'start_datetime']) ?? 'start'
  const endKey = key(s, ['end', 'endTime', 'end_time', 'endDateTime', 'end_datetime']) ?? 'end'
  if (time) {
    const [h, mi] = time.split(':').map(Number)
    const a = new Date(y, mo - 1, d, h, mi)
    const b = new Date(a.getTime() + minutes * 60_000)
    startV = isObject(s, startKey) ? { dateTime: rfc3339(a), timeZone: tz() } : rfc3339(a)
    endV = isObject(s, endKey) ? { dateTime: rfc3339(b), timeZone: tz() } : rfc3339(b)
  } else {
    const next = new Date(y, mo - 1, d + 1)
    const nextISO = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
    startV = isObject(s, startKey) ? { date } : date
    endV = isObject(s, endKey) ? { date: nextISO } : nextISO
    set(['allDay', 'all_day', 'isAllDay'], true)
  }
  input[startKey] = startV
  input[endKey] = endV
  set(['summary', 'title', 'name'], title)
  if (notes) set(['description', 'notes', 'details'], notes)
  if (s) {
    set(['calendarId', 'calendar_id'], 'primary')
    if (time && !isObject(s, startKey)) set(['timeZone', 'time_zone'], tz())
  }
  await m.callTool(SERVER, 'create_event', input, { cache: false })
  await m.invalidate?.(SERVER, 'list_events').catch(() => {})
}

export async function deleteEvent(id: string): Promise<void> {
  const m = await mcp()
  if (!m) throw { code: 'capability_disabled' }
  const s = await schema('delete_event')
  const input: Record<string, unknown> = { [key(s, ['eventId', 'event_id', 'id']) ?? 'eventId']: id }
  const cal = s ? key(s, ['calendarId', 'calendar_id']) : null
  if (cal) input[cal] = 'primary'
  await m.callTool(SERVER, 'delete_event', input, { cache: false })
  await m.invalidate?.(SERVER, 'list_events').catch(() => {})
}
