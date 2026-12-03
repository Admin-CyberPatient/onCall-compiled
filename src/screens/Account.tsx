// Settings (with plan and billing). The Library moved to screens/Library.tsx (20 Nov).
import { NURSE } from '../data/nurseLook'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp, useView } from '../state/app'
import { Button, Icon, Modal, Segmented, Tag, Toggle } from '../components/basics'
import { PATIENTS, honorific } from '../data/catalog'
import { CAREERS } from '../data/content'
import { Frame } from './Frame'
import { VoicePicker } from '../components/VoicePicker'
import { usePrice } from '../data/pricing'
import { PALETTES, tint, type Palette } from '../styles/themes'
import { useAppearance, type Mode } from '../styles/appearance'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import st from './settings.module.css'
import { COUNTRIES } from '../data/countries'


// Settings (11 Nov, Samyak: "distill, clarify, and polish… I like everything we have there. It just needs to be organized
// properly"). Nothing removed. The old "Learning" card held ten unrelated rows; now seven groups, each answering one
// question: who you are (Profile), how you practise (Practice), the nurse (Nurse), who sees your work (Sharing), how
// the app looks (Appearance), what you pay (Plan and billing), how you sign in (Account). Each group is a heading over
// one box of rows; every row is name + one line of what it does, with its control on the right. A jump list sits
// beside the groups on wide screens (Mobbin: Canva, Plain and Devin settings).
const GROUPS = [
  { id: 'profile', label: 'Profile' },
  { id: 'practice', label: 'Practice' },
  { id: 'nurse', label: 'Nurse' },
  { id: 'sharing', label: 'Sharing' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'plan', label: 'Plan and billing' },
  { id: 'account', label: 'Account' },
]

function Group({ id, title, sub, children, bare }: { id: string; title: string; sub?: ReactNode; children: ReactNode; bare?: boolean }) {
  return (
    <section id={`set-${id}`} className={st.group} aria-labelledby={`set-${id}-h`} data-tour={`set-${id}`}>
      <div className={st.groupHead}><h2 id={`set-${id}-h`} tabIndex={-1} className={st.groupTitle}>{title}</h2>{sub && <p className={st.groupSub}>{sub}</p>}</div>
      {bare ? children : <div className={st.box}>{children}</div>}
    </section>
  )
}

function Row({ name, hint, children, tight }: { name: ReactNode; hint?: ReactNode; children?: ReactNode; tight?: boolean }) {
  return (
    <div className={[st.row, tight ? st.tight : ''].join(' ')}>
      <div className={st.label}><span className={st.name}>{name}</span>{hint && <span className={st.hint}>{hint}</span>}</div>
      {children}
    </div>
  )
}

