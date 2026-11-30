// Competency radar, ported from Radar.dc.html. 0–100, target ring at 80. One style for every score, however many
// patients it comes from (11 Nov, Samyak: "it's fine if the data only comes from one patient").
import { useEffect, useRef, useState } from 'react'
import { still, useSeen } from './motion'
import { WithInfo } from './InfoTip'
import { useRadarStyle } from '../state/prototypeFlags'
import r from './radar.module.css'
import u0 from './ui.module.css'

export interface CompScore { score: number | null; n: number }
const FULL = ['History taking', 'Physical exam', 'Decision making', 'Management', 'Treatment', 'Documentation']

interface Props {
  /** The target ring, % (12 Nov: each rotation can set its own; 80 by default). */
  target?: number
  scores: CompScore[]
  /** Faint "where you started" (or "before") shape. */
  start?: (number | null)[] | null
  startLabel?: string
  /** The legend's name for the current shape (16 Nov: a debrief says "This visit"). */
  nowLabel?: string
  /** 16 Nov (Samyak: "Ideally it's called EPA 1: History Taking… 6 EPAs, 1 for each competency"): name each axis by its
   *  EPA number. On the rotation dashboard and Progress. */
  epa?: boolean
  /** Kept for callers; every radar is drawn the same now (no one-patient style, 11 Nov). */
  simple?: boolean
  /** Highlight one axis label from outside (e.g. a hovered list row). */
  active?: number | null
  /** Hide the legend under the chart. */
  noLegend?: boolean
  /** An example shape only (an empty map's silhouette): no dots, no scores, nothing to point at. */
  ghost?: boolean
  ink?: string
  labels?: boolean
  maxWidth?: number
  onPick?: (i: number) => void
  /** Tells the page which skill is pointed at on the chart (17 Nov: the debrief mutes the other table rows). */
  onHover?: (i: number | null) => void
  /** Changing this replays the grow animation. */
  animKey?: string | number
  caption: string
}

/** Load animation (11 Nov, Samyak, /impeccable: "animating to its current position… when they load the page"): each
 *  skill climbs from the centre to its own score, one after another round the circle, 0.6 s each, 45 ms apart. Returns
 *  0–1 per axis. Lands at 1 at once with reduced motion or Motion "none". Replays when `key` changes. */
