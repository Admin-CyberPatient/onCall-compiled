// What this rotation covers / Preview a rotation (11 Nov, Samyak: "very text heavy and long read, and does not give
// enough information about what's happening here"). It now answers, in order: what is this rotation (name, one line,
// four facts), how does it run (Guided → Supervised → Independent → certificate, each with what it means and who you'll
// meet), and what will I practise (the objectives, numbered, two columns). In your current rotation
// each patient also says where you are with them.
import { useApp } from '../state/app'
import { Button, Icon, Portrait } from '../components/basics'
import { PATIENTS, best, overall, rotation, statusOf, targetFor } from '../data/catalog'
import { lookOf } from '../data/rotationLook'
import { RotationIcon } from '../components/RotationIcon'
import cv from './covers.module.css'

const PHASES = [
  { name: 'Guided', rule: 'Your professor helps as you go. Three tries at each step.' },
  { name: 'Supervised', rule: 'Less help. Two tries at each step.' },
  { name: 'Independent', rule: 'On your own, one try, like the real thing.' },
] as const


export function RotationOverview({ id, onSwitch, onClose }: { id: string; onSwitch?: () => void; onClose: () => void }) {
  const { learner: l } = useApp()
  const r = rotation(id)
  const mine = id === l.current
  const state = (pid: string) => {
    if (!mine) return null
    const st = statusOf(l, pid)
    if (l.paused?.id === pid) return 'Paused'
    if (st === 'seen' || l.attempts[pid]?.length) { const b = best(l.attempts[pid]); return `Seen · best ${b ? overall(b.scores) : 0}%` }
    return null
  }
  const nowPhase = mine ? PHASES.findIndex((_, i) => r.patients.slice(i * 2, i * 2 + 2).some((p) => !l.attempts[p]?.length)) : -1
  return (
    <div className={cv.wrap}>
      <header className={cv.head}>
        <h2 tabIndex={-1} data-autofocus className={cv.title}><RotationIcon src={lookOf(r.id).image} name={r.name} size={36} />{r.name}</h2>
        <p className={cv.blurb}>{r.blurb}</p>
      </header>

      <dl className={cv.facts}>
        <div><dt>in three phases, two each</dt><dd>6 patients</dd></div>
        <div><dt>about an hour a visit</dt><dd>About 6 hours</dd></div>
        <div><dt>all at {targetFor(r.id)}% or more for the certificate</dt><dd>6 skills</dd></div>
        <div><dt>your certificate puts you on shifts</dt><dd>On call</dd></div>
      </dl>

      <section className={cv.sec} aria-labelledby="cv-path">
        <h3 id="cv-path" className={cv.secTitle}>How it runs</h3>
        <ol className={cv.path}>
          {PHASES.map((ph, i) => (
            <li key={ph.name} className={[cv.step, i === nowPhase ? cv.stepNow : ''].join(' ')} aria-current={i === nowPhase ? 'step' : undefined}>
              <p className={cv.stepName}>{ph.name}</p>
              <p className={cv.stepRule}>{ph.rule}</p>
              <ul className={cv.pts}>
                {r.patients.slice(i * 2, i * 2 + 2).map((pid) => {
                  const p = PATIENTS[pid]; const s = state(pid)
                  return (
                    <li key={pid} className={cv.pt}>
                      <span className={cv.face}><Portrait src={p.portrait} name={p.name} className="" position="center 15%" /></span>
                      <span className={cv.ptText}>
                        <span className={cv.ptName}>{p.name}, {p.age}</span>
                        <span className={cv.ptWhy}>{p.presentation}</span>
                        {s && <span className={cv.ptState}>{s.startsWith('Seen') && <Icon name="check" size={12} stroke={3} />}{s}</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
          <li className={[cv.step, cv.finish].join(' ')}>
            <p className={cv.stepName}>Certificate</p>
            <div className={cv.finishBox}>
              <strong>Every skill at {targetFor(r.id)}%</strong>
              <span>Across your best visit with each of the six. It puts you on call for {r.name}.</span>
            </div>
          </li>
        </ol>
      </section>

      <section className={cv.sec} aria-labelledby="cv-obj">
        <h3 id="cv-obj" className={cv.secTitle}>What you’ll practise</h3>
        <ol className={cv.objs}>
          {r.objectives.map((o) => <li key={o} className={cv.obj}><span>{o}</span></li>)}
        </ol>
      </section>

      <div className={cv.actions}>
        {!mine && onSwitch && <Button variant="learn" onClick={onSwitch}>Switch to {r.name}</Button>}
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </div>
  )
}
