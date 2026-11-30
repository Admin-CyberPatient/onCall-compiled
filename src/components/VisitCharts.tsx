// Two visit charts (18 Nov, Samyak, from CyberPatient's course statistics):
// - ProgressionChart: the score at each visit number (1st, 2nd, 3rd visit…), a smooth line over a soft area, the target
//   dashed across. Used in Progress: "how your scores get better with each visit".
// - TrendScatter: every visit as a dot over time with a least-squares trend line. Used twice in Portfolio: score over
//   time and time per visit.
// Presentational only: the page passes the numbers. Each chart draws at its box's real width (12px text on a phone),
// plays in once when it scrolls into view, and carries a table for screen readers.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useSeen } from './motion'
import c from './visitCharts.module.css'

function useWidth(min = 260) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(560)
  useLayoutEffect(() => { if (box.current) setW(Math.max(min, Math.round(box.current.getBoundingClientRect().width))) }, [min])
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(min, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [min])
  return { box, w }
}

/** A smooth path through the points (Catmull-Rom as cubic Béziers), never overshooting the 0–100 band by much. */
function smooth(p: [number, number][]) {
  if (p.length < 2) return ''
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d
}

const ord = (n: number) => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th')
export { ord }

/** `best`: the index of the visit that counts (one patient's view); it gets a ring and a Best label. */
export function ProgressionChart({ steps, target, caption, best }: { steps: { n: number; score: number; note?: string }[]; target: number; caption: string; best?: number }) {
  const { box, w } = useWidth()
  const fig = useRef<HTMLElement>(null)
  const seen = useSeen(fig)
  const [hot, setHot] = useState<number | null>(null)
  const H = w < 480 ? 200 : 240, L = 40, R = 18, T = 26, B = 30
  const iw = w - L - R, ih = H - T - B
  const n = steps.length
  // One visit: a single dot in the middle. Otherwise the first visit on the left edge, the last on the right.
  const x = (i: number) => (n === 1 ? L + iw / 2 : L + (i / (n - 1)) * iw)
  const y = (v: number) => T + ih - (v / 100) * ih
  const pts = steps.map((s, i) => [x(i), y(s.score)] as [number, number])
  const line = smooth(pts)
  const area = n > 1 ? `${line}L${x(n - 1).toFixed(1)},${y(0)}L${x(0).toFixed(1)},${y(0)}Z` : ''
  const shown = hot ?? n - 1
  // Many visits (18 Nov): every visit keeps its dot, but labels thin out to every 2nd or 3rd, and the last always shows.
  const every = Math.max(1, Math.ceil(n / (w < 480 ? 5 : 10)))
  const labelled = (i: number) => i === n - 1 || (i % every === 0 && n - 1 - i >= every)
  return (
    <figure ref={fig} className={c.fig} data-seen={seen || undefined}>
      <div ref={box} className={c.box}>
        <svg className={c.svg} width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={caption} onMouseLeave={() => setHot(null)}>
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line x1={L} x2={w - R} y1={y(v)} y2={y(v)} className={v === 0 ? c.base : c.grid} />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" className={c.tick}>{v}</text>
            </g>
          ))}
          <line x1={L} x2={w - R} y1={y(target)} y2={y(target)} className={c.goal} />
          <text x={L + 6} y={y(target) - 6} className={c.goalTick}>Target {target}%</text>
          {seen && <g className={c.wipe}>
            {area && <path d={area} className={c.area} />}
            {line && <path d={line} className={c.line} />}
          </g>}
          {steps.map((s, i) => (
            <g key={s.n}>
              {labelled(i) && <text x={x(i)} y={H - 8} textAnchor="middle" className={c.tick}>{ord(s.n)}</text>}
              {seen && best === i && <circle cx={x(i)} cy={y(s.score)} r={10} className={c.bestRing} />}
              {seen && best === i && i !== shown && <text x={Math.min(w - R - 4, Math.max(L + 4, x(i)))} y={Math.abs(x(i) - x(shown)) < 48 ? y(s.score) + 26 : y(s.score) - 15} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} className={c.bestTick}>Best</text>}
              {seen && <circle cx={x(i)} cy={y(s.score)} r={i === shown ? 6 : 4.5} className={[c.dot, i === shown ? c.dotOn : ''].join(' ')} style={{ animationDelay: `${300 + i * 90}ms` }} />}
              {seen && i === shown && <text x={Math.min(w - R - 4, Math.max(L + 4, x(i)))} y={y(s.score) - 12} textAnchor={i === 0 && n > 1 ? 'start' : i === n - 1 && n > 1 ? 'end' : 'middle'} className={c.val}>{s.score}%{best === i ? ' · Best' : ''}</text>}
              {/* A wide invisible strip per visit, so hover finds it easily. */}
              <rect x={x(i) - (n > 1 ? iw / (n - 1) / 2 : iw / 2)} y={T} width={n > 1 ? iw / (n - 1) : iw} height={ih} fill="transparent" onMouseEnter={() => setHot(i)} />
            </g>
          ))}
        </svg>
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead><tr><th>Visit</th><th>Score</th><th>Note</th></tr></thead>
        <tbody>{steps.map((s, i) => <tr key={s.n}><td>{ord(s.n)}</td><td>{s.score}%{best === i ? ' (best, the one that counts)' : ''}</td><td>{s.note ?? ''}</td></tr>)}</tbody>
      </table>
    </figure>
  )
}

