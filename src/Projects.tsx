import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { earlier, personal, prototypes, type Project } from './content'
import { ease, spotlight } from './fx'
import { ProjectCover } from './ProjectCover'
import { resumeScroll, scrollToY, stopScroll } from './scroll'

type Item = Project & { era: string; n: number }

const all: Item[] = [
  ...personal.map((p) => ({ ...p, era: 'Personal project · 2026' })),
  ...prototypes.map((p) => ({ ...p, era: 'Internship prototype · 2025–26' })),
  ...earlier.map((p) => ({ ...p, era: 'University · 2021–25' })),
].map((p, i) => ({ ...p, n: i + 1 }))
const categories = ['All', ...Array.from(new Set(all.flatMap((p) => p.categories)))]

/** "Name: tagline" titles are split so the card can lead with the name. */
const splitTitle = (t: string) => {
  const i = t.indexOf(': ')
  return i < 0 ? { name: t, tagline: '' } : { name: t.slice(0, i), tagline: t.slice(i + 2) }
}
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
const hasMore = (p: Project) => Boolean(p.pitch && p.pitch !== p.body)

const Arrow = ({ dir = 'out' }: { dir?: 'out' | 'left' | 'right' }) => (
  <svg viewBox="0 0 12 12" className="size-3 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={dir === 'out' ? 'M3.5 8.5 8.5 3.5M4.5 3.5h4v4' : dir === 'left' ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6 4.5 9.5'} />
  </svg>
)

function Links({ p, size = 'sm' }: { p: Project; size?: 'sm' | 'md' }) {
  const pad = size === 'md' ? 'px-3.5 py-1.5 text-[14px]' : 'px-3 py-1 text-[13px]'
  return (
    <>
      {p.live && (
        <a href={p.live} target="_blank" rel="noreferrer" className={`group/link inline-flex items-center gap-1.5 rounded-full bg-cobalt font-medium text-sheet transition-opacity hover:opacity-90 ${pad}`}>
          <span className="relative flex size-1.5" aria-hidden>
            <span className="absolute inset-0 animate-ping rounded-full bg-sheet opacity-70 motion-reduce:hidden" />
            <span className="relative size-1.5 rounded-full bg-sheet" />
          </span>
          Live app
          <Arrow />
          <span className="sr-only">: {p.title}</span>
        </a>
      )}
      {p.demo && (
        <a href={p.demo} target="_blank" rel="noreferrer" className={`group/link inline-flex items-center gap-1.5 rounded-full border border-cobalt/40 font-medium text-cobalt transition-colors hover:border-cobalt hover:bg-cobalt/5 ${pad}`}>
          {p.demoLabel ?? 'Demo'}
          <Arrow />
          <span className="sr-only">: {p.title}</span>
        </a>
      )}
      {p.link && (
        <a href={p.link} target="_blank" rel="noreferrer" className={`group/link inline-flex items-center gap-1.5 rounded-full border border-grid font-medium text-ink-soft transition-colors hover:border-cobalt hover:text-cobalt ${pad}`}>
          Code
          <Arrow />
          <span className="sr-only">for {p.title} on GitHub</span>
        </a>
      )}
    </>
  )
}

/** Screenshot in a small browser frame, or a drawn cover when there is no screenshot. */
function Shot({ p, eager = false }: { p: Project; eager?: boolean }) {
  return (
    <div className="overflow-hidden rounded-md border border-grid bg-paper">
      <div className="flex items-center gap-1.5 border-b border-grid bg-sheet px-2.5 py-1.5" aria-hidden>
        <span className="size-2 rounded-full bg-grid" />
        <span className="size-2 rounded-full bg-grid" />
        <span className="size-2 rounded-full bg-grid" />
        <span className="ml-2 truncate rounded bg-grid-soft px-2 font-mono text-[10.5px] leading-[1.6] text-ink-soft">
          {p.live ? host(p.live) : 'prototype'}
        </span>
      </div>
      <div className="aspect-[16/10] overflow-hidden">
        {p.image ? (
          <img
            src={p.image}
            alt={`Screenshot of ${splitTitle(p.title).name}`}
            width={1200}
            height={750}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className="size-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <ProjectCover kind={p.cover ?? 'chart'} />
        )}
      </div>
    </div>
  )
}

