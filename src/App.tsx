import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type Variants } from 'motion/react'
import { CommandPalette } from './CommandPalette'
import { CountUp } from './CountUp'
import { CursorGlow, HeroBackdrop, Magnetic, Marquee, Reveal, Rotator, SplitText, ease, spotlight } from './fx'
import { MappingGrid } from './MappingGrid'
import { PipelineExplorer } from './PipelineExplorer'
import { ProjectFilters, ProjectGallery } from './Projects'
import { scrollToId } from './scroll'
import { toggleTheme, useTheme } from './theme'
import { useCopy } from './Toast'
import { caseStudy, caseStudyFacts, contact, sectionIntros, strengths, education, fixes, profile, recognition, roles, skills, stats } from './content'

const nav = [
  { id: 'experience', label: 'Experience' },
  { id: 'case-study', label: 'Case study' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]
const spyIds = ['strengths', 'experience', 'case-study', 'fixes', 'projects', 'skills', 'education', 'contact']
// Sections that belong under a nav item for highlighting.
const navFor: Record<string, string> = { strengths: 'experience', fixes: 'case-study', skills: 'projects', education: 'projects' }


function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const seen = new Map<string, boolean>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting))
        setActive(spyIds.find((id) => seen.get(id)) ?? '')
      },
      { rootMargin: '-35% 0px -60% 0px' },
    )
    spyIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])
  return navFor[active] ?? active
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

function Section({
  id,
  index,
  title,
  intro,
  children,
  after,
}: {
  id: string
  index: string
  title: string
  intro?: ReactNode
  children: ReactNode
  /** Full-width content below the two-column header, outside the reveal animation. */
  after?: ReactNode
}) {
  return (
    <section id={id} className="relative scroll-mt-20 py-16 md:py-24">
      <motion.div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px origin-left bg-grid"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 1.2, ease }}
      />
      <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal y={10}>
            <p className="flex items-center gap-3 font-mono text-[13px] text-cobalt">
              <span>{index}</span>
              <span className="h-px w-8 bg-cobalt/50" aria-hidden />
            </p>
          </Reveal>
          <h2 className="mt-3 text-[1.75rem] leading-tight font-semibold tracking-[-0.02em]">
            <SplitText text={title} inView stagger={0.06} />
          </h2>
          {intro && (
            <Reveal delay={0.15} className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-ink-soft">
              {intro}
            </Reveal>
          )}
        </div>
        <Reveal delay={0.1} className="min-w-0">
          {children}
        </Reveal>
      </div>
      {after}
    </section>
  )
}

function ThemeButton() {
  const theme = useTheme()
  return (
    <button
      type="button"
      onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="grid size-9 cursor-pointer place-items-center rounded-md text-ink-soft transition-colors hover:bg-grid-soft hover:text-ink"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={theme}
          viewBox="0 0 20 20"
          className="size-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.25, ease }}
          aria-hidden
        >
          {theme === 'dark' ? (
            <>
              <circle cx="10" cy="10" r="3.5" />
              <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4" />
            </>
          ) : (
            <path d="M16.5 12.2A6.8 6.8 0 0 1 7.8 3.5a6.8 6.8 0 1 0 8.7 8.7z" />
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  )
}

function Role({ role, defaultOpen, current, index }: { role: (typeof roles)[number]; defaultOpen: boolean; current: boolean; index: number }) {
  const [open, setOpen] = useState(defaultOpen)
  const reduce = useReducedMotion()
  const hasMore = role.points.length > 0
  const panelId = `role-${role.title.replace(/\W+/g, '-').toLowerCase()}`

  return (
    <motion.li
      className="relative pb-10 pl-8 last:pb-0"
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: index * 0.05, ease }}
    >
      <span aria-hidden className="absolute top-[0.45rem] -left-[6px] flex size-[11px]">
        {current && <span className="absolute inset-0 animate-ping rounded-full bg-cobalt opacity-50 motion-reduce:hidden" />}
        <span className={`relative size-[11px] rounded-full border-2 ${current ? 'border-cobalt bg-cobalt' : 'border-grid bg-paper'}`} />
      </span>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-[1.3rem] font-semibold tracking-[-0.015em]">
          {role.title}, <span className="font-normal">{role.org}</span>
        </h3>
        <p className="font-mono text-[13px] text-ink-soft tabular-nums">{role.period}</p>
      </div>
      <p className="mt-2 max-w-[68ch] leading-relaxed text-ink-soft">{role.summary}</p>
      {hasMore && (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(!open)}
            className="group mt-3 inline-flex cursor-pointer items-center gap-1.5 text-[15px] font-medium text-cobalt"
          >
            <span className="bg-gradient-to-r from-cobalt to-cobalt bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-300 group-hover:bg-[length:100%_1px]">
              {open ? 'Hide highlights' : `Show ${role.points.length} highlights`}
            </span>
            <motion.svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" animate={{ rotate: open ? 180 : 0 }} aria-hidden>
              <path d="M2.5 4.5 6 8l3.5-3.5" />
            </motion.svg>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={panelId}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.35, ease }}
                className="overflow-hidden"
              >
                <motion.ul
                  className="dash-list max-w-[70ch] space-y-2.5 pt-4 leading-relaxed"
                  initial="hidden"
                  animate="show"
                  variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
                >
                  {role.points.map((p) => (
                    <motion.li key={p} variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease } } }}>
                      {p}
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.li>
  )
}

