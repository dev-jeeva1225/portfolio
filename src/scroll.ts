import Lenis from 'lenis'

let lenis: Lenis | null = null

/** Smooth, inertial scrolling for wheel and anchor links. Skipped for reduced motion and touch. */
export function startSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: { offset: -72 } })
}

export function scrollToId(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(id === 'top' ? 0 : el, { offset: -72 })
  else if (id === 'top') window.scrollTo({ top: 0 })
  else el.scrollIntoView()
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`)
}

export const stopScroll = () => lenis?.stop()
export const resumeScroll = () => lenis?.start()

/** Scroll the page to an absolute position, smoothly when smooth scrolling is on. */
export function scrollToY(y: number, immediate = false) {
  if (lenis) lenis.scrollTo(y, { immediate, force: true })
  else window.scrollTo({ top: y, behavior: immediate ? 'auto' : 'smooth' })
}
