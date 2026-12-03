import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring, type Variants } from 'motion/react'

// Small motion kit shared by the page. Everything here respects
// prefers-reduced-motion (MotionConfig in main.tsx plus the checks below).

export const ease = [0.2, 0.7, 0.2, 1] as const

/** Fade and rise into place the first time the element scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  onLoad = false,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  /** Animate on mount instead of on scroll. */
  onLoad?: boolean
}) {
  const target = { opacity: 1, y: 0, filter: 'blur(0px)' }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: 'blur(6px)' }}
      {...(onLoad ? { animate: target } : { whileInView: target, viewport: { once: true, margin: '-80px' } })}
      transition={{ duration: 0.8, delay, ease }}
    >
      {children}
    </motion.div>
  )
}

const word: Variants = {
  hidden: { y: '110%', rotate: 4 },
  show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease } },
}

/**
 * Text that rises out of a mask, word by word (or letter by letter).
 * Screen readers get the plain sentence.
 */
export function SplitText({
  text,
  by = 'word',
  delay = 0,
  stagger = 0.05,
  inView = false,
  highlight = [],
  className,
}: {
  text: string
  by?: 'word' | 'char'
  delay?: number
  stagger?: number
  inView?: boolean
  /** Words that get the moving gradient. */
  highlight?: string[]
  className?: string
}) {
  const words = text.split(' ')
  const parent: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }
  const trigger = inView ? { whileInView: 'show', viewport: { once: true, margin: '-60px' } } : { animate: 'show' }

  return (
    <motion.span className={className} initial="hidden" variants={parent} {...trigger}>
      <span className="sr-only">{text}</span>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
          {by === 'char' ? (
            Array.from(w).map((ch, j) => (
              <motion.span key={j} variants={word} className="inline-block will-change-transform">
                {ch}
              </motion.span>
            ))
          ) : (
            <motion.span
              variants={word}
              className={`inline-block will-change-transform ${highlight.includes(w.replace(/[^\w’']/g, '')) ? 'text-shimmer' : ''}`}
            >
              {w}
            </motion.span>
          )}
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  )
}

/** Pulls its child gently toward the pointer. Mouse only. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 })
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 })
  return (
    <motion.span
      ref={ref}
      className={`inline-flex ${className ?? ''}`}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength)
        y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.span>
  )
}

/** Pointer handler for `.spotlight` cards: feeds the cursor position to CSS. */
export function spotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** A soft cobalt light that trails the mouse behind the page content. */
export function CursorGlow() {
  const reduce = useReducedMotion()
  const [on, setOn] = useState(false)
  const size = 640
  const x = useSpring(-size, { stiffness: 90, damping: 22, mass: 0.6 })
  const y = useSpring(-size, { stiffness: 90, damping: 22, mass: 0.6 })

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return
    setOn(true)
    const move = (e: globalThis.PointerEvent) => {
      x.set(e.clientX - size / 2)
      y.set(e.clientY - size / 2)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [reduce, x, y])

  if (!on) return null
  return (
    <motion.div
      aria-hidden
      className="cursor-glow pointer-events-none fixed top-0 left-0 -z-10 rounded-full"
      style={{ x, y, width: size, height: size }}
    />
  )
}

/** Full-bleed spreadsheet grid behind the hero, lit up where the cursor is. */
export function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return
    const move = (e: globalThis.PointerEvent) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [reduce])

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />
      <div className="grid-lines absolute inset-0" />
      <div className="grid-glow absolute inset-0" />
    </div>
  )
}

/** Cycles through short phrases in place. */
export function Rotator({ words, interval = 2600 }: { words: string[]; interval?: number }) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const t = setInterval(() => setI((n) => (n + 1) % words.length), interval)
    return () => clearInterval(t)
  }, [reduce, words.length, interval])

  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <span className="sr-only">{words.join(', ')}</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={words[i]}
          aria-hidden
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.5, ease }}
          className="font-medium whitespace-nowrap text-ink"
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** An endless, hover-to-pause ticker. */
export function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6 pr-6 font-mono text-[14px] whitespace-nowrap text-ink-soft">
          {t}
          <span className="size-1.5 rotate-45 bg-cobalt/60" aria-hidden />
        </li>
      ))}
    </ul>
  )
  return (
    <div className="marquee overflow-hidden py-5">
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
