// Prototype controls: screen size, brand colour, mode, learner, plan, a jump list of every screen-map state, and
// Admin / Learner site. 12 Nov (Samyak): design system, motion and nurse tips removed from the bar; motion is always
// Lively. Screen (Desktop / Tablet / Phone) added the same day; it's remembered in this browser until changed back.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { STUDENT_ATTEMPTS } from '../data/studentAttempts'
import { PATIENTS } from '../data/catalog'
import type { Learner } from '../types'
import { PALETTES } from '../styles/themes'
import { useAppearance, type Mode } from '../styles/appearance'
import { ALL_PRESETS, GROUPS } from './states'
import { PLANS, SCENARIOS } from './scenarios'
import { DEVICES, frameApi, frameAppearance, readDevice, setFrameInitial, writeDevice, type Device, type FrameApi, type FrameState } from './DeviceFrame'
import { matchScenario, matchState } from './whereAmI'
import { FIXES, fixPlace, presetPlace, savePlace } from './justFixed'
import d from './demo.module.css'
import { setDebriefVersion, useDebriefVersion, useRadarStyle, setRadarStyle } from '../state/prototypeFlags'
import { resetHint } from '../state/hoverHint'
import { hasSimulation } from '../simulation'
import { SET_DEVICE } from '../simulation/device'

import { tipsSeen } from './justFixed'

// 12 Nov (Samyak: "increase the length of learner and choose a state, so that I can see the full name"): each select
// is as wide as the option it shows, so the whole name is visible (capped at 200px since 18 Nov; the full text is in the
// tooltip). The bar scrolls sideways when it runs out of room.
let ruler: CanvasRenderingContext2D | null = null
const fit = (text: string) => {
  ruler ??= document.createElement('canvas').getContext('2d')
  if (!ruler) return undefined
  ruler.font = "13px system-ui, -apple-system, 'Segoe UI', sans-serif"
  return Math.ceil(ruler.measureText(text).width) + 34
}

export function useDemoSettings() {
  // Design system, theme and colour mode live in styles/appearance.ts, shared with Settings > Appearance.
  const a = useAppearance()
  const palette = a.palette, mode = a.mode
  const setPalette = (p: string) => { a.set({ palette: p }); frameAppearance({ palette: p }) }
  const setMode = (m: Mode) => { a.set({ mode: m }); frameAppearance({ mode: m }) }
  // Always Lively. Reduced motion (the OS setting) still turns animation off.
  useEffect(() => { document.documentElement.dataset.motion = 'lively' }, [])
  const [device, setDeviceState] = useState<Device>(readDevice)
  const [reloadKey, setReloadKey] = useState(0)
  const setDevice = (v: Device) => { writeDevice(v); setDeviceState(v) }
  return { palette, setPalette, mode, setMode, device, setDevice, reloadKey, reloadFrame: () => setReloadKey((k) => k + 1) }
}

/** The learner site reads the Admin's edits when the page loads, so going back reloads it. */
function toLearnerSite() {
  location.hash = '#home'
  location.reload()
}

/** What each control does to the app it runs in. The bar uses it directly on Desktop; the copy inside the phone or
 *  tablet frame uses the same actions when the bar asks. */
export function useDemoActions(): FrameApi {
  const { learner, load, route, view, go } = useApp()
  return useMemo(() => ({
    preset: (id: string) => {
      const s = presetPlace(id)
      if (s) load(s.learner, s.route, s.view)
    },
    place: (s: FrameState) => load(s.learner, s.route, s.view),
    scenario: (id: string) => {
      const sc = SCENARIOS.find((s) => s.id === id)
      if (sc) load(sc.build(), route.page === 'visit' ? { page: 'home' } : route, { tipsSeen: tipsSeen(false) })
    },
    plan: (plan: Learner['plan']) => load({ ...learner, plan, trialEnds: plan === 'trial' ? '15 Nov' : learner.trialEnds }, route),
    admin: () => go('admin'),
    snapshot: () => ({ learner, route, view }),
  }), [learner, load, route, view, go])
}

type Settings = ReturnType<typeof useDemoSettings>

