// The app frame from OptC: sidebar (logo, nav with icons, this week, learner), header band, content. Phone: bottom bar.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Logo, useDrawOnce } from './Logo'
import type { DayMark } from '../types'
import { Icon } from './basics'
import { InfoTip, WithInfo } from './InfoTip'
import s from './shell.module.css'

export const NAV = [
  { id: 'home', label: 'Home', icon: 'Home' },
  { id: 'rotations', label: 'Rotations', icon: 'Rotations' },
  { id: 'oncall', label: 'Shifts', icon: 'OnCall' },
  { id: 'progress', label: 'Progress', icon: 'Progress' },
  { id: 'portfolio', label: 'Portfolio', icon: 'Portfolio' },
  { id: 'library', label: 'Library', icon: 'Library' },
  { id: 'account', label: 'Settings', icon: 'Settings' },
]
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface ShellProps {
  active: string
  onNav: (id: string) => void
  week: { visits: number; goal: number; days: DayMark[] }
  me: { initial: string; name: string; sub: string }
  note?: ReactNode
  eyebrow?: ReactNode
  eyebrowTone?: 'learn' | 'perform' | 'muted'
  title: ReactNode
  /** One line under the title (Home's ward line, 20 Nov). */
  subtitle?: ReactNode
  /** The page's own content shows the title (patient page, 11 Nov); the h1 stays for screen readers. */
  titleHidden?: boolean
  headerRight?: ReactNode
  /** A face beside the eyebrow and title (debrief, 11 Nov, Samyak); the right side then sits on the bottom line. */
  face?: ReactNode
  crumbs?: { label: string; onClick?: () => void }[]
  children: ReactNode
  tourTargets?: boolean
  /** The charge nurse: a floating widget on an edge of the content area. */
  nurse?: ReactNode
  /** Account menu (10 Nov, Samyak): Sign out from your name (sidebar) or initial (phone). */
  onSignOut?: () => void
}

