import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// A re-enactment of what the mapping engine does: a messy bank export becomes a mapped,
// typed dataset. It plays once on load; after that visitors switch views and
// inspect any cell to see which rule changed it.

type Cell = { raw: string; clean: string; rule?: string; flag?: boolean }
type Col = { raw: string; clean: string; type: string; rule: string }

const columns: Col[] = [
  { raw: 'Txn Dt', clean: 'txn_date', type: 'date', rule: 'Matched to txn_date by the model; three date formats found in this column' },
  { raw: 'Narration', clean: 'description', type: 'text', rule: 'Matched to description by the model' },
  { raw: 'Amt (INR)', clean: 'amount', type: 'decimal', rule: 'Matched to amount; Indian digit grouping and currency symbols stripped' },
  { raw: '', clean: 'column_d', type: 'text', rule: 'Blank header, so it is named after its column letter and passed through' },
]

const rows: Cell[][] = [
  [
    { raw: '45291', clean: '2023-12-31', rule: 'Excel serial date number converted to a calendar date' },
    { raw: 'NEFT/ACME CORP', clean: 'NEFT/ACME CORP' },
    { raw: '1,20,000.00', clean: '120000.00', rule: 'Lakh-style grouping removed, kept as a decimal' },
    { raw: 'UTR88410', clean: 'UTR88410' },
  ],
  [
    { raw: '03/04/26', clean: '2026-04-03', rule: 'Day-first date with a two-digit year, read as 3 April 2026' },
    { raw: '=SUM(C2:C9)', clean: "'=SUM(C2:C9)", rule: 'Starts with =, so it is escaped and cannot run as a formula in Excel. Logged in the audit workbook.', flag: true },
    { raw: '(4,500)', clean: '-4500.00', rule: 'Accounting-style brackets read as a negative amount' },
    { raw: 'UTR88412', clean: 'UTR88412' },
  ],
  [
    { raw: '14-Jan-2026', clean: '2026-01-14', rule: 'Month-name date normalised to ISO format' },
    { raw: 'UPI/vendor refund', clean: 'UPI/vendor refund' },
    { raw: '₹ 980', clean: '980.00', rule: 'Rupee symbol stripped, kept as a decimal' },
    { raw: 'UTR88415', clean: 'UTR88415' },
  ],
]

const letters = ['A', 'B', 'C', 'D']
const swap = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 } }

type Focus = { kind: 'col'; c: number } | { kind: 'cell'; r: number; c: number } | null

