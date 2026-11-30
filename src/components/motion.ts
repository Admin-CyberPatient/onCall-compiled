// Motion helpers shared by every screen size (12 Nov, Samyak, /impeccable: "make sure that the animations and delight we
// added in the desktop also is persistent throughout the tablet and the phone versions… for the radar, for the bar,
// and everything else").
//
// The animations always ran on phones and tablets, but on a narrow screen most cards sit below the fold, so they played
// before anyone scrolled to them. Now an entrance waits until its part of the page is on screen, at every width:
// - CSS entrances: playInView() marks anything that starts below the fold with data-wait, which pauses its animations
//   (and its children's) on their first frame; they play when it scrolls into view (styles/global.css).
// - Animations drawn in script (the radar climbing, counters): useSeen(ref) says when the element has come into view.
import { useEffect, useState, type RefObject } from 'react'

/** True when motion is off (Motion "none" or the system's reduce-motion setting). */
export function still(): boolean {
  if (typeof window === 'undefined') return true
  return document.documentElement.dataset.motion === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** True once the element has been at least a quarter on screen. */
export function useSeen(ref: RefObject<Element | null>): boolean {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return seen
}

const BLOCKS = 'section, article, figure, li, [data-play]'

/** Holds CSS entrances below the fold until they scroll into view. Call once, before the app renders. */
export function playInView(): void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined' || typeof MutationObserver === 'undefined') return
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.removeAttribute('data-wait'); io.unobserve(e.target) }
  }, { threshold: 0.12 })
  const hold = (el: Element) => {
    if (still()) return
    const top = el.getBoundingClientRect().top
    if (top > window.innerHeight) { el.setAttribute('data-wait', ''); io.observe(el) }
  }
  const scan = (node: Node) => {
    if (!(node instanceof Element)) return
    if (node.matches(BLOCKS)) hold(node)
    node.querySelectorAll(BLOCKS).forEach(hold)
  }
  new MutationObserver((list) => { for (const m of list) m.addedNodes.forEach(scan) })
    .observe(document.body, { childList: true, subtree: true })
}

/** How long an overlay takes to leave (matches the --t-fast exit in ui.module.css); 0 with motion off. */
export const exitMs = () => (still() ? 0 : 200)
