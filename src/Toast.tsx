import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const ToastContext = createContext<(message: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((message: string) => {
    window.clearTimeout(timer.current)
    setToast({ id: Date.now(), message })
    timer.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: 'spring', stiffness: 500, damping: 34 }}
              className="flex items-center gap-2.5 rounded-md bg-ink px-4 py-2.5 text-[15px] text-paper shadow-lg"
            >
              <svg aria-hidden viewBox="0 0 16 16" className="size-4 text-mint dark:text-mint">
                <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

/** Copy text and confirm with a toast; falls back to a mailto link if the clipboard is blocked. */
export function useCopy() {
  const toast = useToast()
  return useCallback(
    async (text: string, message: string, fallbackHref?: string) => {
      try {
        await navigator.clipboard.writeText(text)
        toast(message)
      } catch {
        if (fallbackHref) window.location.href = fallbackHref
      }
    },
    [toast],
  )
}