export function Settings() {
  const { learner: l, setLearner, setView, go } = useApp()
  const [editName, setEditName] = useView<boolean>('seName', false)
  const [name, setName] = useState(l.nameOnCertificate)
  const [at, setAt] = useState('profile')
  const set = <K extends keyof typeof l>(k: K, v: (typeof l)[K]) => setLearner((x) => ({ ...x, [k]: v }))
  // Light the jump-list entry for the group you're reading (11 Nov: now the list is sticky it's always in view, so it
  // must follow the scroll). The last group whose top has passed the top of the screen (just under the demo bar); at the very bottom of
  // the page, the last group (it's too short to reach the top). A click holds its choice while the page glides there.
  const holdUntil = useRef(0)
  useEffect(() => {
    const pick = () => {
      if (Date.now() < holdUntil.current) return
      const els = GROUPS.map((g) => document.getElementById(`set-${g.id}`)).filter(Boolean) as HTMLElement[]
      if (!els.length) return
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      const demo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--demo-h')) || 0
      const line = demo + 120
      const hit = atBottom ? els[els.length - 1] : [...els].reverse().find((e) => e.getBoundingClientRect().top <= line) ?? els[0]
      setAt(hit.id.slice(4))
    }
    pick()
    window.addEventListener('scroll', pick, { passive: true })
    window.addEventListener('resize', pick)
    return () => { window.removeEventListener('scroll', pick); window.removeEventListener('resize', pick) }
  }, [])
  const institution = l.plan === 'institution'
  return (
    <Frame page="account" title="Settings">
      <div className={st.wrap}>
        <nav aria-label="Settings sections" data-tour="setnav">
          <ul className={st.index}>{GROUPS.map((g) => <li key={g.id}><a href={`#set-${g.id}`} aria-current={at === g.id ? 'true' : undefined} onClick={(e) => {
            // 11 Nov, Samyak: these took him back to Home: the app reads the address's #… as the page. Scroll to the
            // section instead of changing the address, and move focus to its heading.
            e.preventDefault(); setAt(g.id); holdUntil.current = Date.now() + 900
            document.getElementById(`set-${g.id}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
            document.getElementById(`set-${g.id}-h`)?.focus({ preventScroll: true })
          }}>{institution && g.id === 'plan' ? 'Access' : g.label}</a></li>)}</ul>
        </nav>
        <div className={st.groups}>
          <Group id="profile" title="Profile" sub="How you appear on your certificates and e-portfolio.">
            <Row name="Name on certificates" hint={l.nameOnCertificate} tight><Button variant="secondary" size="sm" onClick={() => setEditName(true)}>Change</Button></Row>
            <Row name="Career or training stage">
              <select className={[u.select, st.control].join(' ')} aria-label="Career or training stage" value={l.career} onChange={(e) => set('career', e.target.value)}>{CAREERS.map((c) => <option key={c}>{c}</option>)}</select></Row>
            <Row name="Country" hint="Where you live or train.">
              <select className={[u.select, st.control].join(' ')} aria-label="Country" value={l.country ?? ''} onChange={(e) => set('country', e.target.value)}><option value="" disabled>Choose your country</option>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}<option>Another country</option></select></Row>
            <Row name="University or school" hint="Optional.">
              <input className={[u.input, st.control].join(' ')} aria-label="University or school" value={l.institution ?? ''} placeholder="e.g. University of Toronto" onChange={(e) => set('institution', e.target.value || undefined)} /></Row>
          </Group>

          <Group id="practice" title="Practice" sub="How your visits with patients work.">
            <Row name="Your voice as the doctor" hint="Patients hear your questions in this voice. Tap the speaker to hear each one.">
              <VoicePicker value={l.voice} onChange={(v) => set('voice', v)} /></Row>
            <Row name="Weekly goal" hint="Visits a week, about an hour each. Rotations and shifts both count; Clinical habits in Progress measures your hours against it.">
              <Segmented label="Weekly goal" value={String(l.goal)} onChange={(v) => set('goal', Number(v))} options={['1', '3', '5', '10'].map((x) => ({ id: x, label: x }))} /></Row>
          </Group>

          <Group id="nurse" title="Nurse" sub={`${NURSE.name}, the charge nurse who guides you around OnCall.`}>
            <Row name="Tips" hint={l.tipsQuiet ? 'Quiet. She still answers when you ask her.' : 'On. One tip the first time you open each page.'} tight>
              <Toggle checked={!l.tipsQuiet} onChange={(v) => set('tipsQuiet', !v)} label="Nurse tips" /></Row>
            <Row name="Read messages aloud" hint={l.nurseVoice ? 'On. She reads her messages aloud as well.' : 'Off. Tap the speaker on any message to hear it.'} tight>
              <Toggle checked={!!l.nurseVoice} onChange={(v) => set('nurseVoice', v)} label="Nurse reads her messages aloud" /></Row>
          </Group>

          <Group id="sharing" title="Sharing" sub="Patient names, diagnoses and single visits are never shared.">
            <Row name="E-portfolio" hint={l.portfolioPublic ? 'Shared. Anyone with the link can see it.' : 'Private until you share it.'} tight>
              <div className={st.end}><Button variant="link" onClick={() => go('portfolio')}>Open Portfolio</Button><Toggle checked={l.portfolioPublic} onChange={(v) => set('portfolioPublic', v)} label="Share my e-portfolio" /></div></Row>
            <Row name="Clinical habits on certificates" hint={l.habitsOnCertificates ? 'Shown on your certificates and e-portfolio.' : 'Private. Only you see them, in Progress.'} tight>
              <Toggle checked={!!l.habitsOnCertificates} onChange={(v) => set('habitsOnCertificates', v)} label="Show clinical habits on certificates" /></Row>
          </Group>

          <Appearance />

          {institution ? (
            <Group id="plan" title="Access"><Row name="Provided by Western Health Sciences" hint="Everything is included." /></Group>
          ) : (
            <Group id="plan" title="Plan and billing" bare><BillingCard embedded /></Group>
          )}

          <Group id="account" title="Account">
            <Row name="Email" hint={l.email} tight><Button variant="secondary" size="sm">Change</Button></Row>
            <Row name="Password" hint="Signed in with Google" />
            <Row name="Notifications and emails" hint="Not designed yet." tight><Tag tone="neutral">Later</Tag></Row>
            <Row name="Sign out" hint="Your progress is saved to your account." tight><Button variant="secondary" size="sm" onClick={() => setView({ modal: 'signout' })}>Sign out</Button></Row>
          </Group>
        </div>
      </div>

      {editName && (
        <Modal title="Name on certificates" onClose={() => setEditName(false)}>
          <h2 className={u.h2}>Name on certificates</h2>
          <label className={u.field}>Full name<input className={u.input} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!name.trim()} />
            {!name.trim() ? <span className={u.error}>Enter the name you want printed.</span> : <span className={u.help}>Certificates you’ve already earned will show the new name.</span>}</label>
          <div className={u.actions}><Button variant="learn" disabled={!name.trim()} onClick={() => { set('nameOnCertificate', name.trim()); setEditName(false) }}>Save name</Button><Button variant="link" onClick={() => setEditName(false)}>Cancel</Button></div>
        </Modal>
      )}
    </Frame>
  )
}

/** Plan and billing (BL1–BL6). Billing dates are the one place, besides onboarding, where time is shown. */
export function BillingCard({ embedded }: { embedded?: boolean } = {}) {
  const { learner: l, setLearner, go, view } = useApp()
  const PRICE = usePrice()
  const [mode, setMode] = useView<string>('billing', 'plan')
  const paused = l.paused ? PATIENTS[l.paused.id] : null
  const period = (view.period as string) ?? 'year'
  return (
    <section className={embedded ? st.billBox : u.card} aria-labelledby={embedded ? 'set-plan-h' : 's-plan'}>
      {!embedded && <div className={u.between}><h2 id="s-plan" className={u.h3}>Plan and billing</h2>{l.plan !== 'free' && <Tag tone="neutral">{l.plan === 'trial' ? 'Premium trial' : 'Premium'}</Tag>}</div>}
      {mode === 'payment-problem' && <p className={u.soft} role="alert"><strong className={u.strong}>Your card was declined on renewal.</strong> Update it to keep Premium. Nothing is lost in the meantime.</p>}
      {mode === 'trial-ending' && <p className={u.soft}><strong className={u.strong}>Your trial ends on {l.trialEnds}.</strong> Keep Premium, or go back to free. Everything you’ve done stays either way.</p>}
      {l.plan === 'free' ? (
        <>
          <p className={u.small}>You’re on the free plan. It includes the Baseline and Guided patients in every rotation, your debriefs, the nurse and your map.</p>
          <div className={u.actions}><Button variant="learn" onClick={() => go('plans')}>See plans</Button></div>
          {mode === 'back-free' && <p className={u.sub}>You’re back on free. All your progress and certificates are kept. Supervised and Independent patients are locked again{paused && paused.role === 'rotation' ? `, and ${honorific(paused)} stays paused until you return` : ''}.</p>}
        </>
      ) : mode === 'cancel' ? (
        <>
          <h3 className={u.strong}>Cancel Premium?</h3>
          <ul className={u.bullets}>
            <li className={u.small}>You keep all your progress, debriefs and certificates.</li>
            <li className={u.small}>Premium stays on until {l.plan === 'trial' ? l.trialEnds : '14 Dec 2026'}, the end of what you’ve paid for.</li>
            <li className={u.small}>Then Supervised and Independent patients and shifts lock again.{paused ? ` ${honorific(paused)} stays paused.` : ''}</li>
          </ul>
          <div className={u.actions}><Button variant="danger" onClick={() => { setLearner((x) => ({ ...x, plan: 'free' })); setMode('back-free') }}>Cancel Premium</Button><Button variant="secondary" onClick={() => setMode('plan')}>Keep Premium</Button></div>
        </>
      ) : mode === 'change' ? (
        <>
          <Segmented label="Billing period" value={period} onChange={() => undefined} options={[{ id: 'month', label: `Monthly · ${PRICE.month}` }, { id: 'year', label: `Yearly · ${PRICE.year} · ${PRICE.saving}` }]} />
          <p className={u.sub}>The change starts at your next payment, on 14 Dec 2026.</p>
          <div className={u.actions}><Button variant="learn" onClick={() => setMode('plan')}>Confirm change</Button><Button variant="link" onClick={() => setMode('plan')}>Cancel</Button></div>
        </>
      ) : (
        <>
          {/* Same rows as the Account card below (10 Nov, Samyak: "fix the layout here"; inline link buttons pushed values out of line). */}
          <div>
            <div className={sc.settingRow}><div><span className={u.strong}>Plan</span><span className={u.sub}>{l.plan === 'trial' ? `Premium trial, then ${PRICE.year} a year` : `Premium, yearly · ${PRICE.year}`}</span></div></div>
            <div className={sc.settingRow}><div><span className={u.strong}>{l.plan === 'trial' ? 'Trial ends' : 'Next payment'}</span><span className={u.sub}>{l.plan === 'trial' ? l.trialEnds : '14 Dec 2026'}</span></div></div>
            <div className={sc.settingRow}><div><span className={u.strong}>Payment method</span><span className={u.sub}>Visa ending 4242</span></div><Button variant="secondary" size={embedded ? "sm" : undefined}>Update</Button></div>
            <div className={sc.settingRow}><div><span className={u.strong}>Last receipt</span><span className={u.sub}>14 Dec 2025 · {PRICE.year}</span></div><Button variant="secondary" size={embedded ? "sm" : undefined}><Icon name="download" size={16} />Download</Button></div>
          </div>
          <div className={u.actions}><Button variant="secondary" onClick={() => setMode('change')}>Change to monthly</Button><Button variant="link" onClick={() => setMode('cancel')}>Cancel Premium</Button></div>
        </>
      )}
    </section>
  )
}

/** Settings > Appearance (10 Nov, Samyak): colour mode and theme. A theme changes the app colour, the side menu and the
 *  logo; rotation colours never change. The "More themes" are Slack's theme list (github.com/sachinh19/slack-themes). */
function Appearance() {
  const a = useAppearance()
  // One list, no "OnCall colours" / "More themes" split (10 Nov, Samyak: "do we need to differentiate the themes like
  // this?"). Navy, the default, first; the rest ordered by hue so neighbours look related; near-greys and black last.
  const hueOf = (h: string) => { const n = parseInt(h.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
    if (d < 40) return 999 + (255 - mx) / 255
    const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (x * 60 + 360) % 360 }
  const list = [PALETTES[0], ...PALETTES.slice(1).sort((x, y) => hueOf(x.main) - hueOf(y.main))]
  // A stored theme that no longer exists (Slack blues, the older Slack list) shows as Navy, which is what applyTheme falls back to.
  const current = PALETTES.some((p) => p.id === a.palette) ? a.palette : 'navy'
  return (
    <Group id="appearance" title="Appearance" sub="Rotation colours never change.">
      <Row name="Colour mode" hint={a.mode === 'system' ? 'Follows your device: ' + (a.dark ? 'dark' : 'light') + ' now.' : a.mode === 'dark' ? 'Dark everywhere.' : 'Light everywhere.'}>
        <Segmented label="Colour mode" value={a.mode} onChange={(v) => a.set({ mode: v as Mode })} options={[{ id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }, { id: 'system', label: 'System' }]} /></Row>
      <div className={st.stack}>
        <div className={st.label}><span className={st.name} id="theme-label">Theme</span><span className={st.hint}>Sets the app colour, the logo and the soft tints behind boxes and menus.</span></div>
        <div className={sc.themeList} style={{ marginTop: 0 }} role="group" aria-labelledby="theme-label">
          {list.map((p) => <ThemeOption key={p.id} p={p} on={current === p.id} onPick={() => a.set({ palette: p.id })} />)}
        </div>
      </div>
    </Group>
  )
}

/** One theme as a colour chip (10 Nov rework, Samyak: "try a better way to list them out"): a dot in the app colour
 *  ringed by the tint it puts behind boxes, then the name. Scannable at a glance; the app itself previews the rest live. */
function ThemeOption({ p, on, onPick }: { p: Palette; on: boolean; onPick: () => void }) {
  const ring = tint(p.tintFrom ?? p.main, 0.9, 0.5)
  return (
    <button type="button" className={sc.themeChip} aria-pressed={on} onClick={onPick}>
      <span className={sc.themeDot} aria-hidden="true" style={{ background: p.main, boxShadow: `0 0 0 4px ${ring}` }} />
      <span>{p.label.replace(' (current)', '')}</span>
      {on && <Icon name="check" size={16} />}
    </button>
  )
}
