// A replay that beats the learner's best (11 Nov, Samyak, /impeccable: "every time somebody gets a better score, we
// should show that with a bit more delight"). Was one grey line. Now a short card in the rotation's colour:
// the new score climbs from the old best, a bar shows the step up towards the 80% target, and one line says what it
// means (this visit now counts) and where the points came from. No confetti, emoji or sparkle (01 Current rules):
// the delight is the movement of the number and the bar, once, and the words.
import { useEffect, useState } from 'react'
import { COMPETENCIES, TARGET as DEFAULT_TARGET } from '../data/catalog'
import type { Scores } from '../types'
import nb from './newBest.module.css'

const UP = 'M7 17L17 7M9 7h8v8'

function still() {
  if (typeof window === 'undefined') return true
  return document.documentElement.dataset.motion === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Counts from `from` to `to` once, over about 0.65 s. Lands on `to` straight away when motion is off. */
function useClimb(from: number, to: number) {
  const [v, setV] = useState(() => (still() ? to : from))
  useEffect(() => {
    if (still()) { setV(to); return }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - t0 - 120) / 650)
      const e = k <= 0 ? 0 : 1 - Math.pow(1 - k, 3)
      setV(Math.round(from + (to - from) * e))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [from, to])
  return v
}

export function NewBest({ now, prevBest, scores, before, patient, target: TARGET = DEFAULT_TARGET }: { now: number; prevBest: number; scores: Scores; before: (number | null)[] | null; patient: string; target?: number }) {
  const shown = useClimb(prevBest, now)
  // The competency that rose most since the old best visit.
  const gain = before
    ? scores.reduce<{ i: number; d: number } | null>((g, s, i) => {
        const b = before[i]
        if (s == null || b == null || s - b <= 0) return g
        return !g || s - b > g.d ? { i, d: s - b } : g
      }, null)
    : null
  const reached = now >= TARGET && prevBest < TARGET
  return (
    <section className={nb.card} aria-labelledby="nb-title" style={{ ['--from' as string]: `${prevBest}%`, ['--to' as string]: `${now}%`, ['--target' as string]: `${TARGET}%` }}>
      <div className={nb.head}>
        <h2 id="nb-title" className={nb.label}>
          <span className={nb.badge} aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d={UP} /></svg></span>
          New best
        </h2>
        <p className={nb.score}>
          <span className={nb.num} aria-hidden="true">{shown}%</span>
          <span className={nb.srOnly}>{now}%</span>
          <span className={nb.delta}>up {now - prevBest} from {prevBest}%</span>
        </p>
      </div>

      <div className={nb.track} aria-hidden="true">
        <span className={nb.old} />
        <span className={nb.rise} />
        {/* "X% before" ends at the old best and "80% target" starts at the target, so they can't meet while the old
            best is under the target. Once it's at or past the target, the target mark has nothing left to say and goes
            (11 Nov fix: "85% before" was printed over "80% target"). A very low old best puts its label after the mark. */}
        <span className={nb.oldMark}><span className={[nb.oldLabel, prevBest < 15 ? nb.oldLabelAfter : ''].join(' ')}>{prevBest}% before</span></span>
        {prevBest < TARGET && <span className={nb.target}><span className={nb.targetLabel}>{TARGET}% target</span></span>}
      </div>

      <p className={nb.line}>
        {reached ? `You’ve reached the ${TARGET}% target with ${patient}. ` : ''}
        This visit now counts as your best{reached ? '' : ` with ${patient}`}.
        {gain && <> Your biggest gain: <strong className={nb.strong}>{COMPETENCIES[gain.i].name.toLowerCase()}</strong>, up {gain.d}.</>}
      </p>
    </section>
  )
}