function useClimb(n: number, key: unknown, seen = true) {
  const [k, setK] = useState<number[]>(() => Array(n).fill(still() ? 1 : 0))
  useEffect(() => {
    if (still()) { setK(Array(n).fill(1)); return }
    // 12 Nov: waits until the radar is on screen (phones and tablets scroll to it), then climbs.
    if (!seen) { setK(Array(n).fill(0)); return }
    let raf = 0
    const t0 = performance.now() + 60
    const tick = (t: number) => {
      const next = Array.from({ length: n }, (_, i) => {
        const x = Math.min(1, Math.max(0, (t - t0 - i * 45) / 600))
        return 1 - Math.pow(1 - x, 3)
      })
      setK(next)
      if (next[n - 1] < 1) raf = requestAnimationFrame(tick)
    }
    setK(Array(n).fill(0))
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [n, key, seen])
  return k
}

export function Radar({ scores, start, startLabel = 'Where you started', nowLabel = 'Now', epa = false, ink = 'var(--learn)', labels = true, maxWidth = 340, onPick, animKey, caption, active = null, noLegend = false, ghost = false, target = 80, onHover }: Props) {
  const [hoverOwn, setHoverOwn] = useState<number | null>(null)
  const setHover = (i: number | null) => { setHoverOwn(i); onHover?.(i) }
  const hover = hoverOwn ?? active
  const name = (i: number) => (epa ? `EPA ${i + 1}: ${FULL[i]}` : FULL[i])
  const N = FULL.length, W = labels ? 360 : 300, H = 300, cx = W / 2, cy = 152, R = labels ? 92 : 124
  // 17 Nov: a 0 is a real score, so it sits at the centre (Samyak: "True 0 at the centre", after an inner-ring floor
  // read as "not scored"). It gets a solid dot and an amber 0% so the dip reads as deliberate.
  const FLOOR = 0
  const pt = (i: number, v: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N, d = R * (FLOOR + ((1 - FLOOR) * v) / 100)
    return [cx + d * Math.cos(a), cy + d * Math.sin(a)]
  }
  const f = (p: [number, number]) => p[0].toFixed(1) + ',' + p[1].toFixed(1)
  const ring = (v: number) => Array.from({ length: N }, (_, i) => f(pt(i, v))).join(' ')
  const now = scores.map((c, i) => pt(i, c.score ?? 0))
  const fig = useRef<HTMLElement>(null)
  const climb = useClimb(N, animKey, useSeen(fig))
  const shown = scores.map((c, i) => pt(i, (c.score ?? 0) * climb[i]))
  // A skill this visit didn't test (17 Nov: Documentation with no chart) is left out of the line: its neighbours are
  // joined by a dashed line, and its label shows "–". The fill covers only the skills that were tested.
  const tested = scores.map((c, i) => (ghost || c.score != null ? i : -1)).filter((i) => i >= 0)
  const links = tested.map((i, k) => { const j = tested[(k + 1) % tested.length]; return { a: shown[i], b: shown[j], skip: (j - i + N) % N !== 1 } })
  const startPts = start ? start.map((v, i) => f(pt(i, v ?? scores[i].score ?? 0))).join(' ') : null
  // Wedges (17 Nov, Samyak: "when someone gets a score of 0, the radar looks super weird"): each skill is its own wedge,
  // filled out from a small hub to its score, on a pale track to 100. A 0 is an empty track, never a collapse to the
  // centre; a skill not tested is a dashed outline. The target is a circle; a start shape is a dashed arc per wedge.
  const wedges = useRadarStyle() === 'wedges'
  const HUB = 14, rad = (v: number) => (R * (HUB + ((100 - HUB) * v) / 100)) / 100
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / N
  const GAP = 0.05
  const at = (a: number, d: number) => (cx + d * Math.cos(a)).toFixed(1) + ' ' + (cy + d * Math.sin(a)).toFixed(1)
  const sector = (i: number, r1: number, r2: number) => {
    const a0 = ang(i) - Math.PI / N + GAP, a1 = ang(i) + Math.PI / N - GAP
    return `M${at(a0, r2)} A${r2} ${r2} 0 0 1 ${at(a1, r2)} L${at(a1, r1)} A${r1} ${r1} 0 0 0 ${at(a0, r1)}Z`
  }
  const arc = (i: number, d: number) => { const a0 = ang(i) - Math.PI / N + GAP, a1 = ang(i) + Math.PI / N - GAP; return `M${at(a0, d)} A${d} ${d} 0 0 1 ${at(a1, d)}` }
  const hitAt = (i: number): [number, number] => (wedges ? [cx + rad(55) * Math.cos(ang(i)), cy + rad(55) * Math.sin(ang(i))] : now[i])

  return (
    <figure ref={fig} className={r.fig} style={{ maxWidth: Math.round((maxWidth * W) / 300) }}>
      <div className={r.box}>
        <svg viewBox={`0 0 ${W} ${H}`} className={r.svg} aria-hidden="true">
          {wedges ? (
            <g>
              {scores.map((c, i) => { const none = c.score == null && !ghost; return <path key={'t' + i} d={sector(i, rad(0), rad(100))} fill={none ? 'none' : 'var(--hair)'} fillOpacity={0.6} stroke={none ? '#9a9a9a' : 'none'} strokeWidth="1.2" strokeDasharray="3 3" /> })}
              {scores.map((c, i) => c.score == null || ghost || c.score * climb[i] < 0.5 ? null : <path key={'v' + i} d={sector(i, rad(0), rad(c.score * climb[i]))} fill={ink} fillOpacity={hover != null && hover !== i ? 0.35 : 0.72} />)}
              {/* Scale rings cut through track and fill, so each wedge reads as a measure, not a slice. */}
              {[25, 50, 75].map((v) => <circle key={'r' + v} cx={cx} cy={cy} r={rad(v)} fill="none" stroke="var(--surface, #fff)" strokeWidth="1.2" />)}
              {ghost && scores.map((c, i) => <path key={'g' + i} d={sector(i, rad(0), rad((c.score ?? 0) * climb[i]))} fill={ink} fillOpacity={0.25} />)}
              {start && start.map((v, i) => v == null ? null : <path key={'s' + i} d={arc(i, rad(v))} fill="none" stroke="#5f5f5f" strokeWidth="1.8" strokeDasharray="4 3" />)}
              <circle className={r.targetDraw} cx={cx} cy={cy} r={rad(target)} pathLength={1} fill="none" stroke="#6b6b6b" strokeWidth="2" />
              {!ghost && hover != null && scores[hover]?.score != null && <path className={r.focus} d={sector(hover, rad(0), rad(100))} fill="none" stroke={ink} strokeWidth="2" />}
            </g>
          ) : <>
          <g key={'grid' + String(animKey)}>
            {[20, 40, 60, 100].map((v, k) => <polygon key={v} className={r.gridIn} style={{ animationDelay: `${k * 50}ms` }} points={ring(v)} fill="none" stroke="var(--hair)" strokeWidth="1" />)}
            {Array.from({ length: N }, (_, i) => { const p = pt(i, 100), q = pt(i, 0); return <line key={i} className={r.gridIn} x1={q[0]} y1={q[1]} x2={p[0]} y2={p[1]} stroke="var(--hair)" strokeWidth="1" /> })}
            {/* The target ring draws itself round once the grid is in. */}
            <polygon className={r.targetDraw} points={ring(target)} pathLength={1} fill="none" stroke="#8a8a8a" strokeWidth="2" />
            {startPts && <polygon className={r.startIn} points={startPts} fill="rgba(120,120,120,0.10)" stroke="#7d7d7d" strokeWidth="1.5" strokeDasharray="4 3" />}
          </g>
          <g>
            {tested.length > 2 && <polygon points={tested.map((i) => f(shown[i])).join(' ')} fill={ink} fillOpacity="0.14" stroke="none" />}
            {tested.length > 1 && links.map((l, k) => <line key={k} x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} stroke={ink} strokeWidth={l.skip ? 1.5 : 2.5} strokeLinecap="round" strokeDasharray={l.skip ? '3 4' : undefined} opacity={l.skip ? 0.6 : 1} />)}
            {!ghost && shown.map((p, i) => scores[i].score == null ? null : (
              <circle key={i} data-radar-i={i} cx={p[0]} cy={p[1]} r={climb[i] > 0 ? 4 : 0} fill={ink} opacity={hover != null && hover !== i ? 0.3 : 1} />
            ))}
          </g>
          {/* 16 Nov (Samyak: "if I'm hovering over 2, which is physical exam… I would also like the physical exam section in
              the radar to be highlighted"): the pointed-at skill, from a row outside or the corner itself, gets its spoke
              drawn in and a larger dot. */}
          {!ghost && hover != null && scores[hover]?.score != null && (
            <g className={r.focus} aria-hidden="true">
              <line x1={pt(hover, 0)[0]} y1={pt(hover, 0)[1]} x2={shown[hover][0]} y2={shown[hover][1]} stroke={ink} strokeWidth="2" strokeLinecap="round" />
              <circle cx={shown[hover][0]} cy={shown[hover][1]} r="7" fill={ink} stroke="var(--surface, #fff)" strokeWidth="2.5" />
            </g>
          )}
          </>}
        </svg>
        {labels && scores.map((c, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / N, cos = Math.cos(a), sin = Math.sin(a), d = R + 10
          const x = cx + d * cos, y = cy + d * sin
          const side = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'
          const tx = side === 'start' ? '0' : side === 'end' ? '-100%' : '-50%'
          const ty = sin < -0.5 ? '-100%' : sin > 0.5 ? '0' : '-50%'
          return (
            <span key={i} data-radar-i={i} className={[r.label, epa ? r.labelEpa : '', hover != null && hover !== i ? r.labelDim : ''].join(' ')} style={{ left: (x / W) * 100 + '%', top: (y / H) * 100 + '%', transform: `translate(${tx},${ty})`, alignItems: side === 'start' ? 'flex-start' : side === 'end' ? 'flex-end' : 'center' }} aria-hidden="true">
              <span className={hover === i ? r.labelOn : r.labelName} style={{ textAlign: side === 'start' ? 'left' : side === 'end' ? 'right' : 'center' }}>{epa ? <><span className={side === 'middle' ? undefined : r.epaNo}>EPA {i + 1}: </span>{FULL[i]}</> : FULL[i]}</span>
              <span className={[r.pct, hover === i ? r.pctOn : '', c.score === 0 && !ghost ? r.pctZero : ''].join(' ')} style={{ opacity: Math.min(1, climb[i] * 4) }}>{c.score == null || ghost ? '–' : Math.round(c.score * climb[i]) + '%'}</span>
            </span>
          )
        })}
        {!ghost && scores.map((c, i) => {
          const p = hitAt(i)
          const label = `${name(i)}, ${c.score == null ? 'not scored yet' : c.score + '%, ' + (c.score >= target ? 'at target' : target - c.score + ' points to target')}`
          const Tag = onPick ? 'button' : 'span'
          return (
            <Tag key={i} type={onPick ? 'button' : undefined} className={r.hit} aria-label={onPick ? label + '. Open details.' : undefined}
              style={{ left: (p[0] / W) * 100 + '%', top: (p[1] / H) * 100 + '%' }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
              onClick={onPick ? () => onPick(i) : undefined} />
          )
        })}
        {hoverOwn != null && (() => {
          const hover = hoverOwn
          const c = scores[hover], p = hitAt(hover), below = p[1] < cy
          return (
            <div className={r.tip} style={{ left: (p[0] / W) * 100 + '%', top: (p[1] / H) * 100 + '%', transform: `translate(-50%, ${below ? '22px' : 'calc(-100% - 22px)'})` }} role="presentation">
              <strong>{name(hover)}</strong>
              <span>{c.score == null ? 'Not scored yet' : `${c.score}% · ${c.score >= target ? 'Target reached' : target - c.score + ' points to target'}`}</span>
              
              {onPick && <span className={r.tipNote}>Click for details</span>}
            </div>
          )
        })()}
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
      {!noLegend && !ghost && <ul className={r.legend} aria-label="Legend">
        <li><svg width="22" height="10" aria-hidden="true"><line x1="1" y1="5" x2="21" y2="5" stroke={ink} strokeWidth="2.5" /></svg>{nowLabel}</li>
        {startPts && <li><svg width="22" height="10" aria-hidden="true"><line x1="1" y1="5" x2="21" y2="5" stroke="#7d7d7d" strokeWidth="1.5" strokeDasharray="4 3" /></svg>{startLabel}</li>}
        <li><svg width="22" height="10" aria-hidden="true"><line x1="1" y1="5" x2="21" y2="5" stroke="#8a8a8a" strokeWidth="2" /></svg>Skill target {target}%</li>
      </ul>}
    </figure>
  )
}

/** Bars load the same way as the radar (11 Nov, Samyak: "do the exact thing you did for the radar… for the bars"): the
 *  target ticks drop in, then each bar grows from zero to its score, top to bottom, its percentage counting up with it. */
/** `fit` (12 Nov, Home): the six rows share the height of the box they sit in, so Bars takes exactly the radar's space. */
export function CompBars({ scores, ink = 'var(--learn)', onPick, animKey, fit }: { scores: CompScore[]; ink?: string; onPick?: (i: number) => void; animKey?: string | number; fit?: boolean }) {
  const climb = useClimb(scores.length, animKey)
  return (
    <ul className={[r.bars, fit ? r.barsFit : ''].join(' ')}>
      {scores.map((c, i) => {
        const aria = `${FULL[i]}, ${c.score == null ? 'not scored yet' : c.score + '%, ' + (c.score >= 80 ? 'at target' : 80 - c.score + ' points to target')}`
        const inner = (
          <>
            <span className={r.barHead}><span>{FULL[i]}</span><span className={r.barPct} style={{ opacity: c.score == null ? 1 : Math.min(1, climb[i] * 4) }}>{c.score == null ? '–' : Math.round(c.score * climb[i]) + '%'}</span></span>
            <span className={r.barTrack} aria-hidden="true">
              <span className={r.barFill} style={{ width: (c.score ?? 0) * climb[i] + '%', background: ink }} />
              <span className={r.barTarget} style={{ animationDelay: `${i * 25}ms` }} />
            </span>
          </>
        )
        return <li key={i}>{onPick ? <button type="button" className={r.barBtn} aria-label={aria + '. Open details.'} onClick={() => onPick(i)}>{inner}</button> : <div className={r.barBtn} role="img" aria-label={aria}>{inner}</div>}</li>
      })}
    </ul>
  )
}

/** A row of key numbers (Shopify's Current · Target, Mindvalley's stat tiles). */
export function StatRow({ items }: { items: { label: string; value: string; note?: string; info?: string }[] }) {
  return (
    <dl className={r.stats} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((x) => <div key={x.label}><dt>{x.info ? <WithInfo label={x.label} info={x.info} /> : x.label}</dt><dd>{x.value}</dd>{x.note && <span className={r.statNote}>{x.note}</span>}</div>)}
    </dl>
  )
}

