/** Every category name starts with an emoji. These helpers add one when a name has none. */
const LEADING = /^(\p{Extended_Pictographic}|\p{Regional_Indicator})[\p{Extended_Pictographic}‍️\p{Emoji_Modifier}]*\s*/u

const GUESSES: [RegExp, string][] = [
  [/salary|gaji|pay ?slip|wage/i, '💼'],
  [/income|bonus|part.?time|freelance|side/i, '💰'],
  [/grocer|market|pasar|mydin|lotus|aeon|jaya/i, '🛒'],
  [/rent|sewa|house|housing|rumah|mortgage/i, '🏠'],
  [/eat|food|makan|restaurant|cafe|coffee|kopi/i, '🍜'],
  [/transport|petrol|minyak|fuel|car|kereta|grab|toll|parking/i, '🚗'],
  [/util|electric|letrik|water|air|phone|internet|wifi|unifi|bill/i, '💡'],
  [/health|clinic|klinik|doctor|medic|ubat|pharma|dental|gigi/i, '💊'],
  [/shop|cloth|baju|shopee|lazada/i, '🛍️'],
  [/leisure|fun|movie|game|holiday|cuti|travel/i, '🎉'],
  [/netflix|spotify|stream|subscri|youtube|disney/i, '📺'],
  [/loan|pinjam|bank|hutang|debt|instal/i, '🏦'],
  [/akpk|credit|kad|card|bnpl|atome|paylater/i, '💳'],
  [/ptptn|educat|school|sekolah|tuition|study|yuran/i, '🎓'],
  [/baby|anak|child|kid|nafkah|daycare|taska|nursery/i, '👶'],
  [/insur|takaful/i, '🛡️'],
  [/gift|hadiah|zakat|sedekah|charity|donat|derma/i, '🎁'],
  [/pet|cat|kucing|dog/i, '🐾'],
  [/saving|simpan|invest|asb|tabung|emergency/i, '🐷'],
]

export function hasEmoji(name: string): boolean {
  return LEADING.test(name.trim())
}

/** The name without its leading emoji. */
export function plainName(name: string): string {
  return name.trim().replace(LEADING, '')
}

/** The name with an emoji in front, guessed from its words when it has none. */
export function withEmoji(name: string): string {
  const n = name.trim()
  if (!n || hasEmoji(n)) return n
  const hit = GUESSES.find(([re]) => re.test(n))
  return `${hit ? hit[1] : '🏷️'} ${n}`
}