export function Shell({ active, onNav, week, me, note, eyebrow, eyebrowTone = 'muted', title, subtitle, titleHidden, headerRight, face, crumbs, children, nurse, onSignOut }: ShellProps) {
  const draw = useDrawOnce()
  const visitDays = week.days.map((d, i) => (d === 'visit' || d === 'today-visit' ? DAYS[i] : null)).filter(Boolean)
  const today = DAYS[week.days.findIndex((d) => d === 'today' || d === 'today-visit')]
  return (
    <div className={s.root}>
      <a href="#main" className={s.skip}>Skip to content</a>
      <nav aria-label="Main" className={s.nav} data-tour="nav">
        <a href="#home" className={s.logo} onClick={(e) => { e.preventDefault(); onNav('home') }} aria-label="OnCall by CyberPatient, home"><Logo variant="stacked" width={150} label="" animate={draw} /></a>
        {NAV.map((n) => (
          <a key={n.id} href={'#' + n.id} aria-current={active === n.id ? 'page' : undefined} className={s.navItem} data-tour={`nav-${n.id}`}
            onClick={(e) => { e.preventDefault(); onNav(n.id) }}>
            <Icon name={n.icon} />{n.label}
          </a>
        ))}
        <div className={s.navFoot}>
          {note}
          <section aria-labelledby="c-week" className={s.week} data-tour="week">
            <div className={s.weekTop}>
              <h2 id="c-week" className={s.weekH}><WithInfo label="This week" info="Visits you’ve finished this week against your weekly goal. Rotation and shift patients both count. Change the goal in Settings." /></h2>
              <p className={s.weekN}><strong>{week.visits}</strong> of {week.goal} visits</p>
            </div>
            <span className={s.pips} aria-hidden="true" style={{ gridTemplateColumns: `repeat(${Math.max(week.goal, 1)}, minmax(0, 1fr))` }}>
              {Array.from({ length: week.goal }, (_, i) => <span key={i} className={[s.pip, i < week.visits ? s.pipOn : ''].join(' ')} />)}
            </span>
            <ul className={s.days} aria-label={`This week: ${visitDays.length ? 'visits finished on ' + visitDays.join(', ') : 'no visits yet'}. Today is ${today}. Counts rotations and shifts.`}>
              {week.days.map((d, i) => {
                const visit = d === 'visit' || d === 'today-visit'
                const isToday = d === 'today' || d === 'today-visit'
                return (
                  <li key={i} className={s.day} title={DAYS[i] + (visit ? ': visit finished' : isToday ? ': today' : '')}>
                    <span className={[s.track, isToday ? s.trackToday : ''].join(' ')} aria-hidden="true">
                      <span className={[s.fill, visit ? s.fillOn : ''].join(' ')}>{visit ? '✓' : ''}</span>
                    </span>
                    <span className={isToday ? s.dayLToday : s.dayL} aria-hidden="true">{DAYS[i][0]}</span>
                  </li>
                )
              })}
            </ul>
          </section>
          <MeMenu id="me-side" place="up" active={active} onNav={onNav} onSignOut={onSignOut} label={`${me.name}, account menu`}>
            <span className={s.meAvatar} aria-hidden="true">{me.initial}</span><span className={s.meText}><strong className={s.meName}>{me.name}</strong>{me.sub}</span><Icon name="down" size={16} />
          </MeMenu>
        </div>
      </nav>

      <main id="main" className={s.main}>
        {/* Phone only: the sidebar (and its logo) is hidden, so the wordmark sits above the page title. Pinned to the top
            (phone pass, 12 Nov) so the charge nurse's face, which sits top middle, stays in this bar instead of over the page. */}
        <div className={s.mTop} data-mtop>
          <a href="#home" className={s.mBrand} aria-label="OnCall, home" onClick={(e) => { e.preventDefault(); onNav('home') }}><Logo variant="wordmark" width={96} label="" animate={draw} /></a>
          {/* Phone (20 Nov, Samyak: "replace the user profile with the nurse"): the nurse moved to the bottom bar's middle.
              1 Dec (Samyak: "who should the user profile go on top… how do they sign out if they want to sign out right
              now?"): your initial is back at the right of this bar, opening Settings and Sign out (it was Portfolio, then
              Settings, then Sign out). Grace stays in the bottom bar. */}
          <MeMenu id="me-top" place="down" phone active={active} onNav={onNav} onSignOut={onSignOut} label={`${me.name}, account menu`}>{me.initial}</MeMenu>
        </div>
        <header className={s.band}>
          {/* The charge nurse floats over every page; she renders into the body and sits on an edge of the content area (10 Nov, Samyak). */}
          {nurse}
          <div className={[s.bandIn, face ? s.bandFace : ''].join(' ')}>
            <div className={s.bandText}>
              {crumbs && (
                <nav aria-label="Breadcrumb"><ol className={s.crumbs}>
                  {crumbs.map((c, i) => (
                    <li key={i}>{c.onClick ? <button type="button" className={s.crumb} onClick={c.onClick}>{c.label}</button> : <span aria-current="page">{c.label}</span>}{i < crumbs.length - 1 && <Icon name="chevron" size={14} />}</li>
                  ))}
                </ol></nav>
              )}
              {face ? (
                <div className={s.faceRow}>{face}<div className={s.bandText}>
                  {eyebrow && <p className={eyebrowTone === 'learn' ? s.eyeLearn : eyebrowTone === 'perform' ? s.eyePerform : s.eye}>{eyebrow}</p>}
                  <h1 className={titleHidden ? 'sr-only' : s.h1}>{title}</h1>
                  {subtitle && <p className={s.sub}>{subtitle}</p>}
                </div></div>
              ) : <>
                {eyebrow && <p className={eyebrowTone === 'learn' ? s.eyeLearn : eyebrowTone === 'perform' ? s.eyePerform : s.eye}>{eyebrow}</p>}
                <h1 className={titleHidden ? 'sr-only' : s.h1}>{title}</h1>
                {subtitle && <p className={s.sub}>{subtitle}</p>}
              </>}
            </div>
            {headerRight}
            {/* 20 Nov (Samyak: "I want her to be in the place where the rotation and shifts used to live, permanently, without
                moving"): the charge nurse's place in every page header, at the right. screens/Nurse.tsx renders her into it
                on desktop; on phones she sits in the top bar instead and this stays empty. */}
            {nurse && <div className={s.nurseSlot} data-nurse-slot />}
          </div>
        </header>
        <div className={s.content}>
          <div className={s.stack} key={active + String(title)}>{children}</div>
        </div>
      </main>

      {/* Phones (20 Nov, Samyak: "try to have the nurse in the middle of the bottom nav bar, see if you can fit her there"):
          three pages, her slot (screens/Nurse.tsx renders her into data-nurse-tab), three pages. */}
      <nav aria-label="Main" className={[s.bottom, nurse ? s.bottomWithNurse : ''].join(' ')}>
        {NAV.filter((n) => n.id !== 'account').flatMap((n, i) => {
          const item = (
            <a key={n.id} href={'#' + n.id} aria-current={active === n.id ? 'page' : undefined} className={s.bottomItem} data-tour={`nav-${n.id}`}
              onClick={(e) => { e.preventDefault(); onNav(n.id) }}>
              <Icon name={n.icon} size={20} /><span>{n.label}</span>
            </a>
          )
          return nurse && i === 3 ? [<div key="nurse-tab" className={s.bottomNurse} data-nurse-tab />, item] : [item]
        })}
      </nav>
    </div>
  )
}

