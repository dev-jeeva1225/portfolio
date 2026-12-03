import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { caseStudySteps } from './content'

// The four stages of a mapping run, each with a small picture of what that
// stage produces. Visitors step through it like a tab set.

function Parse() {
  const checks = [
    ['bank_statement_march.xlsx', '3 sheets, 1,284 rows'],
    ['Column A', 'Excel serial dates mixed with two text formats'],
    ['Column C', 'Bracketed negatives and ₹ symbols'],
    ['Column D', 'Blank header'],
  ]
  return (
    <ul className="divide-y divide-grid-soft font-mono text-[13px]">
      {checks.map(([k, v], i) => (
        <motion.li
          key={k}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:gap-3"
        >
          <span className="shrink-0 text-ink sm:w-52">{k}</span>
          <span className="text-ink-soft">{v}</span>
        </motion.li>
      ))}
    </ul>
  )
}

function Propose() {
  const spec = `{
  "txn_date":    { "from": "Txn Dt", "type": "date" },
  "description": { "from": "Narration", "type": "text" },
  "amount":      { "from": "Amt (INR)", "type": "decimal" },
  "column_d":    { "from": "D", "passthrough": true }
}`
  return (
    <div className="grid gap-4">
      <pre className="overflow-x-auto rounded-md bg-grid-soft/60 p-4 font-mono text-[12.5px] leading-relaxed text-ink">{spec}</pre>
      <div className="grid gap-2 text-[14px]">
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="max-w-[85%] rounded-md rounded-bl-none bg-grid-soft px-3 py-2 text-ink"
        >
          Some Narration cells start with “=”. Escape them, or reject the row?
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="max-w-[85%] justify-self-end rounded-md rounded-br-none bg-cobalt px-3 py-2 text-sheet"
        >
          Escape them and log it.
        </motion.p>
      </div>
    </div>
  )
}

function Apply() {
  const pairs = [
    ['45291', '2023-12-31'],
    ['03/04/26', '2026-04-03'],
    ['(4,500)', '-4500.00'],
    ['=SUM(C2:C9)', "'=SUM(C2:C9)"],
  ]
  return (
    <div className="grid gap-2 font-mono text-[13px]">
      {pairs.map(([a, b], i) => (
        <div key={a} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <span className="truncate rounded-sm border border-grid px-2.5 py-1.5 text-ink-soft">{a}</span>
          <motion.svg
            viewBox="0 0 24 8"
            className="h-2 w-6 text-cobalt"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <motion.path d="M0 4h22M19 1l3 3-3 3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.1 + i * 0.12, duration: 0.3 }} />
          </motion.svg>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.12 }}
            className={`truncate rounded-sm px-2.5 py-1.5 ${i === 3 ? 'bg-amber-wash text-amber' : 'bg-mint-wash text-mint'}`}
          >
            {b}
          </motion.span>
        </div>
      ))}
      <p className="mt-2 font-sans text-[14px] text-ink-soft">Same spec, same output, every time. No model call on replay.</p>
    </div>
  )
}

