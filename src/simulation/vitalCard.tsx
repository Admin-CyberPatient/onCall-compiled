// A vital sign's reading, shown on the patient and written into the chart (25 Nov, Samyak). Vital signs are the only
// exam results the simulation gives you: you take them, then see the real value so you can check yourself. Everything
// else you work out and write down. So the reading plays as a small story on the picture:
//   1. Measuring: the tool's icon moves (the same motion as its hover) while the value counts up to the reading.
//   2. Writing in the chart: a pen line draws under the value; the chart shows a row being written.
//   3. The reading flies to the chart's Vital signs (or to the Patient chart button when the chart is closed),
//      lands there with a highlight, and the card says it's saved.
// The chart keeps a row hidden while it's being written (useWriting), so it appears when the reading lands.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Icon } from './icons'
import { ReportFlag } from './report'

/* ---------- Which vital signs are on their way into the chart ---------- */
const writing = new Set<string>()
const fresh = new Set<string>()
let version = 0
const listeners = new Set<() => void>()
const emit = () => { version++; listeners.forEach((f) => f()) }
const begin = (label: string) => { writing.add(label); emit() }
const land = (label: string) => {
  if (!writing.delete(label)) return
  fresh.add(label); emit()
  window.setTimeout(() => { fresh.delete(label); emit() }, 1800)
}
/** For the chart: rows still being written, and rows that just landed (for their highlight). */
export function useWriting() {
  useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f) } }, () => version)
  return { writing, fresh }
}

/* ---------- The reading ---------- */
export type Reading = { n: number; label: string; icon: string; finding: string }

const UNITS: [RegExp, string][] = [[/^(beats |breaths )?per minute/i, '/min'], [/^mmHg/i, 'mmHg'], [/^%/, '%'], [/^°C/, '°C'], [/^kg/i, 'kg']]
/** "118/76 mmHg, right arm, sitting." → value 118/76, unit mmHg, note "Right arm, sitting". */
export function splitReading(finding: string) {
  const m = finding.match(/(\d+(?:\.\d+)?(?:\/\d+)?)\s*(.*)$/)
  if (!m) return { value: '', unit: '', note: finding.replace(/\.$/, '') }
  let rest = m[2].trim(), unit = ''
  for (const [re, u] of UNITS) { const x = rest.match(re); if (x) { unit = u; rest = rest.slice(x[0].length); break } }
  rest = rest.replace(/^[\s,.]+/, '').replace(/\.$/, '')
  return { value: m[1], unit, note: rest ? rest[0].toUpperCase() + rest.slice(1) : '' }
}

/** Counts each number in the value up to its reading. */
function useCountUp(value: string, ms: number) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setT(1); return }
    let raf = 0; const t0 = performance.now()
    const tick = (now: number) => { const p = Math.min(1, (now - t0) / ms); setT(1 - Math.pow(1 - p, 3)); if (p < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return value.replace(/\d+(?:\.\d+)?/g, (n) => {
    const dp = n.includes('.') ? n.split('.')[1].length : 0
    const x = Number(n), from = x * 0.6
    return (from + (x - from) * t).toFixed(dp)
  })
}

const visible = (el: Element | null) => {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return r.width && r.height && r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight ? r : null
}

type Phase = 'measuring' | 'writing' | 'saved'
export function VitalCard({ reading }: { reading: Reading }) {
  const { label, icon, finding } = reading
  const { value, unit, note } = splitReading(finding)
  const [phase, setPhase] = useState<Phase>('measuring')
  const shown = useCountUp(value, 900)
  const valueEl = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    begin(label)
    const timers: number[] = []
    let fly: Animation | null = null
    let ghost: HTMLElement | null = null
    timers.push(window.setTimeout(() => setPhase('writing'), calm ? 200 : 1100))
    timers.push(window.setTimeout(() => {
      const from = visible(valueEl.current)
      const to = visible(document.querySelector('#oc-chart .oc-vitals'))
        ?? visible(document.querySelector('#oc-chart [data-tab="Physical Exam"]'))
        ?? visible(document.querySelector('.oc-chart-fab'))
      if (calm || !from || !to) { land(label); setPhase('saved'); return }
      // The reading itself travels: a chip with its name and value, from the card to the chart.
      ghost = document.createElement('div')
      ghost.className = 'oc-vital-fly'
      ghost.textContent = `${label} · ${value}${unit && unit !== '%' && unit !== '°C' ? ' ' : ''}${unit}`
      document.body.appendChild(ghost)
      const g = ghost.getBoundingClientRect()
      const x0 = from.left, y0 = from.top + from.height / 2 - g.height / 2
      const x1 = to.left + 8, y1 = to.top + Math.min(to.height / 2, 14) - g.height / 2
      ghost.style.left = `${x0}px`; ghost.style.top = `${y0}px`
      fly = ghost.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 0 },
        { transform: 'translate(0, -6px) scale(1.04)', opacity: 1, offset: 0.15 },
        { transform: `translate(${x1 - x0}px, ${y1 - y0}px) scale(0.82)`, opacity: 1, offset: 0.85 },
        { transform: `translate(${x1 - x0}px, ${y1 - y0}px) scale(0.82)`, opacity: 0 },
      ], { duration: 850, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' })
      fly.onfinish = () => { ghost?.remove(); ghost = null; land(label); setPhase('saved') }
    }, calm ? 400 : 2100))
    return () => { timers.forEach(clearTimeout); fly?.cancel(); ghost?.remove(); land(label) }
  }, [reading.n, label, value, unit])

  return (
    <div className={`oc-vital oc-vital-${phase} ${phase === 'measuring' ? 'oc-vital-live' : ''}`} role="status" aria-live="polite">
      <p className="oc-vital-h"><span className="oc-vital-ico"><Icon name={icon} size={26} /></span>{label}<ReportFlag className="oc-flag-vital" target={{ kind: 'vital', what: label, shown: finding }} /></p>
      <p className="oc-vital-v" ref={valueEl}>
        <strong>{value ? shown : note}</strong>{unit && <span>{unit}</span>}
      </p>
      {value && note && <p className="oc-vital-note">{note}</p>}
      <p className="oc-vital-s">
        {phase === 'measuring' && <><span className="oc-vital-dots" aria-hidden="true"><i /><i /><i /></span>Measuring</>}
        {phase === 'writing' && <><Icon name="pen" size={14} stroke={2} />Writing it in the chart<span className="oc-vital-pen" aria-hidden="true" /></>}
        {phase === 'saved' && <><Icon name="check" size={14} stroke={2.6} />Saved in the chart</>}
      </p>
    </div>
  )
}