const MODES_INFO = 'In a rotation you learn one specialty at a time, six patients each. On a shift you see mixed patients from the rotations you’re on call for, with no help and no replays. Shifts open with your first rotation certificate, which needs all six patients seen and every skill at the target.'

/** Dropped 20 Nov (kept, not used): Home no longer has this switch; the charge nurse's line holds the header and Shifts
 *  is its own page in the side menu. The Rotations | Shifts switch from OptC. The mode colour shows only on the selected half. Shifts shows a lock until the first certificate. */
export function ModeSwitch({ mode, onChange, locked }: { mode: 'learning' | 'oncall'; onChange: (m: 'learning' | 'oncall') => void; locked?: boolean }) {
  return (
    <div className={s.switchWrap}>
    <div role="group" aria-label="Rotations or shifts" className={s.switch} data-tour="switch">
      <button type="button" aria-pressed={mode === 'learning'} className={[s.seg, mode === 'learning' ? s.segLearn : ''].join(' ')} onClick={() => onChange('learning')}>
        <Icon name="book" size={16} stroke={2} />Rotations
      </button>
      <button type="button" aria-pressed={mode === 'oncall'} className={[s.seg, mode === 'oncall' ? s.segCall : ''].join(' ')} onClick={() => onChange('oncall')}>
        <Icon name="pulse" size={16} stroke={2} />Shifts
        {locked && <span className={s.segLock}><Icon name="lock" size={14} stroke={2} /><span className="sr-only">, opens after your first rotation</span></span>}
      </button>
    </div>
    <InfoTip label="What are rotations and shifts?">{MODES_INFO}</InfoTip>
    {/* Phones (12 Nov, Samyak: "the I that's taking up space from the tabs… the best way to show them information without
        the I"): no "i"; the switch takes the full width and this line says what the selected tab is, so there's
        nothing to tap to find out. A locked Shifts tab opens its own page that says why. */}
    <p className={s.switchNote}>{mode === 'learning' ? 'One specialty at a time, six patients each.' : 'Mixed patients, no help, no replays.'}</p>
    </div>
  )
}

/** Pages outside the app frame (onboarding, sign-up, public pages). */
export function Bare({ children, top }: { children: ReactNode; top?: ReactNode }) {
  const draw = useDrawOnce()
  return (
    <div className={s.bare}>
      <header className={s.bareTop}><span className={s.logo}><Logo variant="stacked" width={140} animate={draw} /></span>{top}</header>
      <main id="main" className={s.bareMain}>{children}</main>
    </div>
  )
}

/** Your name (sidebar) or initial (phone) opens a small menu: Settings, Sign out (10 Nov, Samyak: sign out was only at
 *  the foot of Settings). Closes on Escape, a click outside, or choosing an item; focus returns to the button. */
function MeMenu({ id, place, active, onNav, onSignOut, label, phone, children }: { id: string; place: 'up' | 'down'; active: string; onNav: (id: string) => void; onSignOut?: () => void; label: string; phone?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    if (!open) return
    items.current[0]?.focus()
    const out = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', out)
    return () => document.removeEventListener('mousedown', out)
  }, [open])
  const close = () => { setOpen(false); btn.current?.focus() }
  const choose = (fn: () => void) => { setOpen(false); fn() }
  const onKey = (e: React.KeyboardEvent) => {
    const list = items.current.filter(Boolean) as HTMLButtonElement[]
    const i = list.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'Escape') { e.preventDefault(); close() }
    else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length]?.focus() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus() }
    else if (e.key === 'Tab') setOpen(false)
  }
  return (
    <div className={phone ? s.meWrapPhone : s.meWrap} ref={wrap} onKeyDown={onKey}>
      <button ref={btn} type="button" className={phone ? s.mMe : s.me} aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={label}
        data-current={active === 'account' ? 'true' : undefined} onClick={() => setOpen(!open)}>{children}</button>
      {open && (
        <div id={id} role="menu" aria-label="Account" className={[s.meMenu, place === 'up' ? s.meMenuUp : s.meMenuDown].join(' ')}>
          <button ref={(el) => { items.current[0] = el }} type="button" role="menuitem" className={s.meItem} aria-current={active === 'account' ? 'page' : undefined} onClick={() => choose(() => onNav('account'))}><Icon name="Settings" size={18} />Settings</button>
          {onSignOut && <button ref={(el) => { items.current[1] = el }} type="button" role="menuitem" className={s.meItem} onClick={() => choose(onSignOut)}><Icon name="arrow" size={18} />Sign out</button>}
        </div>
      )}
    </div>
  )
}