function Audit() {
  const rows = [
    ['3', 'description', 'Escaped formula', "=SUM(C2:C9)"],
    ['3', 'amount', 'Bracketed negative', '(4,500)'],
    ['917', 'txn_date', 'Rejected: no valid date', '31/02/26'],
  ]
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[26rem] border-collapse text-left text-[13px]">
        <thead className="text-ink-soft">
          <tr className="border-b border-grid">
            <th className="py-2 pr-3 font-medium">Row</th>
            <th className="py-2 pr-3 font-medium">Column</th>
            <th className="py-2 pr-3 font-medium">Rule</th>
            <th className="py-2 font-medium">Original</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {rows.map((r, i) => (
            <motion.tr
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="border-b border-grid-soft"
            >
              <td className="py-2 pr-3 text-ink-soft tabular-nums">{r[0]}</td>
              <td className="py-2 pr-3 text-ink">{r[1]}</td>
              <td className={`py-2 pr-3 font-sans ${r[2].startsWith('Rejected') ? 'text-amber' : 'text-ink'}`}>{r[2]}</td>
              <td className="py-2 text-ink-soft">{r[3]}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-[14px] text-ink-soft">From the audit workbook written for every run, next to the original file and run history.</p>
    </div>
  )
}

const visuals: ReactNode[] = [<Parse key="p" />, <Propose key="pr" />, <Apply key="a" />, <Audit key="au" />]
const STEP_MS = 6000

export function PipelineExplorer() {
  const [step, setStep] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const mounted = useRef(false)
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root, { amount: 0.4 })
  const reduce = useReducedMotion()
  // Plays through the steps on its own until the visitor takes over.
  const [auto, setAuto] = useState(!reduce)
  const [hover, setHover] = useState(false)
  const playing = auto && inView && !hover

  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => setStep((s) => (s + 1) % caseStudySteps.length), STEP_MS)
    return () => clearTimeout(t)
  }, [playing, step])

  const pick = (i: number) => {
    setAuto(false)
    setStep(i)
  }

  // On narrow screens the tabs scroll sideways; keep the chosen one in view.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    const el = tabs.current[step]
    const strip = el?.parentElement
    if (el && strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' })
    }
  }, [step])

  const go = (i: number) => {
    const n = (i + caseStudySteps.length) % caseStudySteps.length
    pick(n)
    tabs.current[n]?.focus()
  }

  return (
    <div
      ref={root}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
      className="grid overflow-hidden rounded-md border border-grid bg-sheet shadow-[0_24px_60px_-40px_var(--shadow)] md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
    >
      <div
        role="tablist"
        aria-label="Stages of a mapping run"
        aria-orientation="vertical"
        className="relative flex overflow-x-auto border-b border-grid md:flex-col md:overflow-visible md:border-r md:border-b-0"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(step + 1) }
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(step - 1) }
        }}
      >
        {caseStudySteps.map((s, i) => (
          <button
            key={s.title}
            ref={(el) => { tabs.current[i] = el }}
            role="tab"
            id={`mb-tab-${i}`}
            aria-selected={step === i}
            aria-controls="mb-panel"
            tabIndex={step === i ? 0 : -1}
            onClick={() => pick(i)}
            className={`relative min-w-[11rem] shrink-0 cursor-pointer px-5 py-4 text-left transition-colors md:min-w-0 md:border-b md:border-grid-soft md:last:border-b-0 ${
              step === i ? 'text-ink' : 'text-ink-soft hover:bg-grid-soft/50 hover:text-ink'
            }`}
          >
            {step === i && (
              <motion.span
                layoutId="mb-indicator"
                className="absolute inset-x-0 bottom-0 h-0.5 bg-cobalt md:inset-y-0 md:right-auto md:left-0 md:h-auto md:w-0.5"
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              />
            )}
            {step === i && auto && (
              <motion.span
                key={`${step}-${playing}`}
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 origin-left bg-cobalt/40"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: playing ? 1 : 0 }}
                transition={{ duration: playing ? STEP_MS / 1000 : 0.2, ease: 'linear' }}
              />
            )}
            <span className={`block font-mono text-[12px] ${step === i ? 'text-cobalt' : ''}`}>Step {i + 1}</span>
            <span className="mt-0.5 block font-display text-[1.05rem] leading-snug font-semibold tracking-[-0.01em]">{s.title}</span>
          </button>
        ))}
      </div>

      <div id="mb-panel" role="tabpanel" aria-labelledby={`mb-tab-${step}`} className="flex min-h-[25rem] flex-col p-5 md:p-7">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16, filter: 'blur(4px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
            className="flex flex-1 flex-col"
          >
            <p className="max-w-[60ch] leading-relaxed text-ink">{caseStudySteps[step].body}</p>
            <div className="mt-6">{visuals[step]}</div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-6 flex items-center justify-between border-t border-grid-soft pt-4 text-[14px]">
          <button
            type="button"
            onClick={() => pick((step + 3) % 4)}
            disabled={step === 0}
            className="cursor-pointer text-ink-soft transition-colors hover:text-ink disabled:cursor-default disabled:opacity-40"
          >
            Previous
          </button>
          <span className="flex items-center gap-3 text-ink-soft tabular-nums">
            {step + 1} of 4
            {!reduce && (
              <button
                type="button"
                onClick={() => setAuto(!auto)}
                aria-label={auto ? 'Pause the walkthrough' : 'Play the walkthrough'}
                className="grid size-7 cursor-pointer place-items-center rounded-full border border-grid text-ink-soft transition-colors hover:border-cobalt hover:text-cobalt"
              >
                <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden>
                  {auto ? <path d="M3 2h2v8H3zM7 2h2v8H7z" /> : <path d="M3 1.5v9l7.5-4.5z" />}
                </svg>
              </button>
            )}
          </span>
          <button
            type="button"
            onClick={() => pick((step + 1) % 4)}
            className="cursor-pointer font-medium text-cobalt"
          >
            {step === 3 ? 'Start over' : 'Next step'}
          </button>
        </div>
      </div>
    </div>
  )
}