/** The experience list, with a cobalt line that draws down as you scroll. */
function Timeline() {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 })
  return (
    <ol ref={ref} className="relative border-l border-grid">
      <motion.span aria-hidden className="absolute top-0 -left-px h-full w-px origin-top bg-cobalt" style={{ scaleY }} />
      {roles.map((r, i) => (
        <Role key={r.title} role={r} index={i} defaultOpen={i === 0} current={i === 0} />
      ))}
    </ol>
  )
}

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } }
const pop: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease } },
}

const icons = {
  linkedin:
    'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z',
  github:
    'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3',
}

/** Resume button plus LinkedIn and GitHub icons: what a recruiter reaches for first. */
function ProfileLinks() {
  return (
    <div className="flex items-center gap-2">
      <a
        href={profile.resume}
        target="_blank"
        rel="noreferrer"
        className="group inline-flex items-center gap-2 rounded-sm border border-grid bg-sheet/80 px-4 py-2.5 font-medium text-ink backdrop-blur transition-colors hover:border-cobalt hover:text-cobalt"
      >
        Resume
        <svg viewBox="0 0 16 16" className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
        </svg>
      </a>
      {(['linkedin', 'github'] as const).map((k) => (
        <Magnetic key={k} strength={0.35}>
          <a
            href={profile[k]}
            target="_blank"
            rel="noreferrer"
            aria-label={k === 'linkedin' ? 'LinkedIn' : 'GitHub'}
            title={k === 'linkedin' ? 'LinkedIn' : 'GitHub'}
            className="grid size-[42px] place-items-center rounded-sm border border-grid bg-sheet/80 text-ink-soft backdrop-blur transition-colors hover:border-cobalt hover:text-cobalt"
          >
            <svg viewBox="0 0 24 24" className="size-[17px]" fill="currentColor" aria-hidden>
              <path d={icons[k]} />
            </svg>
          </a>
        </Magnetic>
      ))}
    </div>
  )
}

/** Copy icon that turns into a check for a moment after copying. */
function CopyIcon({ done }: { done: boolean }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.svg
        key={done ? 'done' : 'copy'}
        viewBox="0 0 16 16"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={done ? 2 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.4, opacity: 0 }}
        transition={{ duration: 0.18 }}
        aria-hidden
      >
        {done ? (
          <motion.path d="M3 8.5l3 3 7-7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
        ) : (
          <>
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
            <path d="M10.5 3.5v-1h-8v8h1" />
          </>
        )}
      </motion.svg>
    </AnimatePresence>
  )
}

/** Local time in India (IST), so visitors in other time zones know when I'm around. */
function LocalTime() {
  const fmt = () => new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 20_000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="tabular-nums">
      {time} <span className="text-ink-soft/70">IST</span>
    </span>
  )
}