/** Change since a starting shape, biggest gain first (Life Reset's "Your improvements"). */
export function CompChanges({ scores, start, onPick }: { scores: CompScore[]; start: (number | null)[]; onPick?: (i: number) => void }) {
  const rows = scores.map((c, i) => ({ i, now: c.score, d: c.score != null && start[i] != null ? c.score - (start[i] as number) : null }))
    .filter((x) => x.now != null).sort((a, b) => (b.d ?? -999) - (a.d ?? -999))
  // Critique 10 Nov: early on every row read "±0". Show only what has moved; until something has, say when it will.
  const moved = rows.filter((x) => x.d != null && x.d !== 0)
  if (!moved.length) return <p className={u0.sub}>Nothing has moved yet. Your second patient in a rotation is the first chance to see a change.</p>
  return (
    <ul className={r.changes}>
      {moved.map((x) => (
        <li key={x.i}><button type="button" className={r.change} onClick={onPick ? () => onPick(x.i) : undefined} disabled={!onPick}>
          <span>{FULL[x.i]}</span>
          <span className={r.changeNow}>{x.now}%</span>
          <span className={x.d != null && x.d > 0 ? r.chipUp : r.chip}>{x.d == null ? 'No start score' : x.d > 0 ? `+${x.d}` : x.d === 0 ? '±0' : `${x.d}`}</span>
        </button></li>
      ))}
    </ul>
  )
}