export function MappingGrid() {
  const reduce = useReducedMotion()
  const [mapped, setMapped] = useState(!!reduce)
  const [animate, setAnimate] = useState(!reduce)
  const [focus, setFocus] = useState<Focus>(null)

  // Play once on load.
  useEffect(() => {
    if (reduce) return
    const t = setTimeout(() => setMapped(true), 2200)
    return () => clearTimeout(t)
  }, [reduce])

  const delayFor = (col: number, row = -1) => (!animate || reduce ? 0 : col * 0.12 + (row + 1) * 0.05)

  const setView = (m: boolean) => {
    setAnimate(true)
    setMapped(m)
  }

  const replay = () => {
    setAnimate(true)
    setMapped(false)
    setTimeout(() => setMapped(true), 700)
  }

  const inspector = (() => {
    if (!focus) return null
    if (focus.kind === 'col') {
      const c = columns[focus.c]
      return { ref: `Column ${letters[focus.c]}`, from: c.raw || '(blank)', to: `${c.clean} (${c.type})`, rule: c.rule, flag: false }
    }
    const cell = rows[focus.r][focus.c]
    return {
      ref: `${letters[focus.c]}${focus.r + 2}`,
      from: cell.raw,
      to: cell.clean,
      rule: cell.rule ?? 'Already clean, passed through unchanged',
      flag: !!cell.flag,
    }
  })()

  const isFocused = (r: number | null, c: number) =>
    !!focus && ((focus.kind === 'col' && focus.c === c && r === null) || (focus.kind === 'cell' && focus.r === r && focus.c === c))

  const inspectProps = (f: Exclude<Focus, null>) => ({
    tabIndex: 0,
    onMouseEnter: () => setFocus(f),
    onFocus: () => setFocus(f),
    onClick: () => setFocus(f),
  })

  return (
    <figure className="w-full min-w-0">
      <div
        className="overflow-hidden rounded-md border border-grid bg-sheet shadow-[0_1px_0_var(--grid),0_24px_48px_-28px_var(--shadow)]"
        onMouseLeave={() => setFocus(null)}
      >
        <div className="flex items-center justify-between gap-3 border-b border-grid bg-grid-soft/60 px-3 py-2">
          <span className="truncate font-mono text-[13px] text-ink-soft">
            {mapped ? 'transactions (mapped)' : 'bank_statement_march.xlsx'}
          </span>
          <div role="group" aria-label="View" className="relative flex shrink-0 rounded-[5px] border border-grid bg-sheet p-0.5 text-[13px]">
            {[
              { label: 'Original', value: false },
              { label: 'Mapped', value: true },
            ].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={mapped === o.value}
                onClick={() => setView(o.value)}
                className={`relative cursor-pointer rounded-[3px] px-2.5 py-1 transition-colors ${
                  mapped === o.value ? 'text-sheet' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {mapped === o.value && (
                  <motion.span
                    layoutId="grid-view"
                    className={`absolute inset-0 rounded-[3px] ${o.value ? 'bg-cobalt' : 'bg-ink-soft'}`}
                    transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                  />
                )}
                <span className="relative">{o.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[31rem] table-fixed border-collapse font-mono text-[13px] leading-tight">
            <caption className="sr-only">
              A bank export with an Excel serial date, a formula, bracketed negatives and a blank header, shown before
              and after mapping to a typed schema. Focus a cell to hear the rule applied to it.
            </caption>
            <colgroup>
              <col className="w-8" />
              <col className="w-[24%]" />
              <col className="w-[30%]" />
              <col className="w-[22%]" />
              <col />
            </colgroup>
            <thead>
              <tr>
                <th className="border-r border-b border-grid bg-grid-soft/60" aria-hidden />
                {columns.map((c, ci) => (
                  <th
                    key={ci}
                    scope="col"
                    {...inspectProps({ kind: 'col', c: ci })}
                    className={`h-14 cursor-help border-r border-b border-grid px-3 text-left align-middle font-medium outline-offset-[-2px] transition-colors last:border-r-0 ${
                      isFocused(null, ci) ? 'bg-cobalt-wash' : ''
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={mapped ? 'c' : 'r'}
                        {...swap}
                        transition={{ duration: 0.22, delay: mapped ? delayFor(ci) : 0 }}
                        className="block"
                      >
                        {mapped ? (
                          <>
                            <span className="block text-cobalt">{c.clean}</span>
                            <span className="block pt-0.5 text-[11px] font-normal text-ink-soft">{c.type}</span>
                          </>
                        ) : c.raw ? (
                          <span className="text-ink">{c.raw}</span>
                        ) : (
                          <span className="text-ink-soft/70 italic">(blank)</span>
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  <th scope="row" className="border-r border-b border-grid bg-grid-soft/60 text-center text-[11px] font-normal text-ink-soft">
                    {ri + 2}
                  </th>
                  {row.map((cell, ci) => {
                    const changed = cell.raw !== cell.clean
                    const tint = isFocused(ri, ci)
                      ? 'bg-cobalt-wash'
                      : focus?.kind === 'col' && focus.c === ci
                        ? 'bg-cobalt-wash/60'
                        : mapped && cell.flag
                          ? 'bg-amber-wash'
                          : mapped && changed
                            ? 'bg-mint-wash/70'
                            : ''
                    return (
                      <td
                        key={ci}
                        {...inspectProps({ kind: 'cell', r: ri, c: ci })}
                        className={`h-11 cursor-help border-r border-b border-grid-soft px-3 whitespace-nowrap outline-offset-[-2px] transition-colors duration-300 last:border-r-0 ${tint}`}
                        style={{ transitionDelay: mapped && animate && !focus ? `${delayFor(ci, ri) + 0.2}s` : '0s' }}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={mapped ? 'c' : 'r'}
                            {...swap}
                            transition={{ duration: 0.2, delay: mapped ? delayFor(ci, ri) : 0 }}
                            className={`block truncate ${mapped && cell.flag ? 'text-amber' : 'text-ink'}`}
                          >
                            {mapped ? cell.clean : cell.raw}
                          </motion.span>
                        </AnimatePresence>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Inspector: what happened to the hovered or focused cell */}
        <div className="min-h-[4.75rem] border-t border-grid px-3 py-3 text-[14px]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {inspector ? (
              <motion.div key={inspector.ref} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <p className="flex flex-wrap items-baseline gap-x-2 font-mono text-[13px]">
                  <span className="text-ink-soft">{inspector.ref}</span>
                  <span className="text-ink">{inspector.from}</span>
                  <svg role="img" aria-label="becomes" viewBox="0 0 16 8" className="h-2 w-4 self-center text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M0 4h14M11 1l3 3-3 3" />
                  </svg>
                  <span className={inspector.flag ? 'text-amber' : 'text-cobalt'}>{inspector.to}</span>
                </p>
                <p className="mt-1 leading-snug text-ink-soft">{inspector.rule}</p>
              </motion.div>
            ) : (
              <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="leading-snug text-ink-soft">
                {mapped ? 'Hover or tab through any cell to see the rule that changed it.' : 'A typical bank export, before it is mapped.'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[14px] text-ink-soft">
        <span>A live re-enactment of the LLM-assisted mapping engine I built.</span>
        {!reduce && (
          <button type="button" onClick={replay} className="link cursor-pointer whitespace-nowrap">
            Replay mapping
          </button>
        )}
      </figcaption>
    </figure>
  )
}
