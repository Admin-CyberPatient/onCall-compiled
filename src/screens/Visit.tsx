// The visit. A patient with a simulation (Daniel Carter, 30 Nov merge: simulation/index.ts) opens the real one
// (src/simulation/); every other patient keeps the placeholder that only bridges Start to the debrief.
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { hasSimulation } from '../simulation'
import { nearestBand } from '../data/bands'
import { Logo } from '../components/Logo'
import { useApp, type Quality } from '../state/app'
import { PATIENTS, honorific } from '../data/catalog'
import { BAND_IDS, BANDS, bandScores } from '../data/bands'
import { overall } from '../data/catalog'
import sc from './screens.module.css'

const Simulation = lazy(() => import('../simulation/Simulation'))

export function Visit({ id }: { id: string }) {
  const { learner: l, view, finish, pause, go } = useApp()
  const p = PATIENTS[id]
  const [q, setQ] = useState<Quality>('average')
  const resuming = !!view.catchup && l.paused?.id === id
  // Loading moment while the simulation opens: the logo's heartbeat sweeps like a monitor trace.
  // In production this stays until the simulation is ready; here it is a fixed 1.8s (0.6s with Motion: None).
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), document.documentElement.dataset.motion === 'none' ? 600 : 1800)
    return () => clearTimeout(t)
  }, [id])
  // The simulation's code and styles load only when a visit with one opens (see simulation/Simulation.tsx).
  const sim = hasSimulation(id)
  const stop = useCallback((where: string) => pause(id, where), [id, pause])
  const exit = useCallback(() => go('patient', id), [id, go])
  const done = useCallback((overall: number) => finish(id, nearestBand(overall)), [id, finish])
  if (!p) return null
  if (!loading && sim) {
    return (
      <Suspense fallback={<div className={sc.sim} />}>
        <Simulation base={`#visit-${id}`} onStop={stop} onExit={exit} onFinish={done} />
      </Suspense>
    )
  }
  if (loading) {
    return (
      <div className={sc.sim}>
        <main id="main" className={sc.simLoad} aria-busy="true">
          <Logo variant="wordmark" width={200} tone="white" animate="loop" label="" />
          <p role="status">{resuming ? `Back to ${honorific(p)}, at ${l.paused?.where}…` : `Getting ${honorific(p)} ready…`}</p>
        </main>
      </div>
    )
  }
  return (
    <div className={sc.sim}>
      <header className={sc.simTop}>
        <span>Simulation · {p.name}, {p.age}</span>
        <button type="button" className={sc.simBtn} onClick={() => go('patient', id)}>Back to patient page</button>
      </header>
      <main id="main" className={sc.simBody}>
        <div className={sc.simCard}>
          <h1>The simulation runs here</h1>
          <p>Choose how the visit goes, then finish it to see the debrief.</p>
          {resuming && <p>Resuming from {l.paused?.where}. The professor’s catch-up appears here.</p>}
          {/* Score bands (13 Nov, Samyak): pick how the visit went; the debrief shows the matching feedback. Each band is
              modelled on one of CyberPatient's real case reports (data/bands.ts). Prototype only. */}
          <fieldset className={sc.bands}>
            <legend>How did it go?</legend>
            {BAND_IDS.map((b) => {
              const x = BANDS[b]
              // The overall this visit will get here (a plain average of the skills); the report's own total is weighted.
              const pct = overall(bandScores(id, b, l.attempts[id]?.length ?? 0))
              return (
                <label key={b} className={[sc.band, q === b ? sc.bandOn : ''].join(' ')}>
                  <input type="radio" name="band" value={b} checked={q === b} onChange={() => setQ(b)} />
                  <span className={sc.bandTop}><span className={sc.bandName}>{x.label}</span><span className={sc.bandScore}>{pct}%</span></span>
                  <span className={sc.bandText}>{x.pattern}</span>
                  <span className={sc.bandLike}>Like the {x.like} report ({x.reportScore})</span>
                </label>
              )
            })}
          </fieldset>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className={[sc.simBtn, sc.simBtnMain].join(' ')} onClick={() => finish(id, q)}>Finish the visit</button>
            {<button type="button" className={sc.simBtn} onClick={() => pause(id, 'the physical exam')}>Pause visit, finish later</button>}
          </div>
        </div>
      </main>
    </div>
  )
}