export interface ScatterPoint { x: number; y: number; label: string }

/** Every visit as a dot over time, with a trend line. x is a day number; y is the value; yMax sets the scale. */
export function TrendScatter({ points, yMax, yTicks, fmt, xLabel, trend, caption, legend }: {
  points: ScatterPoint[]; yMax: number; yTicks: number[]; fmt: (v: number) => string; xLabel: (x: number) => string
  trend: { at: (x: number) => number } | null; caption: string; legend: [string, string]
}) {
  const { box, w } = useWidth()
  const fig = useRef<HTMLElement>(null)
  const seen = useSeen(fig)
  const [hot, setHot] = useState<number | null>(null)
  const H = w < 480 ? 210 : 250, L = 54, R = 16, T = 12, B = 30
  const iw = w - L - R, ih = H - T - B
  const xs = points.map((p) => p.x)
  const x0 = Math.min(...xs), x1 = Math.max(...xs)
  const pad = Math.max(2, (x1 - x0) * 0.03)
  const lo = x0 - pad, hi = x1 + pad
  const x = (v: number) => L + ((v - lo) / (hi - lo)) * iw
  const y = (v: number) => T + ih - (Math.min(v, yMax) / yMax) * ih
  // Date ticks spread across: four on a wide chart, three on a phone, and no repeats when the visits span a few days.
  const nT = w < 480 ? 2 : 3
  const xTicks = [...new Set(Array.from({ length: nT + 1 }, (_, k) => Math.round(x0 + ((x1 - x0) * k) / nT)))]
  const h = hot != null ? points[hot] : null
  const clampY = (v: number) => Math.max(0, Math.min(yMax, v))
  return (
    <figure ref={fig} className={c.fig} data-seen={seen || undefined}>
      <p className={c.legend} aria-hidden="true"><span className={c.keyLine} />{legend[0]}<span className={c.keyDot} />{legend[1]}</p>
      <div ref={box} className={c.box}>
        <svg className={c.svg} width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={caption} onMouseLeave={() => setHot(null)}>
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={L} x2={w - R} y1={y(v)} y2={y(v)} className={v === 0 ? c.base : c.gridDash} />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" className={c.tick}>{fmt(v)}</text>
            </g>
          ))}
          {xTicks.map((v, i) => <text key={i} x={x(v)} y={H - 8} textAnchor={i === 0 && xTicks.length > 1 ? 'start' : i === xTicks.length - 1 && xTicks.length > 1 ? 'end' : 'middle'} className={c.tick}>{xLabel(v)}</text>)}
          {seen && points.map((p, i) => (
            <circle key={i} cx={x(p.x)} cy={y(p.y)} r={hot === i ? 7 : points.length > 50 ? 4.25 : 5.5} className={[c.pt, hot === i ? c.ptOn : ''].join(' ')}
              style={{ animationDelay: `${Math.round(((p.x - x0) / Math.max(1, x1 - x0)) * 500)}ms` }}
              onMouseEnter={() => setHot(i)} />
          ))}
          {seen && trend && <line x1={x(x0)} x2={x(x1)} y1={y(clampY(trend.at(x0)))} y2={y(clampY(trend.at(x1)))} className={c.trend} />}
        </svg>
      </div>
      <p className={c.readout} aria-hidden="true">{h ? h.label : 'Point at a dot to see that visit.'}</p>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead><tr><th>Visit</th></tr></thead>
        <tbody>{points.map((p, i) => <tr key={i}><td>{p.label}</td></tr>)}</tbody>
      </table>
    </figure>
  )
}

/** A row of readings above a chart: label, value large, one quiet line. */
export function ChartStats({ items }: { items: { label: ReactNode; value: ReactNode; sub?: ReactNode }[] }) {
  return (
    <dl className={c.stats}>
      {items.map((it, i) => (
        <div key={i} className={c.stat}>
          <dt className={c.statL}>{it.label}</dt>
          <dd className={c.statV}>{it.value}{it.sub && <span className={c.statS}>{it.sub}</span>}</dd>
        </div>
      ))}
    </dl>
  )
}
