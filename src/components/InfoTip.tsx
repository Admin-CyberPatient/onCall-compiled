// "i" button that explains a stat. Opens on mouse hover (a click keeps it open), on keyboard focus,
// and on tap for touch and pen (a second tap closes it). Escape, scrolling or tapping elsewhere closes it.
// The tip is rendered into <body> and placed with fixed positioning, so cards with overflow: hidden can't clip it.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import t from './infotip.module.css'

/** `trigger` (optional): the visible text becomes the button itself (dotted underline) instead of the "i" glyph. */
export function InfoTip({ label, children, trigger }: { label: string; children: ReactNode; trigger?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ left: number; top: number; below: boolean } | null>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | null>(null)
  const pointer = useRef('')
  const id = useId()

  const show = () => { if (timer.current) clearTimeout(timer.current); setOpen(true) }
  const hide = (delay = 80) => { if (timer.current) clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), delay) }

  useLayoutEffect(() => {
    if (!open || !btn.current || !tip.current) return
    const b = btn.current.getBoundingClientRect()
    const w = tip.current.offsetWidth, h = tip.current.offsetHeight, m = 8
    const below = b.top - h - m < 8
    const left = Math.min(Math.max(8, b.left + b.width / 2 - w / 2), window.innerWidth - w - 8)
    setPos({ left, top: below ? b.bottom + m : b.top - h - m, below })
  }, [open])

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false) } }
    const away = (e: Event) => { if (!btn.current?.contains(e.target as Node) && !tip.current?.contains(e.target as Node)) setOpen(false) }
    const move = () => setOpen(false)
    window.addEventListener('keydown', key, true)
    document.addEventListener('pointerdown', away)
    window.addEventListener('scroll', move, true)
    window.addEventListener('resize', move)
    return () => { window.removeEventListener('keydown', key, true); document.removeEventListener('pointerdown', away); window.removeEventListener('scroll', move, true); window.removeEventListener('resize', move) }
  }, [open])
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  return (
    <>
      <button ref={btn} type="button" className={trigger ? t.textBtn : t.btn} aria-label={trigger ? undefined : `About ${label}`} aria-expanded={open} aria-describedby={open ? id : undefined}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') show() }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') hide() }}
        onPointerDown={(e) => { pointer.current = e.pointerType }}
        onFocus={() => { if (!pointer.current) show() }} onBlur={() => { pointer.current = ''; hide(0) }}
        onClick={(e) => { e.stopPropagation(); e.preventDefault(); if (pointer.current === 'mouse') show(); else if (pointer.current) setOpen((o) => !o); else show(); pointer.current = '' }}>
        {trigger ?? <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><circle cx="8" cy="4.9" r="0.95" fill="currentColor" /></svg>}
      </button>
      {open && createPortal(
        <span ref={tip} id={id} role="tooltip" className={[t.tip, pos?.below ? t.below : ''].join(' ')}
          style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999 }} onPointerEnter={(e) => { if (e.pointerType === 'mouse') show() }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') hide() }}>
          <strong className={t.title}>{label}</strong>{children}
        </span>, document.body)}
    </>
  )
}

/** A label with its info button, for headings, table headers and stat labels. */
export function WithInfo({ label, info, children }: { label: string; info: ReactNode; children?: ReactNode }) {
  return <span className={t.with}>{children ?? label}<InfoTip label={label}>{info}</InfoTip></span>
}
