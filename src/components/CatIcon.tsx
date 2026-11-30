import type { ReactNode } from 'react'
import { iconKey, plainName, type IconKey } from '../lib/emoji'

/** The household's own icon set, drawn on a 24-unit grid with round strokes. */
const GLYPHS: Record<IconKey | 'bell' | 'receipt' | 'camera' | 'list', ReactNode> = {
  salary: <><rect x="3.5" y="8" width="17" height="11.5" rx="2.5" /><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8M3.5 13h17M11 13v1.5h2V13" /></>,
  income: <><ellipse cx="12" cy="6.5" rx="6.5" ry="2.5" /><path d="M5.5 6.5v5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-5M5.5 11.5v5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-5" /></>,
  groceries: <><path d="M3 4h2.2l2.1 10.4a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.1M10 11h6" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></>,
  housing: <path d="M3.5 11 12 4.5l8.5 6.5M6 9.5V19.5h12V9.5M10 19.5v-5h4v5" />,
  eating: <path d="M3.5 12h17a8.5 8.5 0 0 1-17 0ZM9 9c0-1.2 1.2-1.6 1.2-2.8S9 4.8 9 3.8M14 9c0-1.2 1.2-1.6 1.2-2.8S14 4.8 14 3.8" />,
  transport: <><path d="M4.5 16.5V12l2.2-4.6A2 2 0 0 1 8.5 6.3h7a2 2 0 0 1 1.8 1.1l2.2 4.6v4.5ZM4.5 12h15" /><circle cx="8" cy="16.5" r="1.8" /><circle cx="16" cy="16.5" r="1.8" /></>,
  utilities: <path d="M9 17.5h6M10 20.5h4M12 3a6 6 0 0 0-3.5 10.9v3.6h7v-3.6A6 6 0 0 0 12 3ZM12 8l-1.5 3h3L12 14" />,
  health: <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6Z" />,
  shopping: <path d="M5.5 8h13l-1.1 11.6a1.5 1.5 0 0 1-1.5 1.4H8.1a1.5 1.5 0 0 1-1.5-1.4ZM9 10V7a3 3 0 0 1 6 0v3" />,
  leisure: <path d="m12 3 2.3 5.4 5.7.6-4.3 3.9 1.3 5.7L12 15.6l-5 3 1.3-5.7L4 9l5.7-.6Z" />,
  tv: <path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM9 21h6M12 17.5V21M10.5 9.5v4l3.5-2Z" />,
  loan: <path d="M3 9.5 12 4l9 5.5M5.5 10v7.5M10 10v7.5M14 10v7.5M18.5 10v7.5M3 20.5h18" />,
  card: <path d="M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM3 10h18M6.5 15h4" />,
  education: <path d="M2 9.5 12 4.5l10 5-10 5ZM6 11.5v4.3c0 1.6 2.7 3.2 6 3.2s6-1.6 6-3.2v-4.3M22 9.5v5" />,
  baby: <><circle cx="12" cy="13" r="7.5" /><path d="M9.5 16c1.4 1.1 3.6 1.1 5 0M12 5.5c0-1.6 1-2.5 2.3-2.5" /><path d="M9.3 11.8h.01M14.7 11.8h.01" strokeWidth="2.6" /></>,
  insurance: <path d="M12 3 19 6v5c0 4.8-3 8.5-7 10-4-1.5-7-5.2-7-10V6ZM9 12l2.2 2.2L15.5 10" />,
  gift: <path d="M4.5 11h15v9h-15ZM3.5 7.5h17V11h-17ZM12 7.5V20M12 7.5C11 4.5 7 4 7 6.2s5 1.3 5 1.3Zm0 0c1-3 5-3.5 5-1.3s-5 1.3-5 1.3Z" />,
  pet: <><ellipse cx="12" cy="16" rx="4.2" ry="3.6" /><circle cx="6" cy="10.5" r="1.7" /><circle cx="9.6" cy="6.8" r="1.7" /><circle cx="14.4" cy="6.8" r="1.7" /><circle cx="18" cy="10.5" r="1.7" /></>,
  savings: <path d="M7 4h10v3H7ZM7.5 7h9v1.5A3.5 3.5 0 0 1 18.5 11.6V18a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 18v-6.4A3.5 3.5 0 0 1 7.5 8.5ZM12 11.5v6M14 12.8c-.5-.6-1.2-.8-2-.8-1.1 0-2 .6-2 1.5s.9 1.3 2 1.5 2 .6 2 1.5-.9 1.5-2 1.5c-.8 0-1.6-.3-2-.9" />,
  other: <path d="M4 8 12 4l8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8" />,
  tag: <><path d="M3.5 12V4.5a1 1 0 0 1 1-1H12l8.6 8.6a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0Z" /><circle cx="8" cy="8" r="1.5" /></>,
  bell: <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15ZM10 20.5a2 2 0 0 0 4 0" />,
  receipt: <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5ZM9 8h6M9 12h6M9 16h3" />,
  camera: <><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13" r="3.5" /></>,
  list: <path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10M4.5 6.5l1 1 2-2M4.5 12l1 1 2-2M4.5 17.5l1 1 2-2" />,
}

const BLUE = '#257de0', ORANGE = '#f47230', GREEN = '#00b894', AMBER = '#f2a600', PINK = '#ee7fac', PURPLE = '#6a4ce2', GREY = '#8a948f'
const TONE: Record<keyof typeof GLYPHS, string> = {
  salary: GREEN, income: GREEN, groceries: GREEN, housing: BLUE, eating: ORANGE, transport: BLUE, utilities: AMBER, health: PINK,
  shopping: PINK, leisure: AMBER, tv: PURPLE, loan: PURPLE, card: PURPLE, education: BLUE, baby: PINK, insurance: BLUE, gift: ORANGE,
  pet: ORANGE, savings: GREEN, other: GREY, tag: GREY, bell: AMBER, receipt: BLUE, camera: GREY, list: GREEN,
}

/** One icon tile. `name` is a category name; `glyph` picks a UI icon directly. */
export function CatIcon({ name, glyph, size = 'md' }: { name?: string; glyph?: keyof typeof GLYPHS; size?: 'sm' | 'md' | 'lg' }) {
  const k = glyph ?? iconKey(name ?? '')
  return (
    <span className={`cicon cicon--${size}`} style={{ ['--tone' as string]: TONE[k] }} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[k]}
      </svg>
    </span>
  )
}

/** A category name as shown everywhere: its icon, then the plain name. */
export function CatLabel({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' }) {
  return (
    <span className="clabel">
      <CatIcon name={name} size={size} />
      <span>{plainName(name)}</span>
    </span>
  )
}
