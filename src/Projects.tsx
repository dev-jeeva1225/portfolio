import { useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { earlier, personal, prototypes } from './content'
import { spotlight } from './fx'

type Project = (typeof prototypes)[number] & { era: string; link?: string; live?: string; demo?: string; demoLabel?: string }

const all: Project[] = [
  ...personal.map((p) => ({ ...p, era: 'Personal project, 2026' })),
  ...prototypes.map((p) => ({ ...p, era: 'Internship prototype, 2025–26' })),
  ...earlier.map((p) => ({ ...p, era: 'University, 2021–25' })),
]
const categories = ['All', ...Array.from(new Set(all.flatMap((p) => p.categories)))]

export function Projects() {
  const [filter, setFilter] = useState('All')
  const shown = filter === 'All' ? all : all.filter((p) => p.categories.includes(filter))

  return (
    <LayoutGroup>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const count = c === 'All' ? all.length : all.filter((p) => p.categories.includes(c)).length
          const on = filter === c
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(c)}
              className={`relative cursor-pointer rounded-full border px-3.5 py-1.5 text-[14px] transition-colors ${
                on ? 'border-cobalt text-sheet' : 'border-grid text-ink-soft hover:border-ink-soft hover:text-ink'
              }`}
            >
              {on && (
                <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-cobalt" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
              )}
              <span className="relative">
                {c} <span className={on ? 'opacity-75' : 'opacity-60'}>{count}</span>
              </span>
            </button>
          )
        })}
      </div>

      <motion.ul layout className="mt-5 grid gap-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((p) => (
            <motion.li
              layout
              key={p.title}
              onPointerMove={spotlight}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="spotlight group grid gap-2 rounded-lg border border-grid bg-sheet p-5 md:grid-cols-[14rem_1fr] md:gap-8 md:p-6"
            >
              <div>
                <p className="font-mono text-[12px] text-ink-soft tabular-nums">{String(all.indexOf(p) + 1).padStart(2, '0')}</p>
                <h3 className="mt-1 font-display text-[1.25rem] leading-snug font-semibold tracking-[-0.015em] transition-colors duration-300 group-hover:text-cobalt">
                  {p.title}
                </h3>
                <p className="mt-1 text-[14px] text-ink-soft">{p.era}</p>
                {(p.live || p.demo || p.link) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {p.live && (
                      <a
                        href={p.live}
                        target="_blank"
                        rel="noreferrer"
                        className="group/link inline-flex items-center gap-1.5 rounded-full bg-cobalt px-3 py-1 text-[13px] font-medium text-sheet transition-opacity hover:opacity-90"
                      >
                        <span className="relative flex size-1.5" aria-hidden>
                          <span className="absolute inset-0 animate-ping rounded-full bg-sheet opacity-70 motion-reduce:hidden" />
                          <span className="relative size-1.5 rounded-full bg-sheet" />
                        </span>
                        Live app
                        <svg viewBox="0 0 12 12" className="size-3 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                          <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" />
                        </svg>
                        <span className="sr-only">: {p.title}</span>
                      </a>
                    )}
                    {p.demo && (
                      <a
                        href={p.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="group/link inline-flex items-center gap-1.5 rounded-full border border-cobalt/40 px-3 py-1 text-[13px] font-medium text-cobalt transition-colors hover:border-cobalt hover:bg-cobalt/5"
                      >
                        {p.demoLabel ?? 'Demo'}
                        <svg viewBox="0 0 12 12" className="size-3 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                          <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" />
                        </svg>
                        <span className="sr-only">: {p.title}</span>
                      </a>
                    )}
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="group/link inline-flex items-center gap-1.5 rounded-full border border-grid px-3 py-1 text-[13px] font-medium text-ink-soft transition-colors hover:border-cobalt hover:text-cobalt"
                      >
                        Code
                        <svg viewBox="0 0 12 12" className="size-3 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                          <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" />
                        </svg>
                        <span className="sr-only">for {p.title} on GitHub</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
              <div>
                <p className="max-w-[64ch] leading-relaxed">{p.body}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                  {p.tags.map((t) => (
                    <li key={t} className="rounded-full bg-grid-soft px-2.5 py-0.5 font-mono text-[12px] text-ink-soft">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  )
}
