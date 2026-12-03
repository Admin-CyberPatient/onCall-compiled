// The end of a rotation debrief. Clarified 11 Nov, then distilled the same day (Samyak: "a lot going on visually…
// I do like the big CTA… the current patient retry button needs to be better").
// RotationNext: one line of progress (six faces in three phase groups: done, next, locked), the big Up next action,
// then See [this patient] again as a real secondary action with the best score.
// UpNextBar: a slim bar fixed to the bottom of the screen with the same main action, shown while the section is
// still below the fold and hidden once it scrolls into view, so the next step is only ever in one place on screen.
import { useEffect, useState } from 'react'
import { useApp } from '../state/app'
import { Button, Icon, Portrait } from '../components/basics'
import { PATIENTS, best, doneCount, honorific, nextPatient, overall, phaseBefore, phaseOf, phaseState, rotation, statusOf } from '../data/catalog'
import type { PatientId } from '../types'
import s from './debriefNext.module.css'

/** shown: this visit's overall as the debrief shows it (16 Nov). The debrief re-scores History taking and
 *  Documentation from the conversation and the chart, so the stored scores can differ; "best" for this patient never
 *  reads lower than the score on the page above it. */
export function RotationNext({ id, shown }: { id: PatientId; weekLine?: string; shown?: number }) {
  const { learner: l, go, start } = useApp()
  const p = PATIENTS[id]
  const r = rotation(p.rotation)
  const phases = phaseState(l, r)
  const done = doneCount(l, r)
  const nx = nextPatient(l)
  const np = nx ? PATIENTS[nx] : null
  const bestHere = best(l.attempts[id])
  const bestPct = (pid: PatientId) => {
    const b = best(l.attempts[pid])
    const stored = b ? overall(b.scores) : 0
    if (pid !== id || shown == null) return stored
    return (l.attempts[pid]?.length ?? 0) > 1 ? Math.max(shown, stored) : shown
  }
  const resume = np && l.paused?.id === np.id

  const dot = (pid: PatientId) => {
    const q = PATIENTS[pid]
    const b = best(l.attempts[pid])
    const st = statusOf(l, pid)
    const state = b ? 'done' : pid === nx ? 'next' : st === 'premium' || st === 'locked' ? 'locked' : 'open'
    const line = b ? `best ${bestPct(pid)}%`
      : state === 'next' ? 'next'
      : st === 'premium' ? 'Premium'
      : state === 'locked' ? `opens after ${phaseBefore(phaseOf(r.patients.indexOf(pid))) ?? 'Baseline'}`
      : 'open'
    return (
      <li key={pid} className={[s.dot, s[state]].join(' ')} title={`${q.name}: ${line}`}>
        <span className={s.face}><Portrait src={q.portrait} name={q.name} /></span>
        {state === 'done' && <span className={s.badge}><Icon name="check" size={10} stroke={3} /></span>}
        {state === 'locked' && <span className={s.badge}><Icon name="lock" size={10} /></span>}
        <span className={s.sr}>{q.name}, {line}</span>
      </li>
    )
  }

  return (
    <section className={s.wrap} aria-labelledby="d-next" id="d-next-section" data-tour="dbnext">
      <div className={s.top}>
        <h2 id="d-next" className={s.title} tabIndex={-1}>{r.name}<span className={s.count}>{done} of 6 patients done</span></h2>
        <ol className={s.strip} aria-label={`Your patients in ${r.name}`}>
          {phases.map((ph) => (
            <li key={ph.phase} className={s.group}>
              <ol className={s.faces}>{ph.ids.map(dot)}</ol>
              <span className={s.groupName}>{ph.phase}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.action}>
        {np ? (
          <>
            <span className={s.actionFace}><Portrait src={np.portrait} name={np.name} /></span>
            <span className={s.actionText}>
              <span className={s.actionKind}>{resume ? `Paused at ${l.paused!.where}` : (r.patients.includes(np.id) ? `Up next · ${phaseOf(r.patients.indexOf(np.id))}` : 'Up next')}</span>
              <span className={s.actionName}>{np.name}, {np.age}</span>
              <span className={[s.actionNote, s.quote].join(' ')}>“{np.complaint}”</span>
            </span>
            <Button variant="learn" size="lg" className={s.actionBtn} onClick={() => go('patient', np.id)}>{resume ? 'Resume' : 'Meet'} {honorific(np)}</Button>
          </>
        ) : (
          <>
            <span className={s.actionText}>
              <span className={s.actionKind}>Up next</span>
              <span className={s.actionName}>Back to {r.name}</span>
              <span className={s.actionNote}>See where you are and who to revisit.</span>
            </span>
            <Button variant="learn" size="lg" className={s.actionBtn} onClick={() => go('rotations')}>Open {r.name}</Button>
          </>
        )}
      </div>
      <div className={s.again}>
        <span className={s.againFace}><Portrait src={p.portrait} name={p.name} /></span>
        <span className={s.againText}>
          <span className={s.againName}>{p.name} · best {bestHere ? bestPct(id) : 0}%</span>
          <span className={s.againNote}>Want a higher score? Your best attempt is the one that counts.</span>
        </span>
        <Button variant="secondary" className={s.againBtn} onClick={() => start(id)}><Icon name="restart" size={16} />See {honorific(p)} again</Button>
      </div>
    </section>
  )
}

/** The end of a shift debrief (12 Nov, Samyak, /impeccable: "distill and clarify and polish this section… where you
 *  have to select the next patients"). Same frame as RotationNext, in OnCall navy: the title with "N of 3 seen", the
 *  shift's faces where a rotation shows its six (seen ones ticked), then one full-width row per patient still waiting
 *  (where they are, name and age, their opening words, See [patient]). The week line lives in the sidebar. */
export function ShiftNext({ id }: { id: PatientId }) {
  const { learner: l, go } = useApp()
  const all = l.shift.patients
  const waiting = all.filter((x) => x.seen == null && !x.swapped)
  const seen = all.filter((x) => x.seen != null || x.id === id).length
  return (
    <section className={[s.wrap, s.wrapPerform].join(' ')} aria-labelledby="d-next" id="d-next-section" data-tour="dbnext">
      <div className={s.top}>
        <h2 id="d-next" className={s.title} tabIndex={-1}>{waiting.length ? 'Next on your shift' : 'Shift done'}<span className={s.count}>{waiting.length ? `${seen} of ${all.length} seen. You choose the order.` : `All ${all.length} seen. Each has a debrief on Shifts.`}</span></h2>
        <ol className={s.faces} aria-label="This shift">
          {all.map((x) => {
            const q = PATIENTS[x.id]
            const done = x.seen != null || x.id === id
            const state = x.swapped ? 'locked' : done ? 'done' : 'open'
            return (
              <li key={x.id} className={[s.dot, s[state]].join(' ')} title={`${q.name}: ${x.swapped ? 'seen by another team' : done ? 'seen' : 'waiting'}`}>
                <span className={s.face}><Portrait src={q.portrait} name={q.name} /></span>
                {done && !x.swapped && <span className={s.badge}><Icon name="check" size={10} stroke={3} /></span>}
                <span className={s.sr}>{q.name}, {x.swapped ? 'seen by another team' : done ? 'seen' : 'waiting'}</span>
              </li>
            )
          })}
        </ol>
      </div>
      {waiting.length ? (
        <ul className={s.rows}>
          {waiting.map((x) => {
            const q = PATIENTS[x.id]
            return (
              <li key={x.id} className={s.action}>
                <span className={s.actionFace}><Portrait src={q.portrait} name={q.name} /></span>
                <span className={s.actionText}>
                  <span className={s.actionKind}><Icon name="pin" size={12} stroke={2} />{q.setting ?? 'Waiting'}</span>
                  <span className={s.actionName}>{q.name}, {q.age}</span>
                  <span className={[s.actionNote, s.quote].join(' ')}>“{q.complaint}”</span>
                </span>
                <Button variant="perform" size="lg" className={s.actionBtn} onClick={() => go('patient', q.id)}>See {honorific(q)}</Button>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className={s.action}>
          <span className={s.actionText}>
            <span className={s.actionKind}>Up next</span>
            <span className={s.actionName}>Your shifts</span>
            <span className={s.actionNote}>Past shifts and their debriefs are kept there.</span>
          </span>
          <Button variant="perform" size="lg" className={s.actionBtn} onClick={() => go('oncall')}>Back to shifts</Button>
        </div>
      )}
    </section>
  )
}

/** `shift` (12 Nov, Samyak: "do the same for shifts… more options… go down and then select the two patients"): on a
 *  shift debrief the bar offers the first patient still waiting (or Back to shifts when the shift is done), in navy. */
export function UpNextBar({ id, shift }: { id: PatientId; shift?: PatientId[] }) {
  const { learner: l, go } = useApp()
  const [show, setShow] = useState(true)
  useEffect(() => {
    const el = document.getElementById('d-next-section')
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top > 0), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const p = PATIENTS[id]
  const r = rotation(p.rotation)
  const nx = nextPatient(l)
  const np = nx ? PATIENTS[nx] : null
  if (!show) return null
  const resume = np && l.paused?.id === np.id
  const sp = shift?.length ? PATIENTS[shift[0]] : null
  return (
    <div className={s.bar} role="region" aria-label="Up next" data-sticky-bottom>
      <div className={s.barIn}>
        {shift
          ? sp && <span className={s.barFace}><Portrait src={sp.portrait} name={sp.name} /></span>
          : np && <span className={s.barFace}><Portrait src={np.portrait} name={np.name} /></span>}
        <span className={s.barText}>
          <span className={[s.actionKind, shift ? s.kindPerform : ''].join(' ')}>{shift ? (sp ? `Next on your shift · ${shift.length} waiting` : 'Shift done') : np ? (r.patients.includes(np.id) ? `Up next · ${phaseOf(r.patients.indexOf(np.id))}` : 'Up next') : 'Up next'}</span>
          <span className={s.barName}>{shift ? (sp ? `${sp.name}, ${sp.age}` : 'Everyone has been seen') : np ? `${np.name}, ${np.age}` : `Back to ${r.name}`}</span>
        </span>
        {/* 11 Nov (Samyak: "I don't know what that does… I don't think it should be called your rotation"): it scrolls to
            the end of the debrief, where the other choices are (the rotation's progress, the next patient, See again).
            Named for that, with a down arrow so it reads as "further down this page", not "go to the rotation". */}
        <button type="button" className={s.barMore} aria-label="More options, further down this page" onClick={() => {
          const el = document.getElementById('d-next-section')
          const still = document.documentElement.dataset.motion === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
          el?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
          document.getElementById('d-next')?.focus({ preventScroll: true })
        }}>More<span className={s.moreWord}> options</span><Icon name="arrow" size={16} className={s.barArrow} /></button>
        {shift
          ? sp
            ? <Button variant="perform" className={s.barBtn} onClick={() => go('patient', sp.id)}>See {honorific(sp)}</Button>
            : <Button variant="perform" className={s.barBtn} onClick={() => go('oncall')}>Back to shifts</Button>
          : np
          ? <Button variant="learn" className={s.barBtn} onClick={() => go('patient', np.id)}>{resume ? 'Resume' : 'Meet'} {honorific(np)}</Button>
          : <Button variant="learn" className={s.barBtn} onClick={() => go('rotations')}>Open {r.name}</Button>}
      </div>
    </div>
  )
}