/** The opened card: every detail, plus previous and next. */
function Detail({ p, onClose, onStep }: { p: Item | null; onClose: () => void; onStep: (d: 1 | -1) => void }) {
  const close = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const open = p !== null

  useEffect(() => {
    if (!open) return
    back.current = document.activeElement as HTMLElement
    stopScroll()
    document.documentElement.style.overflow = 'hidden'
    requestAnimationFrame(() => close.current?.focus())
    return () => {
      resumeScroll()
      document.documentElement.style.overflow = ''
      back.current?.focus?.()
    }
  }, [open])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowRight') onStep(1)
    else if (e.key === 'ArrowLeft') onStep(-1)
    else if (e.key === 'Tab') {
      // Keep focus inside the dialog.
      const f = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  const t = p ? splitTitle(p.title) : null

  return (
    <AnimatePresence>
      {p && t && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" data-lenis-prevent onKeyDown={onKeyDown}>
          <motion.div
            className="absolute inset-0 bg-ink/30 backdrop-blur-[3px] dark:bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-title"
            className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-xl border border-grid bg-sheet shadow-[0_30px_80px_-30px_var(--shadow)] sm:rounded-xl"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98, transition: { duration: 0.18 } }}
            transition={{ duration: 0.4, ease }}
          >
            <div className="flex items-center justify-between gap-3 border-b border-grid px-5 py-3">
              <p className="font-mono text-[12px] text-ink-soft tabular-nums">
                {String(p.n).padStart(2, '0')} / {String(all.length).padStart(2, '0')} · {p.era}
              </p>
              <div className="flex items-center gap-1">
                {([-1, 1] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onStep(d)}
                    aria-label={d < 0 ? 'Previous project' : 'Next project'}
                    className="group/link grid size-8 cursor-pointer place-items-center rounded-md text-ink-soft transition-colors hover:bg-grid-soft hover:text-ink"
                  >
                    <Arrow dir={d < 0 ? 'left' : 'right'} />
                  </button>
                ))}
                <button
                  ref={close}
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="grid size-8 cursor-pointer place-items-center rounded-md text-ink-soft transition-colors hover:bg-grid-soft hover:text-ink"
                >
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                    <path d="M3 3l6 6M9 3l-6 6" />
                  </svg>
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={p.title}
                className="overflow-y-auto overscroll-contain px-5 pt-5 pb-7 sm:px-7"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease }}
              >
                <div className="group">
                  <Shot p={p} eager />
                </div>
                {p.gallery && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {p.gallery.map((g) => (
                      <figure key={g.src}>
                        <img src={g.src} alt={g.alt} loading="lazy" className="aspect-[16/10] w-full rounded-md border border-grid object-cover object-top" />
                        <figcaption className="mt-1.5 text-[13px] text-ink-soft">{g.alt}</figcaption>
                      </figure>
                    ))}
                  </div>
                )}
                <h3 id="project-title" className="mt-6 font-display text-[clamp(1.5rem,3vw,1.9rem)] leading-tight font-semibold tracking-[-0.02em]">
                  {t.name}
                </h3>
                {t.tagline && <p className="mt-1 text-ink-soft">{t.tagline}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Links p={p} size="md" />
                </div>
                {p.metrics && (
                  <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border border-grid bg-grid sm:grid-cols-3">
                    {p.metrics.map((m) => (
                      <div key={m.label} className="bg-sheet p-4">
                        <dt className="sr-only">{m.label}</dt>
                        <dd className="font-display text-[1.6rem] leading-none font-semibold tracking-[-0.02em] text-cobalt tabular-nums">{m.value}</dd>
                        <dd className="mt-1.5 text-[13px] leading-snug text-ink-soft">{m.label}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="mt-6 max-w-[68ch] leading-relaxed">{p.body}</p>
                <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
                  {p.tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-grid-soft px-2.5 py-0.5 font-mono text-[12px] text-ink-soft">
                      {tag}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}


// ---------- Scroll-driven gallery ----------
//
// On wide screens the gallery pins to the viewport and the page's vertical scroll slides the
// cards sideways. Each card tilts toward the centre, grows as it arrives there, and its
// screenshot drifts inside the frame. Phones and reduced motion get a plain swipe row.

const GAP = 28

type Geometry = { vw: number; pad: number; step: number; cardW: number }

function usePinned() {
  const query = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'
  const [pinned, setPinned] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setPinned(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return pinned
}

export function ProjectFilters({ filter, onChange }: { filter: string; onChange: (c: string) => void }) {
  return (
    <LayoutGroup id="project-filters">
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const count = c === 'All' ? all.length : all.filter((p) => p.categories.includes(c)).length
          const on = filter === c
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(c)}
              className={`relative cursor-pointer rounded-full border px-3.5 py-1.5 text-[14px] transition-colors ${
                on ? 'border-cobalt text-sheet' : 'border-grid text-ink-soft hover:border-ink-soft hover:text-ink'
              }`}
            >
              {on && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-cobalt" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <span className="relative">
                {c} <span className={on ? 'opacity-75' : 'opacity-60'}>{count}</span>
              </span>
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}

function Card({
  p,
  i,
  x,
  geo,
  pinned,
  onOpen,
  onFocus,
}: {
  p: Item
  i: number
  x: MotionValue<number>
  geo: MotionValue<Geometry>
  pinned: boolean
  onOpen: () => void
  onFocus: () => void
}) {
  const { name, tagline } = splitTitle(p.title)
  const index = useMotionValue(i)
  useEffect(() => index.set(i), [index, i])
  // Distance of this card's centre from the viewport centre, in viewport widths.
  const d = useTransform([x, geo, index] as MotionValue[], ([xv, g, n]) => {
    const { vw, pad, step, cardW } = g as Geometry
    return (pad + (n as number) * step + cardW / 2 + (xv as number) - vw / 2) / vw
  })
  const rotateY = useTransform(d, [-0.9, 0, 0.9], [18, 0, -18])
  const scale = useTransform(d, [-0.9, 0, 0.9], [0.86, 1, 0.86])
  const dim = useTransform(d, (v) => Math.min(Math.abs(v) * 0.8, 0.5))
  const imgX = useTransform(d, [-1, 1], ['5%', '-5%'])

  return (
    <motion.article
      data-card
      onFocusCapture={onFocus}
      onPointerMove={spotlight}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: Math.min(i, 4) * 0.05, ease }}
      style={pinned ? { rotateY, scale } : undefined}
      className={`spotlight group relative flex shrink-0 flex-col rounded-xl border border-grid bg-sheet p-3 ${
        pinned ? 'h-[min(72vh,44rem)] w-[clamp(21rem,38vw,34rem)]' : 'w-[min(84vw,23rem)] snap-center'
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        tabIndex={-1}
        aria-label={`Open details for ${name}`}
        className={`relative block cursor-pointer overflow-hidden rounded-lg border border-grid bg-paper text-left ${pinned ? 'min-h-0 flex-1' : 'aspect-[16/10]'}`}
      >
        {p.image ? (
          <motion.img
            src={p.image}
            alt={`Screenshot of ${name}`}
            loading={i < 2 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            style={pinned ? { x: imgX } : undefined}
            className="absolute inset-0 size-full scale-[1.1] object-cover object-top transition-[scale] duration-700 group-hover:scale-[1.16]"
          />
        ) : (
          <div className="absolute inset-0">
            <ProjectCover kind={p.cover ?? 'chart'} />
          </div>
        )}
        <span className="absolute top-2.5 left-2.5 rounded-full bg-sheet/90 px-2 py-0.5 font-mono text-[10.5px] text-ink-soft backdrop-blur">
          {p.live ? host(p.live) : 'prototype'}
        </span>
        <span className="absolute right-2.5 bottom-2.5 inline-flex translate-y-2 items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[12px] font-medium text-paper opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Open
          <Arrow dir="right" />
        </span>
      </button>

      <div className="px-2 pt-4 pb-1">
        <p className="flex items-center justify-between gap-3 font-mono text-[11.5px] text-ink-soft">
          <span>{p.era}</span>
          <span className="tabular-nums">{String(p.n).padStart(2, '0')}</span>
        </p>
        <h3 className="mt-1 font-display text-[clamp(1.2rem,1.7vw,1.5rem)] leading-tight font-semibold tracking-[-0.02em] transition-colors duration-300 group-hover:text-cobalt">
          {name}
          {tagline && <span className="font-normal text-ink-soft"> · {tagline}</span>}
        </h3>
        <p className="mt-2 line-clamp-3 text-[14.5px] leading-relaxed text-ink-soft">{p.pitch ?? p.body}</p>
        {p.metrics && (
          <dl className="mt-3 flex flex-wrap items-start gap-x-5 gap-y-2">
            {p.metrics.slice(0, 3).map((m) => (
              <div key={m.label} className="flex items-baseline gap-1.5">
                <dt className="sr-only">{m.label}</dt>
                <dd className="font-display text-[1.05rem] font-semibold text-cobalt tabular-nums">{m.value}</dd>
                <dd className="max-w-[18ch] text-[12px] leading-tight text-ink-soft">{m.label}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Links p={p} />
          <button type="button" onClick={onOpen} className="group/link ml-auto inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-cobalt">
            {hasMore(p) ? 'Full story' : 'Details'}
            <Arrow dir="right" />
            <span className="sr-only">: {name}</span>
          </button>
        </div>
      </div>

      {/* Cards away from the centre sink into the page. */}
      {pinned && <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 rounded-xl bg-paper" />}
    </motion.article>
  )
}

export function ProjectGallery({ filter }: { filter: string }) {
  const shown = useMemo(() => (filter === 'All' ? all : all.filter((p) => p.categories.includes(filter))), [filter])
  const pinned = usePinned()
  const reduce = useReducedMotion()
  const outer = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)
  const [pad, setPad] = useState(0)
  const [active, setActive] = useState(0)
  const [openTitle, setOpenTitle] = useState<string | null>(null)

  const geo = useMotionValue<Geometry>({ vw: 1, pad: 0, step: 1, cardW: 1 })
  const dist = useMotionValue(0)
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] })
  const rawX = useTransform([scrollYProgress, dist] as MotionValue[], ([p, d]) => -(p as number) * (d as number))
  const x = useSpring(rawX, { stiffness: 160, damping: 32, mass: 0.35 })
  const hintFade = useTransform(scrollYProgress, [0, 0.06], [1, 0])

  const measure = useCallback(() => {
    const s = stage.current
    const t = track.current
    const card = t?.querySelector<HTMLElement>('[data-card]')
    if (!s || !t || !card) return
    const vw = s.clientWidth
    const cardW = card.offsetWidth
    const p = pinned ? Math.max((vw - cardW) / 2, 20) : 0
    geo.set({ vw, pad: p, step: cardW + GAP, cardW })
    setPad(p)
    // Padding centres the first and last cards, so moving from first to last is (n - 1) steps.
    // Computed rather than read from scrollWidth, which lags behind the padding set just above.
    const n = t.querySelectorAll('[data-card]').length
    const d = pinned ? Math.max((n - 1) * (cardW + GAP), 0) : 0
    dist.set(d)
    setDistance(d)
  }, [pinned, geo, dist])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    if (stage.current) ro.observe(stage.current)
    if (track.current) ro.observe(track.current)
    return () => ro.disconnect()
  }, [measure, shown])

  useMotionValueEvent(x, 'change', (v) => {
    const { step } = geo.get()
    setActive(Math.min(Math.max(Math.round(-v / step), 0), shown.length - 1))
  })

  const outerTop = () => (outer.current ? outer.current.getBoundingClientRect().top + window.scrollY : 0)

  /** Bring card i to the centre: by page scroll when pinned, by row scroll otherwise. */
  const goTo = useCallback(
    (i: number, immediate = false) => {
      const { step } = geo.get()
      if (pinned) scrollToY(outerTop() + Math.min(i * step, dist.get()), immediate || !!reduce)
      else track.current?.querySelectorAll<HTMLElement>('[data-card]')[i]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce || immediate ? 'auto' : 'smooth' })
    },
    [pinned, geo, dist, reduce],
  )

  // A new filter starts the row again from the first card.
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (pinned && window.scrollY > outerTop()) scrollToY(outerTop(), true)
    if (!pinned) track.current?.scrollTo({ left: 0 })
  }, [filter, pinned])

  const openIdx = shown.findIndex((p) => p.title === openTitle)
  const step = (dir: 1 | -1) => {
    if (openIdx < 0) return
    const next = (openIdx + dir + shown.length) % shown.length
    setOpenTitle(shown[next].title)
    goTo(next, true)
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    goTo(Math.min(Math.max(active + (e.key === 'ArrowRight' ? 1 : -1), 0), shown.length - 1))
  }

  const current = shown[active]

  return (
    <div ref={outer} className="relative left-1/2 mt-10 w-screen -translate-x-1/2 md:mt-4" style={pinned ? { height: `calc(100vh + ${distance}px)` } : undefined}>
      <div
        ref={stage}
        onKeyDown={onKey}
        // Focus moving to an off-screen card must not scroll this clipped box sideways.
        onScroll={(e) => (e.currentTarget.scrollLeft = 0)}
        className={`w-full ${pinned ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden [perspective:1800px]' : ''}`}
      >
        {pinned && (
          <>
            {/* The current project's number, huge and hollow, behind the cards. */}
            <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={current?.n}
                  initial={{ opacity: 0, y: 60 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -60 }}
                  transition={{ duration: 0.5, ease }}
                  className="font-display text-[min(42vw,34rem)] leading-none font-bold tracking-[-0.06em] text-transparent tabular-nums [-webkit-text-stroke:2px_color-mix(in_srgb,var(--cobalt)_22%,transparent)]"
                >
                  {String(current?.n ?? 1).padStart(2, '0')}
                </motion.span>
              </AnimatePresence>
            </div>
            <motion.p
              aria-hidden
              style={{ opacity: hintFade }}
              className="pointer-events-none absolute top-[12vh] left-1/2 flex -translate-x-1/2 items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-ink-soft uppercase"
            >
              <span className="flex h-7 w-[18px] justify-center rounded-full border border-current pt-1.5">
                <span className="scroll-dot size-1 rounded-full bg-current" />
              </span>
              Scroll to explore
            </motion.p>
          </>
        )}

        <motion.div
          ref={track}
          role="list"
          aria-label="Projects"
          style={pinned ? { x, paddingInline: pad } : undefined}
          className={`relative flex items-center [transform-style:preserve-3d] ${
            pinned ? 'w-max' : 'snap-x snap-mandatory gap-3 overflow-x-auto px-5 pt-1 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
          }`}
        >
          {shown.map((p, i) => (
              <div role="listitem" key={`${filter}-${p.title}`} className="flex shrink-0" style={pinned ? { marginRight: i === shown.length - 1 ? 0 : GAP } : undefined}>
                <Card p={p} i={i} x={x} geo={geo} pinned={pinned} onOpen={() => setOpenTitle(p.title)} onFocus={() => i !== active && goTo(i)} />
              </div>
          ))}
        </motion.div>

        <div className={`mx-auto mt-6 flex w-full max-w-6xl items-center gap-4 px-5 md:px-8 md:pr-24 xl:pr-8 ${pinned ? 'absolute inset-x-0 bottom-[5vh]' : ''}`}>
          <p className="min-w-0 flex-1 truncate font-mono text-[12px] text-ink-soft" aria-live="polite">
            <span className="text-cobalt tabular-nums">
              {String(active + 1).padStart(2, '0')} / {String(shown.length).padStart(2, '0')}
            </span>{' '}
            · {current ? splitTitle(current.title).name : ''}
          </p>
          {pinned && (
            <div className="hidden h-0.5 w-40 overflow-hidden rounded-full bg-grid sm:block" aria-hidden>
              <motion.div className="h-full origin-left bg-cobalt" style={{ scaleX: scrollYProgress }} />
            </div>
          )}
          <div className="flex gap-2">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                disabled={dir < 0 ? active === 0 : active === shown.length - 1}
                onClick={() => goTo(active + dir)}
                className="group/link grid size-9 cursor-pointer place-items-center rounded-full border border-grid bg-sheet text-ink transition-[color,border-color,opacity] hover:border-cobalt hover:text-cobalt disabled:cursor-default disabled:opacity-35 disabled:hover:border-grid disabled:hover:text-ink"
              >
                <Arrow dir={dir < 0 ? 'left' : 'right'} />
                <span className="sr-only">{dir < 0 ? 'Previous project' : 'Next project'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <Detail p={openIdx >= 0 ? shown[openIdx] : null} onClose={() => setOpenTitle(null)} onStep={step} />
    </div>
  )
}