/** A candid photo pinned over the corner of the hero demo like a print: drops in, tilts with the cursor. */
function DeskPhoto({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion()
  const rx = useSpring(0, { stiffness: 200, damping: 20 })
  const ry = useSpring(0, { stiffness: 200, damping: 20 })

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 18)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 18)
  }
  const onLeave = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.figure
      className={`[perspective:900px] ${className}`}
      initial={{ opacity: 0, y: -30, rotate: -12, scale: 1.1 }}
      animate={{ opacity: 1, y: 0, rotate: 3, scale: 1 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 170, damping: 15 }}
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry }}
        whileHover={{ scale: 1.05, rotate: -3 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="group relative h-full rounded-[3px] border border-grid bg-sheet p-[0.05em] shadow-[0_20px_40px_-18px_var(--shadow)]"
      >
        <span aria-hidden className="absolute -top-[0.09em] left-1/2 h-[0.2em] w-[0.6em] -translate-x-1/2 -rotate-3 bg-cobalt-wash/90 shadow-sm backdrop-blur-sm" />
        <img
          src="./me-at-desk.jpg"
          alt="Jeevan at a desk, typing on a laptop beside a monitor full of code"
          width={840}
          height={860}
          decoding="async"
          className="aspect-[84/86] h-full w-auto rounded-[2px] object-cover grayscale-[25%] transition duration-700 group-hover:grayscale-0"
        />
      </motion.div>
    </motion.figure>
  )
}

