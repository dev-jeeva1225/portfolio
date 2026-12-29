import type { ReactNode } from 'react'
import type { Cover } from './content'

// Small line illustrations for projects that have no screenshot. Drawn in the page
// palette so they follow the light and dark themes.

const art: Record<Cover, ReactNode> = {
  chart: (
    <>
      <path d="M20 150 60 120 95 132 130 92 165 104 200 62 240 76 280 40" className="stroke-cobalt" strokeWidth="3" fill="none" />
      <path d="M20 150 60 120 95 132 130 92 165 104 200 62 240 76 280 40V170H20Z" className="fill-cobalt/12" />
      {[60, 130, 200, 280].map((x, i) => (
        <circle key={x} cx={x} cy={[120, 92, 62, 40][i]} r="4.5" className="fill-sheet stroke-cobalt" strokeWidth="2.5" />
      ))}
    </>
  ),
  bars: (
    <>
      {[70, 110, 55, 130, 90, 150, 105].map((h, i) => (
        <rect key={i} x={30 + i * 36} y={170 - h} width="22" height={h} rx="3" className={i === 5 ? 'fill-cobalt' : 'fill-cobalt/25'} />
      ))}
    </>
  ),
  doc: (
    <>
      <rect x="95" y="20" width="110" height="145" rx="6" className="fill-sheet stroke-grid" strokeWidth="2" />
      {[45, 62, 79, 96, 113, 130].map((y, i) => (
        <rect key={y} x="110" y={y} width={i % 3 === 2 ? 50 : 80} height="6" rx="3" className={i === 2 ? 'fill-amber' : 'fill-grid'} />
      ))}
      <rect x="80" y="72" width="140" height="18" rx="3" className="fill-mint/20 stroke-mint" strokeWidth="1.5" />
    </>
  ),
  mail: (
    <>
      <rect x="60" y="50" width="130" height="90" rx="8" className="fill-sheet stroke-cobalt" strokeWidth="2.5" />
      <path d="M60 58 125 105 190 58" className="stroke-cobalt" strokeWidth="2.5" fill="none" />
      <rect x="170" y="30" width="90" height="34" rx="12" className="fill-mint/20 stroke-mint" strokeWidth="1.5" />
      <rect x="185" y="135" width="80" height="30" rx="12" className="fill-cobalt/15 stroke-cobalt/60" strokeWidth="1.5" />
    </>
  ),
  call: (
    <>
      <circle cx="150" cy="95" r="34" className="fill-cobalt" />
      <path d="M140 80h-6a3 3 0 0 0-3 3.3c1.5 15.6 14 28 29.7 29.7a3 3 0 0 0 3.3-3v-6l-7.8-3-3.9 3.9a22 22 0 0 1-10.2-10.2l3.9-3.9z" className="fill-sheet" />
      {[52, 70, 88].map((r) => (
        <circle key={r} cx="150" cy="95" r={r} className="stroke-cobalt/40" strokeWidth="2" fill="none" strokeDasharray="4 8" />
      ))}
    </>
  ),
  gauge: (
    <>
      <path d="M60 150a90 90 0 0 1 180 0" className="stroke-grid" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M60 150a90 90 0 0 1 150-67" className="stroke-cobalt" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M150 150 200 92" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
      <circle cx="150" cy="150" r="9" className="fill-ink" />
    </>
  ),
  books: (
    <>
      {[
        [70, 50, 'fill-cobalt'],
        [100, 35, 'fill-mint'],
        [130, 60, 'fill-amber'],
        [160, 40, 'fill-cobalt/50'],
      ].map(([x, y, c]) => (
        <rect key={x as number} x={x as number} y={y as number} width="26" height={160 - (y as number)} rx="3" className={c as string} />
      ))}
      <rect x="196" y="58" width="26" height="102" rx="3" transform="rotate(14 209 160)" className="fill-ink/70" />
      <path d="M50 160h200" className="stroke-grid" strokeWidth="3" />
    </>
  ),
}

export function ProjectCover({ kind }: { kind: Cover }) {
  return (
    <div className="relative grid h-full place-items-center overflow-hidden bg-cobalt-wash/60">
      <div
        aria-hidden
        className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,var(--grid)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_80%)]"
      />
      <svg viewBox="0 0 300 190" className="relative w-[78%] transition-transform duration-700 ease-out group-hover:scale-[1.04]" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {art[kind]}
      </svg>
    </div>
  )
}
