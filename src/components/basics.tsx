// Small presentational components. Typed props, no data access.
import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { exitMs } from './motion'
import s from './ui.module.css'

export const ICONS: Record<string, string> = {
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  calendar: 'M8 3v3M16 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  Home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  Rotations: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
  OnCall: 'M22 12h-4l-3 9L9 3l-3 9H2',
  Progress: 'M3 3v18h18M8 17v-5M13 17V8M18 17v-8',
  Library: 'M4 4v16M8 8v12M12 6v14M16 6l4 14',
  Portfolio: 'M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM3 12.5h18M12 11v3',
  Settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  book: 'M3 6.5C5.5 5 9 5 12 7c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5zM12 7v12.5',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
  pin: 'M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10zM12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  chevron: 'M9 6l6 6-6 6',
  back: 'M15 6l-6 6 6 6',
  down: 'M6 9l6 6 6-6',
  play: 'M7 5l12 7-12 7z',
  pause: 'M8 5v14M16 5v14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  link: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  send: 'M4 12l16-8-6 16-2-7z',
  alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  info: 'M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.5-6 8-6s7 2 8 6',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.6-3.6',
  swap: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  speaker: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11',
  stop: 'M7 7h10v10H7z',
  restart: 'M4 12a8 8 0 1 0 2.34-5.66M4 4v4h4',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  chat: 'M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.1A8 8 0 1 1 20 12z',
}

export function Icon({ name, size = 18, stroke = 1.75, className }: { name: string; size?: number; stroke?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} style={{ flex: 'none' }}>
      <path d={ICONS[name] ?? name} />
    </svg>
  )
}

type Variant = 'learn' | 'perform' | 'secondary' | 'link' | 'danger'
export function Button({ variant = 'secondary', full, size, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; full?: boolean; /** sm: for rows and tables; lg: a page's main action (10 Nov). */ size?: 'sm' | 'lg' }) {
  const cls = variant === 'link' ? s.link : [s.btn, s[variant], full ? s.full : '', size === 'sm' ? s.sm : size === 'lg' ? s.lg : ''].join(' ')
  return <button type="button" className={[cls, className ?? ''].join(' ')} {...rest}>{children}</button>
}

export function Tag({ tone = 'neutral', children }: { tone?: 'learn' | 'perform' | 'neutral' | 'paused'; children: ReactNode }) {
  const map = { learn: s.tagLearn, perform: s.tagPerform, neutral: s.tagNeutral, paused: s.tagPaused }
  return <span className={[s.tag, map[tone]].join(' ')}>{tone === 'paused' && <Icon name="pause" size={12} />}{children}</span>
}

export function Portrait({ src, name, className, position = 'center 18%' }: { src: string | null; name: string; className?: string; position?: string }) {
  if (!src) {
    const init = name.split(' ').map((w) => w[0]).slice(0, 2).join('')
    // Initials scale with the box (container units), so they fit a 32px avatar and a 240px hero alike.
    return <span className={[s.initials, className ?? ''].join(' ')} role="img" aria-label={`No portrait for ${name}`}><span>{init}</span></span>
  }
  return <img className={className} src={src} alt={`Portrait of ${name}`} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position }} loading="lazy" />
}

export function Segmented<T extends string>({ label, value, options, onChange, tone, small }: { label: string; value: T; options: { id: T; label: ReactNode; locked?: boolean }[]; onChange: (v: T) => void; tone?: 'learn'; small?: boolean }) {
  return (
    <div role="group" aria-label={label} className={[s.seg, small ? s.segSmall : ''].join(' ')}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} className={[s.segBtn, tone === 'learn' ? s.segBtnLearn : ''].join(' ')} onClick={() => onChange(o.id)}>
          {o.label}
          {o.locked && <Icon name="lock" size={14} />}
        </button>
      ))}
    </div>
  )
}

