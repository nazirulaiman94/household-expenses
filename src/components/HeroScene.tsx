/** The homepage banner's little world: the household's home on a hill, with the sky set by the time of day. */
export type Phase = 'morning' | 'day' | 'evening'

export function phaseNow(): Phase {
  const h = new Date().getHours()
  return h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 19 ? 'day' : 'evening'
}

export function HeroScene({ phase }: { phase: Phase }) {
  const night = phase === 'evening'
  return (
    <svg className="scene" viewBox="0 0 400 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="sc-glow">
          <stop offset="0" stopColor="var(--sc-sun)" stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--sc-sun)" stopOpacity="0" />
        </radialGradient>
        <mask id="sc-crescent">
          <rect width="400" height="240" fill="#fff" />
          <circle cx="309" cy="58" r="17" fill="#000" />
        </mask>
      </defs>

      {night && (
        <g className="scene__stars">
          {[[40, 30], [120, 18], [175, 52], [235, 26], [360, 34], [385, 82], [205, 90], [95, 70]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.8} style={{ animationDelay: `${i * 0.45}s` }} />
          ))}
        </g>
      )}

      <g className="scene__sun">
        <circle cx="300" cy="66" r="52" fill="url(#sc-glow)" />
        {night ? <circle cx="300" cy="66" r="18" fill="var(--sc-sun)" mask="url(#sc-crescent)" /> : <circle cx="300" cy="66" r="20" fill="var(--sc-sun)" />}
      </g>

      <g className="scene__cloud scene__cloud--a">
        <path d="M0 0h46a12 12 0 0 0-12-14 16 16 0 0 0-30 4A10 10 0 0 0 0 0Z" fill="var(--sc-cloud)" transform="translate(150 70)" />
      </g>
      <g className="scene__cloud scene__cloud--b">
        <path d="M0 0h34a9 9 0 0 0-9-10 12 12 0 0 0-22 3A7 7 0 0 0 0 0Z" fill="var(--sc-cloud)" transform="translate(330 40)" />
      </g>

      <path className="scene__hill scene__hill--far" d="M0 180C70 150 150 168 220 152S340 128 400 140V240H0Z" fill="var(--sc-hill-1)" />

      {/* Savings coins drifting up from the jar */}
      <g className="scene__coins">
        {[0, 1, 2].map((i) => (
          <g key={i} className="scene__coin" style={{ animationDelay: `${i * 1.6}s` }}>
            <circle cx="232" cy="176" r="6" fill="var(--sc-coin)" />
            <path d="M232 173v6" stroke="var(--sc-coin-ink)" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g className="scene__jar">
        <path d="M222 182h20v3a5 5 0 0 1 2 4v12a3 3 0 0 1-3 3h-18a3 3 0 0 1-3-3v-12a5 5 0 0 1 2-4Z" fill="var(--sc-jar)" />
        <rect x="221" y="178" width="22" height="5" rx="1.5" fill="var(--sc-jar-lid)" />
        <rect x="225" y="192" width="14" height="8" rx="2" fill="var(--sc-coin)" opacity="0.85" />
      </g>

      <g className="scene__house">
        <g className="scene__smoke">
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="330" cy="116" r="5" fill="var(--sc-cloud)" style={{ animationDelay: `${i * 1.3}s` }} />
          ))}
        </g>
        <rect x="324" y="118" width="11" height="22" rx="1.5" fill="var(--sc-roof)" />
        <rect x="268" y="146" width="76" height="52" rx="3" fill="var(--sc-wall)" />
        <path d="M258 150 306 112l48 38Z" fill="var(--sc-roof)" strokeLinejoin="round" stroke="var(--sc-roof)" strokeWidth="6" />
        <rect x="297" y="168" width="18" height="30" rx="3" fill="var(--sc-door)" />
        <circle cx="311" cy="184" r="1.4" fill="var(--sc-coin)" />
        <rect className="scene__window" x="276" y="160" width="15" height="14" rx="2" fill="var(--sc-window)" />
        <rect className="scene__window" x="322" y="160" width="15" height="14" rx="2" fill="var(--sc-window)" style={{ animationDelay: '0.6s' }} />
        <circle cx="306" cy="134" r="5" fill="var(--sc-window)" className="scene__window" style={{ animationDelay: '1.2s' }} />
      </g>

      <g className="scene__tree">
        <rect x="370" y="168" width="5" height="26" rx="2" fill="var(--sc-trunk)" />
        <circle cx="372" cy="160" r="16" fill="var(--sc-leaf)" />
        <circle cx="362" cy="170" r="10" fill="var(--sc-leaf)" />
        <circle cx="383" cy="168" r="11" fill="var(--sc-leaf)" />
      </g>

      <path className="scene__hill scene__hill--near" d="M0 210C90 190 170 206 250 196S350 186 400 192V240H0Z" fill="var(--sc-hill-2)" />
    </svg>
  )
}
