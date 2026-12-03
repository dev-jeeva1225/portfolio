import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { profile } from './content'
import { resumeScroll, scrollToId, stopScroll } from './scroll'
import { toggleTheme, useTheme } from './theme'
import { useCopy } from './Toast'

type Item = { id: string; group: 'Go to' | 'Contact' | 'Settings'; label: string; hint?: string; run: () => void }

export const sections = [
  { id: 'strengths', label: 'What I bring' },
  { id: 'experience', label: 'Experience' },
  { id: 'case-study', label: 'Case study' },
  { id: 'fixes', label: 'Problems I’ve solved' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education and recognition' },
  { id: 'contact', label: 'Contact' },
]

const icon: Record<Item['group'], ReactNode> = {
  'Go to': <path d="M4 8h8M9 5l3 3-3 3" />,
  Contact: <path d="M2.5 4.5h11v7h-11zM2.5 4.5 8 9l5.5-4.5" />,
  Settings: <path d="M8 3v1.5M8 11.5V13M3 8h1.5M11.5 8H13M8 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />,
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const theme = useTheme()
  const copy = useCopy()

  const items: Item[] = useMemo(
    () => [
      { id: 'top', group: 'Go to', label: 'Top of page', run: () => scrollToId('top') },
      ...sections.map((s) => ({ id: s.id, group: 'Go to' as const, label: s.label, run: () => scrollToId(s.id) })),
      {
        id: 'copy',
        group: 'Contact',
        label: 'Copy email address',
        hint: profile.email,
        run: () => copy(profile.email, 'Email address copied', `mailto:${profile.email}`),
      },
      { id: 'call', group: 'Contact', label: 'Call me', hint: profile.phone, run: () => (window.location.href = `tel:${profile.phone.replace(/[^+\d]/g, '')}`) },
      { id: 'mail', group: 'Contact', label: 'Write an email', run: () => (window.location.href = `mailto:${profile.email}`) },
      { id: 'li', group: 'Contact', label: 'Open LinkedIn', run: () => window.open(profile.linkedin, '_blank', 'noopener') },
      { id: 'gh', group: 'Contact', label: 'Open GitHub', run: () => window.open(profile.github, '_blank', 'noopener') },
      { id: 'cv', group: 'Contact', label: 'Open resume (PDF)', run: () => window.open(profile.resume, '_blank', 'noopener') },
      {
        id: 'theme',
        group: 'Settings',
        label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        run: () => toggleTheme(),
      },
    ],
    [theme, copy],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => `${i.label} ${i.hint ?? ''} ${i.group}`.toLowerCase().includes(q)) : items
  }, [items, query])

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement
      setQuery('')
      setActive(0)
      stopScroll()
      requestAnimationFrame(() => input.current?.focus())
    } else {
      resumeScroll()
      returnFocus.current?.focus?.()
    }
  }, [open])

  useEffect(() => setActive(0), [query])

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const run = (item: Item | undefined) => {
    if (!item) return
    onClose()
    // Let the dialog close (and scrolling resume) before acting.
    setTimeout(item.run, 60)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % Math.max(filtered.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + filtered.length) % Math.max(filtered.length, 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(filtered[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'Tab') {
      e.preventDefault() // keep focus in the dialog; the input is its only stop
    }
  }

  let lastGroup = ''

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center px-3 pt-[12vh]" data-lenis-prevent>
          <motion.div
            className="absolute inset-0 bg-ink/25 backdrop-blur-[3px] dark:bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
            className="relative w-full max-w-[34rem] overflow-hidden rounded-lg border border-grid bg-sheet shadow-[0_30px_80px_-20px_var(--shadow)]"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-grid px-4">
              <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="7" cy="7" r="4.5" />
                <path d="M10.5 10.5 14 14" strokeLinecap="round" />
              </svg>
              <input
                ref={input}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a section or take an action"
                className="h-14 w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-soft"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={filtered[active] ? `opt-${filtered[active].id}` : undefined}
              />
              <kbd className="hidden sm:inline">Esc</kbd>
            </div>
            <ul ref={list} id="palette-list" role="listbox" className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
              {filtered.length === 0 && (
                <li className="px-3 py-8 text-center text-[15px] text-ink-soft">No matches. Try “email” or “projects”.</li>
              )}
              {filtered.map((item, i) => {
                const showGroup = item.group !== lastGroup
                lastGroup = item.group
                return (
                  <li key={item.id} role="presentation">
                    {showGroup && <p className="px-3 pt-3 pb-1.5 text-[13px] text-ink-soft">{item.group}</p>}
                    <div
                      id={`opt-${item.id}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      onMouseMove={() => setActive(i)}
                      onClick={() => run(item)}
                      className={`relative flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-[15px] ${
                        i === active ? 'text-ink' : 'text-ink-soft'
                      }`}
                    >
                      {i === active && (
                        <motion.span
                          layoutId="palette-active"
                          className="absolute inset-0 rounded-md bg-cobalt-wash"
                          transition={{ type: 'spring', stiffness: 600, damping: 40 }}
                        />
                      )}
                      <svg aria-hidden viewBox="0 0 16 16" className="relative size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        {icon[item.group]}
                      </svg>
                      <span className="relative flex-1">{item.label}</span>
                      {item.hint && <span className="relative hidden font-mono text-[13px] text-ink-soft sm:inline">{item.hint}</span>}
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="hidden items-center gap-4 border-t border-grid px-4 py-2.5 text-[13px] text-ink-soft sm:flex">
              <span><kbd>↑</kbd> <kbd>↓</kbd> to move</span>
              <span><kbd>Enter</kbd> to choose</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