export function Tabs<T extends string>({ label, value, tabs, onChange }: { label: string; value: T; tabs: { id: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div role="tablist" aria-label={label} className={s.tabs}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" type="button" aria-selected={t.id === value} className={s.tab} onClick={() => onChange(t.id)}>{t.label}</button>
      ))}
    </div>
  )
}

/** Plays an overlay's exit before it closes (12 Nov, Samyak: "they just don't immediately open"): the close button,
 *  the backdrop and Esc wait ~200 ms for the slide or fade out. Closes straight away with motion off. */
function useLeave(onClose?: () => void) {
  const [leaving, setLeaving] = useState(false)
  const ref = useRef(onClose)
  ref.current = onClose
  const leave = () => {
    if (!ref.current || leaving) return
    const ms = exitMs()
    if (!ms) { ref.current(); return }
    setLeaving(true)
    setTimeout(() => ref.current?.(), ms)
  }
  return [leaving, leave] as const
}

/** Dialog with Esc to close, focus moved inside on open and returned on close. */
export function Modal({ title, onClose, children, size, labelledBy, hideClose }: { title?: string; onClose?: () => void; children: ReactNode; size?: 'wide' | 'xwide' | 'full'; labelledBy?: string; hideClose?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [leaving, leave] = useLeave(onClose)
  const closeRef = useRef(leave)
  closeRef.current = leave
  // Focus once, on open (11 Nov): re-running on every render pulled long dialogs down to their last button.
  // An element marked data-autofocus (a dialog's heading) takes the first focus over the first button.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const first = ref.current?.querySelector<HTMLElement>('[data-autofocus]') ?? ref.current?.querySelector<HTMLElement>('button:not([data-close]), a, input, select, textarea')
    ;(first ?? ref.current)?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && closeRef.current) closeRef.current() }
    window.addEventListener('keydown', key)
    // 12 Nov (Samyak: "there are two scroll bars going on in this page"): the page behind a modal doesn't scroll, so
    // only the modal can. The gutter is kept where the page had a scrollbar, so nothing behind shifts sideways.
    const html = document.documentElement
    const had = { overflow: html.style.overflow, gutter: html.style.scrollbarGutter }
    if (html.scrollHeight > html.clientHeight) html.style.scrollbarGutter = 'stable'
    html.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', key); prev?.focus?.()
      html.style.overflow = had.overflow; html.style.scrollbarGutter = had.gutter
    }
  }, [])
  return (
    <div className={[s.scrim, leaving ? s.leaving : ''].join(' ')} onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) leave() }}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={labelledBy ? undefined : title} aria-labelledby={labelledBy} className={[s.modal, size === 'wide' ? s.modalWide : size === 'xwide' ? s.modalXWide : size === 'full' ? s.modalFull : ''].join(' ')}>
        {onClose && !hideClose && <button type="button" data-close className={s.close} aria-label="Close" onClick={leave}><Icon name="close" size={20} /></button>}
        {children}
      </div>
    </div>
  )
}

export function SidePanel({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const [leaving, leave] = useLeave(onClose)
  const leaveRef = useRef(leave)
  leaveRef.current = leave
  useEffect(() => {
    ref.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') leaveRef.current() }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <>
      <div className={[s.panelScrim, leaving ? s.leaving : ''].join(' ')} onClick={leave} />
      <aside ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label} className={[s.panel, leaving ? s.leaving : ''].join(' ')}>
        <button type="button" className={s.close} aria-label="Close" onClick={leave}><Icon name="close" size={20} /></button>
        {children}
      </aside>
    </>
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={s.toggle} onClick={() => onChange(!checked)} />
}

export function ScoreBar({ score, label }: { score: number; label: string }) {
  return (
    <div className={s.bar} role="img" aria-label={`${label}: ${score}%, target 80%`}>
      <span className={s.barFill} style={{ width: score + '%' }} />
      <span className={s.barTarget} style={{ left: '80%' }} />
    </div>
  )
}
