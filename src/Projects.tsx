import { useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { earlier, prototypes } from './content'
import { spotlight } from './fx'

type Project = (typeof prototypes)[number] & { era: string }

const all: Project[] = [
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