/** Under the chart: strongest skill and the one to work on next (Ahead's Superpower / Growth area pattern). */
export function CompHighlights({ scores, onPick, stacked = false }: { scores: CompScore[]; onPick?: (i: number) => void; stacked?: boolean }) {
  const idx = scores.map((c, i) => ({ s: c.score, i })).filter((x) => x.s != null) as { s: number; i: number }[]
  if (!idx.length) return null
  const top = idx.reduce((a, b) => (b.s > a.s ? b : a))
  const low = idx.reduce((a, b) => (b.s < a.s ? b : a))
  const card = (kind: 'Strongest' | 'Focus next', x: { s: number; i: number }, note: string) => {
    const inner = (<><span className={r.hiKind}>{kind}</span><span className={r.hiName}>{FULL[x.i]}<span className={r.hiPct}>{x.s}%</span></span><span className={r.hiNote}>{note}</span></>)
    return onPick
      ? <button type="button" className={[r.hi, kind === 'Focus next' ? r.hiFocus : ''].join(' ')} onClick={() => onPick(x.i)}>{inner}</button>
      : <div className={[r.hi, kind === 'Focus next' ? r.hiFocus : ''].join(' ')}>{inner}</div>
  }
  return (
    <div className={stacked ? r.hisStack : r.his}>
      {card('Strongest', top, top.s >= 80 ? 'At target. Keep it there.' : 'Your best so far.')}
      {low.i !== top.i && card('Focus next', low, low.s >= 80 ? 'At target.' : `${80 - low.s} points to target. See who to revisit.`)}
    </div>
  )
}
