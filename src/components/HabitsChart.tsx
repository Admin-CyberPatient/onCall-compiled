// Clinical habits chart, in the style of SteamDB's charts (Samyak's comment on the published prototype, 9 Nov):
// a slim line of hours with patients in the 7 days up to each day (what the activity index reads) against the
// learner's weekly goal, range buttons above (1W / 1M / 3M / All, only those the history is long enough for), and an
// overview strip of the whole history below: drag the window to pan, drag its edges to zoom, or click the strip to jump.
// The y scale stays the same at every zoom so weeks can be compared. A table of weekly totals carries the data for
// screen readers; the window's edges are keyboard sliders.
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { DayHours } from '../data/activity'
import { fmtHours, rollingWeek } from '../data/activity'
import s from './habits.module.css'
import { still, useSeen } from './motion'

const RANGES = [{ id: '1W', days: 7, name: 'last week' }, { id: '1M', days: 30, name: 'last month' }, { id: '3M', days: 91, name: 'last 3 months' }]
const MIN_SPAN = 6 // a window is at least 7 days

/** 0 → 1 once on mount, 650 ms ease-out (11 Nov: the line draws in and the reading counts up). 1 at once without motion. */
function useIntro(seen = true) {
  const [t, setT] = useState(() => (still() ? 1 : 0))
  useEffect(() => {
    if (still()) { setT(1); return }
    if (!seen) return // 12 Nov: waits until the chart is on screen
    let raf = 0
    const t0 = performance.now() + 120
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 650))
      setT(1 - Math.pow(1 - k, 3))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen])
  return t
}

/** One reading in the Clinical habits header: a small label, the value large, one quiet line under it.
 *  12 Nov (Samyak, /impeccable: "no hierarchy… looks like you put text on top of each other"): the habit word and the
 *  hours used to be two stacked label-and-value lines in different shapes. Now both are this one shape, side by side. */
export function HabitStat({ label, value, sub, live }: { label: ReactNode; value: ReactNode; sub: ReactNode; live?: boolean }) {
  return (
    <div className={s.stat}>
      <div className={s.statL}>{label}</div>
      <div className={s.statV} aria-live={live ? 'polite' : undefined}>{value}</div>
      <div className={s.statS}>{sub}</div>
    </div>
  )
}