export function DemoBar({ palette, setPalette, mode, setMode, device, setDevice, reloadFrame }: Settings) {
  const local = useDemoActions()
  const { learner, route, view, load } = useApp()
  const framed = device !== 'desktop'
  // 12 Nov, later (Samyak: "get rid of the rule… prototype control should be off by default just while we're working
  // here… before we push it, you can add that rule back"): open by default while we work, and remembered in this browser.
  // BEFORE THE NEXT PUSH: back to hidden on every load (useState(false), no storage); see 14_Plan_13_Nov.md.
  const [open, setOpenState] = useState(() => { try { return localStorage.getItem('oncall-demo-open') !== '0' } catch { return true } })
  const setOpen = (v: boolean) => { setOpenState(v); try { localStorage.setItem('oncall-demo-open', v ? '1' : '0') } catch { /* private mode */ } }
  const debriefV = useDebriefVersion()
  // The map's Line / Wedges switch left the bar (18 Nov); anyone left on Wedges goes back to the line.
  const radarS = useRadarStyle()
  useEffect(() => { if (radarS !== 'shape') setRadarStyle('shape') }, [radarS])
  const [more, setMore] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!more) return
    const away = (e: MouseEvent) => { if (!moreRef.current?.contains(e.target as Node)) setMore(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMore(false) }
    document.addEventListener('mousedown', away); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc) }
  }, [more])
  const [scenario, setScenario] = useState('paused')
  const [stateId, setStateId] = useState('')
  // On Phone and Tablet the app runs in the frame; the bar remembers what it last set there.
  const [framePage, setFramePage] = useState('home')
  const [framePlan, setFramePlan] = useState<Learner['plan']>(learner.plan)
  // Where the app is now (the copy in the frame on Phone and Tablet), so the controls follow it as you click around.
  const [frameNow, setFrameNow] = useState<FrameState | null>(null)
  const now = framed ? frameNow : { learner, route, view }
  const shownScenario = now ? matchScenario(now.learner, scenario) : scenario
  const shownPlan = now ? now.learner.plan : framePlan
  const match = now ? matchState(now.route, now.view ?? {}, shownScenario, stateId) : null
  const matched = match ? ALL_PRESETS.find((p) => p.id === match.id) : undefined
  const preset = match?.exact ? matched : undefined
  const lastScenario = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[3]
  const scenarioText = shownScenario ? SCENARIOS.find((s) => s.id === shownScenario)!.label : `${lastScenario.label} (changed)`
  const planText = PLANS.find((p) => p.id === shownPlan)?.label ?? ''
  const stateText = !matched ? 'No state for this screen' : `${match!.exact ? '' : '≈ '}${matched.id} · ${matched.label}`
  const page = framed ? framePage : route.page

  // Copy page (12 Nov, Samyak: "copy the exact page that I'm on… paste it in the chat so I can ask you to fix it").
  // Copies a short note with everything needed to open the same screen again: state, learner, plan, screen size,
  // address, the page's heading and the view details.
  const [copied, setCopied] = useState(false)
  async function copyPage() {
    const doc = framed ? document.querySelector<HTMLIFrameElement>('iframe[data-device]')?.contentDocument : document
    const r = now?.route ?? route
    const heading = doc?.querySelector('main h1, h1')?.textContent?.trim()
    const dialog = doc?.querySelector('[role="dialog"] h2, [role="dialog"] h1')?.textContent?.trim()
    const v = Object.fromEntries(Object.entries(now?.view ?? {}).filter(([k, x]) => k !== 'tipsSeen' && x !== null && x !== undefined && x !== false))
    let viewText = JSON.stringify(v)
    if (viewText.length > 600) viewText = viewText.slice(0, 600) + '…'
    const dev = DEVICES.find((x) => x.id === device)!
    const text = [
      'OnCall prototype, the screen I’m on:',
      `- State: ${stateText}${match && !match.exact ? ' (closest match)' : ''}`,
      `- Learner: ${scenarioText}`,
      `- Plan: ${planText}`,
      `- Screen: ${dev.id === 'desktop' ? `Desktop (${window.innerWidth}px wide)` : dev.label + 'px'}`,
      `- Page: #${r.page}${r.id ? '-' + r.id : ''}${heading ? ` · “${heading}”` : ''}${dialog ? ` · pop-up “${dialog}”` : ''}`,
      `- Brand colour: ${palette} · Mode: ${mode}`,
      `- View: ${viewText}`,
      '',
      'What to fix: ',
    ].join('\n')
    try { await navigator.clipboard.writeText(text) } catch {
      // The published page may not allow the clipboard API; fall back to a hidden text box.
      const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select()
      try { document.execCommand('copy') } finally { t.remove() }
    }
    setCopied(true); setTimeout(() => setCopied(false), 1600)
  }
  const inAdmin = page === 'admin' || page.startsWith('admin-')
  const run = (fn: (a: FrameApi) => void) => { if (framed) { const a = frameApi(); if (a) fn(a) } else fn(local) }

  // 30 Nov (merge, Samyak: "when they're on the home page, we show the top bar for control, and then when they are
  // inside the simulation, it should switch to the bottom control"): inside a simulation visit this bar steps aside and
  // the simulation's own bar (simulation/App.tsx, at the bottom) takes over. On Tablet and Phone the visit runs in the
  // frame, so the outer page keeps only the screen size, at the bottom.
  const where = framed ? frameNow?.route : route
  const inSim = where?.page === 'visit' && hasSimulation(where.id)
  useEffect(() => {
    document.documentElement.style.setProperty('--demo-h', open && !inSim ? '52px' : '0px')
  }, [open, inSim])
  useEffect(() => {
    const on = (e: Event) => setFramePage(String((e as CustomEvent).detail))
    window.addEventListener('oncall-frame-page', on)
    return () => window.removeEventListener('oncall-frame-page', on)
  }, [])
  useEffect(() => {
    const on = (e: Event) => setFrameNow((e as CustomEvent).detail as FrameState)
    window.addEventListener('oncall-frame-state', on)
    return () => window.removeEventListener('oncall-frame-state', on)
  }, [])
  useEffect(() => { if (!framed) setFrameNow(null) }, [framed])
  // Remember where you are in this tab, so a reload comes back here (dev/justFixed.ts).
  useEffect(() => { if (now) savePlace(now) }, [now?.learner, now?.route, now?.view]) // eslint-disable-line react-hooks/exhaustive-deps

  function changeDevice(next: Device) {
    if (next === device) return
    // Carry the learner and page across: from the frame if there is one, otherwise from this page.
    const now = framed ? frameApi()?.snapshot() : { learner, route }
    if (next === 'desktop') { if (now) load(now.learner, now.route, now.view) }
    else { setFrameInitial(now ?? null); if (now) { setFramePlan(now.learner.plan); setFramePage(now.route.page) } }
    setDevice(next)
  }

  // The simulation's bar changes the screen size through this bar, so the learner and page carry across.
  const changeRef = useRef(changeDevice)
  changeRef.current = changeDevice
  useEffect(() => {
    const on = (e: Event) => changeRef.current((e as CustomEvent).detail as Device)
    window.addEventListener(SET_DEVICE, on)
    return () => window.removeEventListener(SET_DEVICE, on)
  }, [])

  if (inSim) {
    if (!framed) return null
    return (
      <div className={d.simScreen} role="group" aria-label="Screen size">
        {DEVICES.map((x) => (
          <button key={x.id} type="button" aria-pressed={device === x.id} onClick={() => changeDevice(x.id)}>{x.id === 'desktop' ? 'Desktop' : x.id === 'tablet' ? 'Tablet' : 'Phone'}</button>
        ))}
      </div>
    )
  }
  if (!open) {
    return <button type="button" className={d.reopen} onClick={() => setOpen(true)}>Prototype controls</button>
  }
  // 18 Nov (Samyak: "the bar is getting way too crowded… I have to scroll and there's things that I don't need maybe"):
  // the bar was 2,414px wide at 1280. It now keeps what's used all the time (screen, learner, state, debrief version,
  // Admin, Go to fix, Copy page) and puts the rest under More. Student attempts joined the state list; the map's
  // Line / Wedges switch left (Wedges was set aside on 17 Nov).
  const pickState = (v: string) => {
    if (v.startsWith('attempt:')) {
      const pid = v.slice(8)
      run((x) => { const s = x.snapshot(); x.place({ ...s, route: { page: 'debrief', id: pid }, view: { tipsSeen: s.view?.tipsSeen } }) })
      return
    }
    const p = ALL_PRESETS.find((x) => x.id === v)
    if (!p) return
    setScenario((SCENARIOS.find((s) => s.id === p.s) ?? SCENARIOS[3]).id)
    setStateId(p.id)
    if (p.plan) setFramePlan(p.plan)
    run((a) => a.preset(p.id))
  }
  return (
    <div className={d.bar} role="region" aria-label="Prototype controls">
      <div className={d.seg} role="group" aria-label="Screen size">
        {DEVICES.map((x) => (
          <button key={x.id} type="button" aria-pressed={device === x.id} onClick={() => changeDevice(x.id)}>{x.id === 'desktop' ? 'Desktop' : x.id === 'tablet' ? 'Tablet' : 'Phone'}</button>
        ))}
      </div>
      <select className={d.sel} aria-label="Learner" title={`Learner: ${scenarioText}`} value={shownScenario ?? ''} style={{ width: fit(scenarioText) }} onChange={(e) => { const id = e.target.value; if (!id) return; setScenario(id); setStateId(''); setFramePlan(SCENARIOS.find((s) => s.id === id)?.build().plan ?? framePlan); run((a) => a.scenario(id)) }}>
        {!shownScenario && <option value="" disabled>{scenarioText}</option>}
        {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
      </select>
      {/* Only an exact match is selected; a near one shows in the first line, so picking it from the list still jumps. */}
      <select className={d.sel} aria-label="Jump to state" title={`Jump to state: ${stateText}`} value={match?.exact ? match.id : ''} style={{ width: fit(stateText) }} onChange={(e) => pickState(e.target.value)}>
        <option value="" disabled>{match?.exact ? 'Choose a state…' : stateText}</option>
        {/* 17 Nov (Samyak: "i dont want to have to hunt down these patients"): a real student attempt's debrief. */}
        <optgroup label="Student debriefs">
          {STUDENT_ATTEMPTS.map((t) => <option key={t.patient} value={`attempt:${t.patient}`}>{PATIENTS[t.patient]?.name ?? t.patient}</option>)}
        </optgroup>
        {GROUPS.map((g) => <optgroup key={g.id} label={`${g.id} · ${g.name}`}>{g.items.map((p) => <option key={p.id} value={p.id}>{p.id} · {p.label}</option>)}</optgroup>)}
      </select>
      {preset?.note && <span className={d.note}>{preset.note}</span>}
      {/* 17 Nov: Current (D) or Coached (no answer key; the professor's hints beside each part). */}
      <div className={d.seg} role="group" aria-label="Debrief version">
        <button type="button" aria-pressed={debriefV === 'current'} onClick={() => setDebriefVersion('current')}>Debrief: Current</button>
        <button type="button" aria-pressed={debriefV === 'coached'} onClick={() => setDebriefVersion('coached')}>Coached</button>
        {/* 18 Nov: Focused (what to change, in a warmer, first-person voice). */}
        <button type="button" aria-pressed={debriefV === 'focus'} onClick={() => setDebriefVersion('focus')}>Focused</button>
      </div>
      <div className={d.end}>
        <button type="button" className={d.admin} aria-pressed={inAdmin} onClick={() => {
          if (!inAdmin) { run((a) => a.admin()); return }
          if (!framed) { toLearnerSite(); return }
          // The copy in the frame restarts (it reads the Admin's edits on load) with the same learner, on Home.
          const now = frameApi()?.snapshot()
          setFrameInitial(now ? { learner: now.learner, route: { page: 'home' } } : null)
          setFramePage('home')
          reloadFrame()
        }}>{inAdmin ? 'Learner site' : 'Admin'}</button>
        {/* 12 Nov (Samyak: "go to fix… is just a button and always takes me to the latest fix that you just did"). */}
        {FIXES[0] && <button type="button" className={[d.copy, d.wide].join(' ')} title={`${FIXES[0].date} · ${FIXES[0].title} (${FIXES[0].state})`} onClick={() => {
          const f = FIXES[0]
          const s = fixPlace(f)
          if (!s) return
          setScenario(f.s ?? ALL_PRESETS.find((p) => p.id === f.state)?.s ?? scenario)
          setStateId(f.state)
          setFramePlan(s.learner.plan)
          run((a) => a.place(s))
        }}>Go to fix</button>}
        <button type="button" className={[d.copy, d.wide].join(' ')} onClick={copyPage} aria-live="polite">{copied ? 'Copied' : 'Copy page'}</button>
        <div className={d.moreWrap} ref={moreRef}>
          <button type="button" className={d.copy} aria-expanded={more} aria-haspopup="true" onClick={() => setMore(!more)}>More <span aria-hidden="true">▾</span></button>
          {more && (
            <div className={d.menu} role="group" aria-label="More prototype controls">
              <label className={d.row}><span>Plan</span>
                <select value={shownPlan} onChange={(e) => { const p = e.target.value as Learner['plan']; setFramePlan(p); run((a) => a.plan(p)) }}>
                  {PLANS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </label>
              <label className={d.row}><span>Brand colour</span>
                <select value={palette} onChange={(e) => setPalette(e.target.value)}>
                  {['OnCall', 'More themes'].map((g) => <optgroup key={g} label={g}>{PALETTES.filter((p) => p.group === g).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</optgroup>)}
                </select>
              </label>
              <label className={d.row}><span>Mode</span>
                <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
                  <option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option>
                </select>
              </label>
              <hr className={d.rule} />
              {/* 13 Nov: the case-to-competency map (dev/CompetencyMap.tsx). */}
              <button type="button" className={d.item} onClick={() => { setMore(false); location.hash = '#competency-map' }}>Open the competency map</button>
              {/* 16 Nov: the debrief's hover hint plays on the first two debriefs only; this plays it again on the next one opened. */}
              <button type="button" className={d.item} onClick={() => { resetHint(); setMore(false) }}>Replay the hover hint</button>
            </div>
          )}
        </div>
        <button type="button" className={d.hide} onClick={() => setOpen(false)} aria-label="Hide prototype controls">Hide</button>
      </div>
    </div>
  )
}
