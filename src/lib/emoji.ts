/**
 * Category names are stored with a leading emoji, which picks the category's icon.
 * The app never shows the emoji itself: it draws its own icon (components/CatIcon) and the plain name.
 */
const LEADING = /^(\p{Extended_Pictographic}|\p{Regional_Indicator})[\p{Extended_Pictographic}‍️\p{Emoji_Modifier}]*\s*/u

export type IconKey =
  | 'salary' | 'income' | 'groceries' | 'housing' | 'eating' | 'transport' | 'utilities' | 'health' | 'shopping' | 'leisure'
  | 'tv' | 'loan' | 'card' | 'education' | 'baby' | 'insurance' | 'gift' | 'pet' | 'savings' | 'other' | 'tag'

/** Icon key, its stored emoji, and the words that suggest it. */
const ICONS: [IconKey, string, RegExp | null][] = [
  ['salary', '💼', /salary|gaji|pay ?slip|wage/i],
  ['income', '💰', /income|bonus|part.?time|freelance|side/i],
  ['groceries', '🛒', /grocer|market|pasar|mydin|lotus|aeon|jaya/i],
  ['housing', '🏠', /rent|sewa|house|housing|rumah|mortgage/i],
  ['eating', '🍜', /eat|food|makan|restaurant|cafe|coffee|kopi/i],
  ['transport', '🚗', /transport|petrol|minyak|fuel|car|kereta|grab|toll|parking/i],
  ['utilities', '💡', /util|electric|letrik|water|air|phone|internet|wifi|unifi|bill/i],
  ['health', '💊', /health|clinic|klinik|doctor|medic|ubat|pharma|dental|gigi/i],
  ['shopping', '🛍️', /shop|cloth|baju|shopee|lazada/i],
  ['leisure', '🎉', /leisure|fun|movie|game|holiday|cuti|travel/i],
  ['tv', '📺', /netflix|spotify|stream|subscri|youtube|disney/i],
  ['loan', '🏦', /loan|pinjam|bank|hutang|debt|instal/i],
  ['card', '💳', /akpk|credit|kad|card|bnpl|atome|paylater/i],
  ['education', '🎓', /ptptn|educat|school|sekolah|tuition|study|yuran/i],
  ['baby', '👶', /baby|anak|child|kid|nafkah|daycare|taska|nursery/i],
  ['insurance', '🛡️', /insur|takaful/i],
  ['gift', '🎁', /gift|hadiah|zakat|sedekah|charity|donat|derma/i],
  ['pet', '🐾', /pet|cat|kucing|dog/i],
  ['savings', '🐷', /saving|simpan|invest|asb|tabung|emergency/i],
  ['other', '📦', /^other$/i],
  ['tag', '🏷️', null],
]

export function hasEmoji(name: string): boolean {
  return LEADING.test(name.trim())
}

/** The name without its leading emoji. */
export function plainName(name: string): string {
  return name.trim().replace(LEADING, '')
}

const strip = (s: string) => s.replace(/️/g, '')
function guess(plain: string): [IconKey, string, RegExp | null] {
  return ICONS.find(([, , re]) => re?.test(plain)) ?? ICONS[ICONS.length - 1]
}

/** Which custom icon a category name shows. */
export function iconKey(name: string): IconKey {
  const m = name.trim().match(LEADING)
  if (m) {
    const hit = ICONS.find(([, e]) => strip(e) === strip(m[0].trim()))
    if (hit) return hit[0]
  }
  return guess(plainName(name))[0]
}

/** The name with an emoji in front, guessed from its words when it has none. */
export function withEmoji(name: string): string {
  const n = name.trim()
  if (!n || hasEmoji(n)) return n
  return `${guess(n)[1]} ${n}`
}

/** A renamed category keeps its icon. */
export function renamed(old: string, plain: string): string {
  const m = old.trim().match(LEADING)
  return m ? `${m[0].trim()} ${plainName(plain)}` : withEmoji(plain)
}