export function HabitsChart({ days, target, lead }: { days: DayHours[]; target: number; lead?: ReactNode }) {
  // Only days up to today are plotted.
  const past = useMemo(() => days.filter((d) => d.hours != null), [days])
  const roll = useMemo(() => rollingWeek(past) as number[], [past])
  const n = past.length
  const last = n - 1
  const ranges = RANGES.filter((r) => r.days < n)
  const zoomable = n > 7

  const [win, setWin] = useState<[number, number]>(() => [Math.max(0, last - 29), last])
  useEffect(() => { setWin([Math.max(0, last - 29), last]) }, [last])
  const [a, b] = win
  const [hover, setHover] = useState<number | null>(null)

  // Draw at the box's real width so text stays 12px on a phone.
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(560)
  // Measured before the first paint (phone pass, 12 Nov), so a phone never sees one frame at 560px.
  useLayoutEffect(() => { if (box.current) setW(Math.max(240, Math.round(box.current.getBoundingClientRect().width))) }, [])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // 11 Nov (Samyak: "increase the height of the graph… add more hours in the y-axis… very cramped"): taller (it fills
  // the space beside the calendar), a line every hour (every 2 h past 8 h), the goal labelled at its right-hand end.
  const top = Math.max(target * 1.25, ...roll)
  const step = top <= 8 ? 1 : top <= 16 ? 2 : 5
  const yMax = Math.ceil(top / step) * step
  const H = w < 480 ? 190 : 236, L = 34, R = 52, T = 10, B = 24
  const clip = useId().replace(/:/g, '')
  const figRef = useRef<HTMLElement>(null)
  const intro = useIntro(useSeen(figRef))
  const iw = w - L - R, ih = H - T - B
  const span = Math.max(1, b - a)
  const x = (i: number) => L + ((i - a) / span) * iw
  const y = (v: number) => T + ih - (v / yMax) * ih
  const idx = Array.from({ length: b - a + 1 }, (_, k) => a + k)
  const line = idx.map((i, k) => `${k ? 'L' : 'M'}${x(i).toFixed(1)},${y(roll[i]).toFixed(1)}`).join('')
  const area = `${line}L${x(b).toFixed(1)},${y(0)}L${x(a).toFixed(1)},${y(0)}Z`
  const labelsAt = [...new Set([a, Math.round(a + span / 3), Math.round(a + (2 * span) / 3), b])]
  const ticks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, k) => k * step)

  const shown = hover ?? b
  const d = past[shown]
  const active = ranges.find((r) => b === last && b - a + 1 === r.days)?.id ?? (a === 0 && b === last ? 'All' : null)
  const pick = (daysBack: number | null) => setWin([daysBack == null ? 0 : Math.max(0, last - daysBack + 1), last])

  const pointToIndex = (clientX: number, el: Element, lo: number, hi: number, left: number, width: number) => {
    const r = el.getBoundingClientRect()
    const f = (clientX - r.left - left) / width
    return Math.max(lo, Math.min(hi, Math.round(lo + f * (hi - lo))))
  }

  // Overview strip: the whole history.
  const NH = 36
  const nx = (i: number) => L + (i / Math.max(1, last)) * iw
  const ny = (v: number) => 4 + (NH - 8) - (v / yMax) * (NH - 8)
  const nLine = past.map((_, i) => `${i ? 'L' : 'M'}${nx(i).toFixed(1)},${ny(roll[i]).toFixed(1)}`).join('')
  const nArea = `${nLine}L${nx(last).toFixed(1)},${NH - 4}L${nx(0).toFixed(1)},${NH - 4}Z`
  const drag = useRef<{ mode: 'a' | 'b' | 'pan'; grab: number; a: number; b: number } | null>(null)
  const toIdx = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    return Math.max(0, Math.min(last, ((clientX - r.left - L) / iw) * last))
  }
  const setClamped = (na: number, nb: number) => {
    na = Math.round(na); nb = Math.round(nb)
    if (nb - na < MIN_SPAN) return
    setWin([Math.max(0, na), Math.min(last, nb)])
  }
  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const i = toIdx(e.clientX, e.currentTarget)
    const px = (k: number) => Math.abs(nx(i) - nx(k))
    const mode: 'a' | 'b' | 'pan' = px(a) < 12 ? 'a' : px(b) < 12 ? 'b' : 'pan'
    if (mode === 'pan' && (i < a || i > b)) {
      // Jump: centre the window where the strip was clicked.
      const half = (b - a) / 2
      const na = Math.max(0, Math.min(last - (b - a), i - half))
      setWin([Math.round(na), Math.round(na + (b - a))])
      drag.current = { mode, grab: i, a: Math.round(na), b: Math.round(na + (b - a)) }
    } else drag.current = { mode, grab: i, a, b }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const g = drag.current
    if (!g) return
    const i = toIdx(e.clientX, e.currentTarget)
    if (g.mode === 'a') setClamped(Math.min(i, g.b - MIN_SPAN), g.b)
    else if (g.mode === 'b') setClamped(g.a, Math.max(i, g.a + MIN_SPAN))
    else {
      const len = g.b - g.a
      const na = Math.max(0, Math.min(last - len, g.a + (i - g.grab)))
      setWin([Math.round(na), Math.round(na) + len])
    }
  }
  const onUp = () => { drag.current = null }
  const key = (edge: 'a' | 'b' | 'pan') => (e: React.KeyboardEvent) => {
    const by = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'PageDown' ? -7 : e.key === 'PageUp' ? 7 : 0
    if (!by) return
    e.preventDefault()
    if (edge === 'a') setClamped(Math.max(0, Math.min(a + by, b - MIN_SPAN)), b)
    else if (edge === 'b') setClamped(a, Math.min(last, Math.max(b + by, a + MIN_SPAN)))
    else { const len = b - a; const na = Math.max(0, Math.min(last - len, a + by)); setWin([na, na + len]) }
  }

  // Weekly totals for the table (Monday to Sunday).
  const weeks: { from: string; hours: number }[] = []
  past.forEach((p, i) => { if (i % 7 === 0) weeks.push({ from: `${p.dow} ${p.label}`, hours: 0 }); weeks[weeks.length - 1].hours += p.hours ?? 0 })

  return (
    <figure ref={figRef} className={s.fig}>
      <div className={s.head}>
        {/* 11 Nov distill (Samyak: "very confusing to read the legends"): a plain title, one reading, the goal labelled on
            its own line, and no separate key. */}
        {/* Distilled again 11 Nov (Samyak: "very, very hard to read"): the name, then the reading set large with one plain
            line under it. Hovering the chart changes the reading to that week. */}
        <div className={s.stats}>
          {lead}
          <HabitStat
            label={<h3 className={s.name}>Hours with patients</h3>}
            value={fmtHours(hover == null ? Math.round(roll[shown] * intro * 10) / 10 : roll[shown])}
            sub={<>{d.today && hover == null ? 'Last 7 days' : `7 days to ${d.dow} ${d.label}`} · target {fmtHours(target)}</>}
          />
        </div>
        {zoomable && (
          <div className={s.ranges} role="group" aria-label="Time range">
            {ranges.map((r) => <button key={r.id} type="button" className={s.range} aria-pressed={active === r.id} aria-label={`Show the ${r.name}`} onClick={() => pick(r.days)}>{r.id}</button>)}
            <button type="button" className={s.range} aria-pressed={active === 'All'} aria-label="Show everything since you started" onClick={() => pick(null)}>All</button>
          </div>
        )}
      </div>
      <div ref={box} className={s.box}>
        <svg width={w} height={H} className={s.svg} role="img" tabIndex={0}
          aria-label={`Hours with patients in each 7 days, ${past[a].label} to ${past[b].label}. Weekly target ${fmtHours(target)}. Use the left and right arrows to read each day.`}
          onPointerMove={(e) => setHover(pointToIndex(e.clientX, e.currentTarget, a, b, L, iw))}
          onPointerLeave={() => setHover(null)}
          onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setHover((h) => Math.max(a, Math.min(b, (h ?? b) + (e.key === 'ArrowLeft' ? -1 : 1)))) } }}
          onBlur={() => setHover(null)}>
          {ticks.map((t, k) => (
            <g key={t} className={s.gridIn} style={{ animationDelay: `${k * 30}ms` }}>
              <line x1={L} x2={w - R} y1={y(t)} y2={y(t)} className={t === 0 ? s.base : s.grid} />
              <text x={L - 6} y={y(t) + 4} className={s.tick} textAnchor="end">{t === 0 ? '0' : `${t} h`}</text>
            </g>
          ))}
          <line x1={L} x2={w - R} y1={y(target)} y2={y(target)} className={s.goal} />
          {/* The goal is named in the right-hand margin, beside its line, so the data never runs over the label. */}
          {/* 12 Nov (Samyak, comment: "weekly target or something more apt"): was "Goal". Two short lines fit the margin. */}
          <text x={w - R + 6} y={y(target) - 3} className={s.goalTick}><tspan x={w - R + 6}>Weekly</tspan><tspan x={w - R + 6} dy={13}>target</tspan></text>
          {/* One wipe, left to right, reveals the area and the line together. */}
          <clipPath id={clip}><rect className={s.wipe} x={L} y={0} width={iw + 2} height={H} /></clipPath>
          <g clipPath={`url(#${clip})`}>
            <path d={area} className={s.area} />
            <path d={line} className={s.line} />
          </g>
          {hover == null && <circle cx={x(b)} cy={y(roll[b])} r={4.5} className={s.today} />}
          {labelsAt.map((i, k) => (
            <text key={i} x={x(i)} y={H - 6} className={s.tick} textAnchor={k === 0 ? 'start' : k === labelsAt.length - 1 ? 'end' : 'middle'}>{past[i].label}</text>
          ))}
          {hover != null && (
            <g aria-hidden="true">
              <line x1={x(hover)} x2={x(hover)} y1={T} y2={T + ih} className={s.guide} />
              <circle cx={x(hover)} cy={y(roll[hover])} r={4} className={s.dot} />
            </g>
          )}
        </svg>
        {zoomable && (
          <svg width={w} height={NH} className={s.nav} aria-label="Overview of everything since you started"
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <path d={nArea} className={s.navArea} />
            <path d={nLine} className={s.navLine} />
            <rect x={L} y={0} width={Math.max(0, nx(a) - L)} height={NH} className={s.shade} />
            <rect x={nx(b)} y={0} width={Math.max(0, w - R - nx(b))} height={NH} className={s.shade} />
            <rect x={nx(a)} y={0.5} width={Math.max(1, nx(b) - nx(a))} height={NH - 1} rx={4} className={s.win}
              role="slider" tabIndex={0} aria-label="Shown range" aria-valuemin={0} aria-valuemax={last} aria-valuenow={a}
              aria-valuetext={`${past[a].label} to ${past[b].label}`} onKeyDown={key('pan')} />
            {(['a', 'b'] as const).map((edge) => {
              const i = edge === 'a' ? a : b
              return (
                <rect key={edge} x={nx(i) - 4} y={NH / 2 - 10} width={8} height={20} rx={3} className={s.handle}
                  role="slider" tabIndex={0} aria-label={edge === 'a' ? 'Start of shown range' : 'End of shown range'}
                  aria-valuemin={0} aria-valuemax={last} aria-valuenow={i} aria-valuetext={`${past[i].dow} ${past[i].label}`} onKeyDown={key(edge)} />
              )
            })}
          </svg>
        )}
      </div>
      <figcaption className={s.key}>Each point is the total for the 7 days before it.{zoomable ? ' Drag the strip to look at other weeks.' : ''}</figcaption>
      <div className="sr-only"><table>
        <caption>Hours with patients each week since you started</caption>
        <thead><tr><th scope="col">Week from</th><th scope="col">Hours</th></tr></thead>
        <tbody>{weeks.map((k) => <tr key={k.from}><th scope="row">{k.from}</th><td>{k.hours ? fmtHours(Math.round(k.hours * 10) / 10) : 'none'}</td></tr>)}</tbody>
      </table></div>
    </figure>
  )
}
