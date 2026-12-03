import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'

/** Counts a figure like "170+" up from zero the first time it scrolls into view. */
export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\d+)(.*)$/)
  const target = match ? Number(match[1]) : 0
  const suffix = match ? match[2] : ''
  const ok = !!match
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce || !match ? target : 0)

  useEffect(() => {
    if (!inView || reduce || !ok) return
    const controls = animate(0, target, {
      duration: Math.min(1.6, 0.6 + target / 600),
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => setN(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduce, target, ok])

  if (!match) return <span>{value}</span>
  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>
        {n}
        {suffix}
      </span>
    </span>
  )
}