function BackToTop({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed right-5 bottom-5 z-40 md:right-8 md:bottom-8"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        >
          <Magnetic strength={0.4}>
            <button
              type="button"
              onClick={() => scrollToId('top')}
              aria-label="Back to top"
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-grid bg-sheet/90 text-ink shadow-[0_12px_30px_-12px_var(--shadow)] backdrop-blur transition-colors hover:border-cobalt hover:text-cobalt"
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
              </svg>
            </button>
          </Magnetic>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [projectFilter, setProjectFilter] = useState('All')
  const [headerHidden, setHeaderHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const active = useActiveSection()
  const copy = useCopy()
  const { scrollY, scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 })

  // Tuck the header away while reading down; bring it back on any upward scroll.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHeaderHidden(y > prev && y > 240)
    setScrolled(y > 900)
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const [copied, setCopied] = useState(false)
  const copyEmail = async () => {
    await copy(profile.email, 'Email address copied', `mailto:${profile.email}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  // Hero drifts up and fades as it leaves, so the page feels layered.
  const heroRef = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: heroOut } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroTextY = useTransform(heroOut, [0, 1], [0, -90])
  const heroGridY = useTransform(heroOut, [0, 1], [0, 50])
  const heroFade = useTransform(heroOut, [0, 0.8], [1, 0.15])
  const cueFade = useTransform(heroOut, [0, 0.12], [1, 0])
  const stack = skills.flatMap((s) => s.items)

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-sheet focus:px-3 focus:py-2">
        Skip to content
      </a>

      <CursorGlow />
      <motion.div aria-hidden className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-cobalt to-mint" style={{ scaleX: progress }} />

      <motion.header
        className="sticky top-0 z-40 border-b border-grid/70 bg-paper/75 backdrop-blur-md"
        animate={{ y: headerHidden && !paletteOpen ? '-100%' : '0%' }}
        transition={{ duration: 0.35, ease }}
        onFocusCapture={() => setHeaderHidden(false)}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              scrollToId('top')
            }}
            className="group flex items-center gap-2.5 font-display text-[17px] font-semibold tracking-[-0.01em]"
          >
            <span
              aria-hidden
              className="grid size-7 place-items-center rounded-md bg-ink font-mono text-[12px] font-medium text-paper transition-all duration-300 group-hover:rotate-[-8deg] group-hover:bg-cobalt"
            >
              JA
            </span>
            {profile.name}
          </a>
          <nav aria-label="Sections" className="hidden items-center gap-1 text-[15px] md:flex">
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={active === n.id ? 'location' : undefined}
                className={`relative rounded-md px-3 py-1.5 transition-colors ${active === n.id ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
              >
                {active === n.id && (
                  <motion.span layoutId="nav-active" className="absolute inset-0 rounded-md bg-grid-soft" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
                )}
                <span className="relative">{n.label}</span>
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hidden cursor-pointer items-center gap-2 rounded-md border border-grid bg-sheet px-2.5 py-1.5 text-[14px] text-ink-soft transition-colors hover:border-ink-soft hover:text-ink md:flex"
            >
              Search <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
            </button>
            <ThemeButton />
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open menu"
              className="grid size-9 cursor-pointer place-items-center rounded-md text-ink hover:bg-grid-soft md:hidden"
            >
              <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />
              </svg>
            </button>
          </div>
        </div>
      </motion.header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <BackToTop show={scrolled} />

      <main id="main" className="mx-auto max-w-6xl px-5 md:px-8">
        <section ref={heroRef} id="top" className="relative isolate grid items-center gap-12 pt-14 pb-16 md:pt-20 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:pb-24 [&>*]:min-w-0">
          <HeroBackdrop />
          <motion.div style={reduce ? undefined : { y: heroTextY, opacity: heroFade }}>
            <Reveal onLoad y={12}>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-ink-soft">
                <span className="inline-flex items-center gap-2 rounded-full border border-grid bg-sheet/70 px-3 py-1 whitespace-nowrap backdrop-blur">
                  <span className="relative flex size-2" aria-hidden>
                    <span className="absolute inset-0 animate-ping rounded-full bg-mint opacity-60 motion-reduce:hidden" />
                    <span className="relative size-2 rounded-full bg-mint" />
                  </span>
                  {profile.status || profile.role}
                </span>
                <span>{profile.location}</span>
              </p>
            </Reveal>
            {/* Name and photo share one row; the photo is sized in em so it always spans both name lines. */}
            <div className="mt-5 flex items-center gap-[0.32em] text-[clamp(3rem,8vw,5.75rem)]">
            <h1 className="leading-[0.92] font-bold tracking-[-0.045em] [font-stretch:85%]">
              <span className="block">
                <SplitText text="Jeevan" by="char" stagger={0.045} delay={0.15} />
              </span>
              <span className="block">
                <SplitText text="Allu" by="char" stagger={0.045} delay={0.4} />
                <motion.span
                  aria-hidden
                  className="inline-block text-cobalt"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.75, type: 'spring', stiffness: 400, damping: 14 }}
                >
                  .
                </motion.span>
              </span>
            </h1>
            <DeskPhoto className="h-[1.84em] shrink-0" />
            </div>
            <Reveal onLoad delay={0.55} y={10}>
              <p className="mt-5 font-mono text-[14px] text-ink-soft">
                Currently building <Rotator words={profile.building} />
              </p>
            </Reveal>
            <p className="mt-5 max-w-[30ch] font-display text-[clamp(1.3rem,2.4vw,1.65rem)] leading-snug font-medium tracking-[-0.015em]">
              <SplitText text={profile.headline} delay={0.65} stagger={0.025} highlight={profile.headlineHighlight} />
            </p>
            <Reveal onLoad delay={0.95}>
              <p className="mt-5 max-w-[58ch] text-[16px] leading-relaxed text-ink-soft">{profile.intro}</p>
            </Reveal>
            <Reveal onLoad delay={1.1}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
                <Magnetic>
                  <div className="flex shadow-[0_12px_30px_-14px_var(--cobalt)]">
                    <a
                      href={`mailto:${profile.email}`}
                      className="group relative overflow-hidden rounded-l-sm bg-ink px-4 py-2.5 font-medium text-paper transition-colors hover:bg-cobalt"
                    >
                      <span className="relative z-10">Email me</span>
                      <span aria-hidden className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label="Copy email address"
                      title="Copy email address"
                      className="grid cursor-pointer place-items-center rounded-r-sm border-l border-paper/25 bg-ink px-3 text-paper transition-colors hover:bg-cobalt"
                    >
                      <CopyIcon done={copied} />
                    </button>
                  </div>
                </Magnetic>
                <ProfileLinks />
              </div>
            </Reveal>
          </motion.div>
          <motion.div className="relative [perspective:1400px]" style={reduce ? undefined : { y: heroGridY }}>
            <div aria-hidden className="absolute inset-x-0 -inset-y-8 -z-10 rounded-[2rem] bg-cobalt/10 blur-3xl sm:-inset-8" />
            <motion.div
              initial={{ opacity: 0, y: 48, rotateX: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.35, ease }}
              style={{ transformOrigin: '50% 100%' }}
            >
              <MappingGrid />
            </motion.div>

          </motion.div>
          <motion.button
            type="button"
            onClick={() => scrollToId('experience')}
            style={{ opacity: cueFade }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-ink-soft uppercase transition-colors hover:text-cobalt lg:flex"
          >
            <span className="flex h-8 w-5 justify-center rounded-full border border-current pt-1.5" aria-hidden>
              <span className="scroll-dot size-1 rounded-full bg-current" />
            </span>
            Scroll
          </motion.button>
        </section>

        <motion.dl
          className="grid border-t border-grid sm:grid-cols-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-40px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
        >
          {stats.map((s) => (
            <motion.div
              key={s.label}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } }}
              className="group border-grid py-6 not-last:border-b sm:px-6 sm:not-last:border-r sm:not-last:border-b-0 sm:first:pl-0"
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-[2.5rem] leading-none font-semibold tracking-[-0.03em] tabular-nums transition-colors duration-300 group-hover:text-cobalt">
                <CountUp value={s.value} />
              </dd>
              <dd className="mt-2 max-w-[28ch] text-[14px] leading-snug text-ink-soft">{s.label}</dd>
            </motion.div>
          ))}
        </motion.dl>

        <div className="relative left-1/2 w-screen -translate-x-1/2 border-y border-grid bg-sheet/40">
          <h2 className="sr-only">Tools I work with</h2>
          <Marquee items={stack} />
        </div>

        <div className="h-4 md:h-8" />

        <Section id="strengths" index="01" title="What I bring" intro={sectionIntros.strengths}>
          <div className="grid gap-3 sm:grid-cols-2">
            {strengths.map((st, i) => (
              <motion.article
                key={st.title}
                onPointerMove={spotlight}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: (i % 2) * 0.08, ease }}
                className="spotlight group rounded-lg border border-grid bg-sheet p-5"
              >
                <h3 className="flex items-center gap-2.5 font-display text-[1.08rem] font-semibold tracking-[-0.01em]">
                  <span className="grid size-6 place-items-center rounded-md bg-cobalt-wash font-mono text-[11px] text-cobalt transition-colors group-hover:bg-cobalt group-hover:text-sheet">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {st.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-ink-soft">{st.proof}</p>
              </motion.article>
            ))}
          </div>
        </Section>

        <Section id="experience" index="02" title="Experience">
          <Timeline />
        </Section>

        <Section
          id="case-study"
          index="03"
          title="Case study"
          intro={
            <>
              <p>{caseStudy.intro}</p>
              <p className="mt-3">A sample run plays below. Click any step to take over.</p>
            </>
          }
        >
          <p className="font-mono text-[13px] text-ink-soft">{caseStudy.context}</p>
          <h3 className="mt-2 max-w-[24ch] text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.1] font-semibold tracking-[-0.025em]">
            {caseStudy.title}
          </h3>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {[
              { label: 'The problem', body: caseStudy.problem, tone: 'text-amber' },
              { label: 'The approach', body: caseStudy.approach, tone: 'text-mint' },
            ].map((b) => (
              <div key={b.label}>
                <p className={`font-mono text-[12px] tracking-wide uppercase ${b.tone}`}>{b.label}</p>
                <p className="mt-2 leading-relaxed text-ink-soft">{b.body}</p>
              </div>
            ))}
          </div>
          <motion.dl
            className="mt-8 mb-8 grid gap-px overflow-hidden rounded-lg border border-grid bg-grid sm:grid-cols-3"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-40px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
          >
            {caseStudy.outcomes.map((o) => (
              <motion.div
                key={o.label}
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6 } } }}
                className="bg-sheet p-5"
              >
                <dt className="sr-only">{o.label}</dt>
                <dd className="font-display text-[2.2rem] leading-none font-semibold tracking-[-0.03em] text-cobalt tabular-nums">
                  <CountUp value={o.value} />
                </dd>
                <dd className="mt-2 text-[14px] leading-snug text-ink-soft">{o.label}</dd>
              </motion.div>
            ))}
          </motion.dl>
          <PipelineExplorer />
          <h3 className="mt-12 text-[1.2rem] font-semibold tracking-[-0.01em]">Under the hood</h3>
          <ul className="dash-list mt-4 max-w-[70ch] space-y-2.5 leading-relaxed">
            {caseStudyFacts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Section>

        <Section id="fixes" index="04" title="Problems I’ve solved" intro={sectionIntros.fixes}>
          <div className="grid gap-4 sm:grid-cols-2">
            {fixes.map((f, i) => (
              <motion.article
                key={f.problem}
                onPointerMove={spotlight}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: (i % 2) * 0.08, ease }}
                className="spotlight flex flex-col rounded-lg border border-grid bg-sheet p-5"
              >
                <p className="flex items-center gap-2 font-mono text-[12px] tracking-wide text-amber uppercase">
                  <span className="size-1.5 rounded-full bg-amber" aria-hidden />
                  Problem
                </p>
                <h3 className="mt-2 font-display text-[1.08rem] leading-snug font-semibold tracking-[-0.01em]">{f.problem}</h3>
                <div className="mt-4 border-t border-dashed border-grid pt-4">
                  <p className="flex items-center gap-2 font-mono text-[12px] tracking-wide text-mint uppercase">
                    <span className="size-1.5 rounded-full bg-mint" aria-hidden />
                    Fix
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{f.fix}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </Section>

        <Section id="projects" index="05" title="Projects" intro={sectionIntros.projects} after={<ProjectGallery filter={projectFilter} />}>
          <ProjectFilters filter={projectFilter} onChange={setProjectFilter} />
        </Section>

        <Section id="skills" index="06" title="Skills">
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {skills.map((s) => (
              <div key={s.group}>
                <dt className="font-display text-[1.1rem] font-semibold tracking-[-0.01em]">{s.group}</dt>
                <motion.dd
                  className="mt-3 flex flex-wrap gap-2"
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-40px' }}
                  variants={stagger}
                >
                  {s.items.map((it) => (
                    <motion.span
                      key={it}
                      variants={pop}
                      className="cursor-default rounded-md border border-grid bg-sheet px-2.5 py-1 font-mono text-[13px] text-ink-soft transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-cobalt hover:text-cobalt"
                    >
                      {it}
                    </motion.span>
                  ))}
                </motion.dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="education" index="07" title="Education and recognition">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="text-[1.3rem] font-semibold tracking-[-0.015em]">{education.school}</h3>
            <p className="font-mono text-[13px] text-ink-soft tabular-nums">{education.period}</p>
          </div>
          <p className="mt-2 leading-relaxed text-ink-soft">
            {education.degree}. {education.grade}.
          </p>
          <ul className="dash-list mt-8 max-w-[70ch] space-y-2.5 leading-relaxed">
            {recognition.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Section>

        <section id="contact" className="relative isolate scroll-mt-20 border-t border-grid py-20 md:py-32">
          <HeroBackdrop />
          <p className="font-mono text-[13px] text-cobalt">08 — Contact</p>
          <h2 className="mt-4 max-w-[18ch] text-[clamp(2.2rem,5.5vw,4.25rem)] leading-[1] font-bold tracking-[-0.04em]">
            <SplitText text={contact.heading} inView stagger={0.06} highlight={contact.highlight} />
          </h2>
          <Reveal delay={0.3}>
            <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">
              {contact.body}
            </p>
          </Reveal>
          <Reveal delay={0.45}>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Magnetic strength={0.15}>
                <a
                  href={`mailto:${profile.email}`}
                  className="group relative font-display text-[clamp(1.25rem,3.2vw,2rem)] font-semibold tracking-[-0.02em] break-all text-cobalt"
                >
                  {profile.email}
                  <span aria-hidden className="absolute inset-x-0 -bottom-1 h-[2px] origin-left scale-x-[0.25] bg-cobalt transition-transform duration-500 ease-out group-hover:scale-x-100" />
                </a>
              </Magnetic>
              <button
                type="button"
                onClick={copyEmail}
                className="cursor-pointer rounded-md border border-grid bg-sheet px-3 py-1.5 text-[14px] text-ink-soft transition-colors hover:border-ink-soft hover:text-ink"
              >
                <span className="inline-flex items-center gap-2">
                  <CopyIcon done={copied} />
                  {copied ? 'Copied' : 'Copy address'}
                </span>
              </button>
            </div>
            <a
              href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}
              className="group mt-5 inline-flex items-center gap-2.5 font-mono text-[16px] text-ink-soft transition-colors hover:text-cobalt"
            >
              <span className="grid size-8 place-items-center rounded-full border border-grid bg-sheet transition-colors group-hover:border-cobalt" aria-hidden>
                <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-300 group-hover:rotate-12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                  <path d="M5.5 2.5h-2a1 1 0 0 0-1 1.1c.5 5.2 4.7 9.4 9.9 9.9a1 1 0 0 0 1.1-1v-2l-2.6-1-1.3 1.3a7.5 7.5 0 0 1-3.4-3.4L7.5 7.1z" />
                </svg>
              </span>
              <span className="sr-only">Phone: </span>
              {profile.phone}
            </a>
            <div className="mt-8 text-[15px]">
              <ProfileLinks />
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-grid">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 py-6 text-[14px] text-ink-soft md:px-8">
          <p>
            © {new Date().getFullYear()} {profile.name} · Bengaluru &amp; Hyderabad, <LocalTime />
          </p>
          <p className="hidden sm:block">
            Press <kbd>/</kbd> to search this page
          </p>
        </div>
      </footer>
    </>
  )
}
