// The OnCall lane: lock story, shift board, week done. Used on Home (OnCall mode) and the OnCall page.
import { NURSE } from '../data/nurseLook'
import type { ReactNode } from 'react'
import { useApp } from '../state/app'
import { Button, Icon, Portrait, Tag } from '../components/basics'
import { ShiftCard } from '../components/Patient'
import { PATIENTS, ROTATIONS, rotation, targetFor } from '../data/catalog'
import type { Learner } from '../types'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import sb from './shiftBoard.module.css'
import lk from './shiftsLocked.module.css'

export const waitingCount = (l: Learner) => (l.certificates.length && l.plan !== 'free' ? l.shift.patients.filter((s) => s.seen == null && !s.swapped).length : 0)

export function morePool(l: Learner) {
  const inShift = new Set(l.shift.patients.map((s) => s.id))
  return ROTATIONS.filter((r) => l.certificates.includes(r.id)).flatMap((r) => r.pool).filter((id) => !inShift.has(id) && !l.attempts[id]?.length)
}

/** The charge nurse telling you where your shifts stand (10 Nov, Samyak: "maybe charge nurse can be the one to say
 *  something here … more than just some information"). Her face, then her words in a speech card. */
function NurseSays({ children }: { children: ReactNode; large?: boolean }) {
  return (
    <div className={sc.nurseSays} data-tour="oncall-status">
      <img src="nurse-avatar.png" alt="" className={sc.nurseFace} />
      <div className={[sc.nurseSaysBody, u.stackSm].join(' ')}>
        <span className={u.cap}>{NURSE.name} · {NURSE.role}</span>
        {children}
      </div>
    </div>
  )
}

/** A faint, empty shift board: what shifts will look like once they open. No patients, rotations or body systems. */
function BoardPreview() {
  const beds = ['Bay 2', 'Room 5', 'Clinic 1']
  return (
    <div className={sc.boardPreview}>
      <ul className={[sc.grid3, sc.boardGhost].join(' ')} aria-hidden="true">
        {beds.map((b) => (
          <li key={b} className={sc.bedGhost}>
            <span className={sc.bedImg} />
            <span className={sc.bedRoom}><Icon name="pin" size={12} stroke={2} />{b}</span>
            <span className={sc.bedLine} style={{ width: '62%' }} />
            <span className={sc.bedLine} style={{ width: '86%' }} />
          </li>
        ))}
      </ul>
      <p className={u.cap}>Your shift board. Patients arrive here once you’re on call.</p>
    </div>
  )
}

/** How a shift works, said once above the board (11 Nov, Samyak: "if there's anything that I'm missing here about
 *  clarification for the user"). How many are seen (not which rotation they come from: 11 Nov, Samyak), then the three rules a learner
 *  can't guess: the order is theirs (most urgent first), they're on their own, and each one counts toward the week. */
function ShiftIntro({ l }: { l: Learner }) {
  const pts = l.shift.patients.filter((s) => !s.swapped)
  const seen = pts.filter((s) => s.seen != null).length
  return (
    <div className={sb.intro} data-tour="oncall-status">
      <p className={sb.from}><strong>{seen} of {pts.length} seen</strong></p>
      <ul className={sb.rules}>
        <li><Icon name="pulse" size={16} />You choose the order. Start with whoever sounds most urgent.</li>
        <li><Icon name="user" size={16} />You’re on your own, with no help and no replays.</li>
        <li><Icon name="calendar" size={16} />Each patient counts toward this week’s goal.</li>
      </ul>
    </div>
  )
}

/** Shifts before the first rotation (11 Nov, Samyak, /impeccable: "more visual than wording… the charge nurse is the one
 *  saying it… not forceful or negative"). She says one warm line; a three-stop path shows the way: the rotation's six
 *  patients (faces, seen ones in colour), the certificate, then shifts (13 Nov: no sign-off patient). The line fills to where you are. */
function ShiftsLocked({ free, onUpgrade }: { free?: boolean; onUpgrade: () => void }) {
  const { learner: l, go } = useApp()
  const r = rotation(l.current)
  const done = r.patients.filter((x) => l.attempts[x]?.length).length
  const fill = `${(done / r.patients.length) * 50}%`
  const stops = [
    { icon: 'book', title: `${r.name} patients`, note: `${done} of ${r.patients.length} seen`, on: done > 0, here: true },
    { icon: 'star', title: `Your ${r.name} certificate`, note: free ? 'Premium' : `Every skill at ${targetFor(r.id)}%`, on: false, here: false },
    { icon: 'OnCall', title: 'Your shifts', note: free ? 'Premium' : 'Mixed patients, your order', on: false, here: false },
  ]
  return (
    <section className={lk.wrap} data-tour="oncall-status" aria-labelledby="lk-say">
      <div className={lk.nurse}>
        <img src="nurse-avatar.png" alt="" className={lk.face} />
        <p className={lk.bubble}>
          <span className={lk.who}>{NURSE.name} · {NURSE.role}</span>
          <span id="lk-say" className={lk.say}>{done ? `Finish ${r.name} and I’ll start putting you on shifts.` : 'Finish your first rotation and I’ll start putting you on shifts.'}</span>
        </p>
      </div>
      <div className={lk.pathBox} data-tour="lockedpath">
      <span className={lk.track} aria-hidden="true" style={{ ['--fill' as string]: fill }}><span className={lk.trackFill} /></span>
      <ol className={lk.path} aria-label="The way to shifts">
        {stops.map((st, k) => (
          <li key={st.title} className={lk.stop} style={{ ['--k' as string]: k }} aria-current={st.here ? 'step' : undefined}>
            <span className={[lk.dot, st.on ? lk.dotOn : '', st.here ? lk.here : ''].join(' ')} aria-hidden="true"><Icon name={st.icon} size={20} /></span>
            <p className={lk.title}>{st.title}</p>
            <p className={lk.note}>{st.note}</p>
            {k === 0 && (
              <ul className={lk.faces} aria-hidden="true">
                {r.patients.map((id, i) => (
                  <li key={id} style={{ ['--k' as string]: i }} className={l.attempts[id]?.length ? '' : lk.faceOff}><Portrait src={PATIENTS[id].portrait} name={PATIENTS[id].name} /></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      </div>
      <div className={lk.actions}>
        {free && <Button variant="perform" onClick={onUpgrade}>Go on call with Premium</Button>}
        <Button variant={free ? 'secondary' : 'perform'} onClick={() => go('rotations')}>{done ? `Continue ${r.name}` : `Start ${r.name}`}</Button>
      </div>
    </section>
  )
}

export function OnCallBoard({ compact }: { compact?: boolean }) {
  const { learner: l, go, setView, setLearner } = useApp()
  const paused = l.paused ? PATIENTS[l.paused.id] : null

  if (l.plan === 'free') {
    return (
      <>
        <ShiftsLocked free onUpgrade={() => setView({ modal: 'upgrade:oncall' })} />
        {!compact && <BoardPreview />}
      </>
    )
  }

  if (!l.certificates.length) {
    return (
      <>
        <ShiftsLocked onUpgrade={() => setView({ modal: 'upgrade:oncall' })} />
        {!compact && <BoardPreview />}
      </>
    )
  }
  return <ShiftBoard paused={paused?.id} />

  function ShiftBoard({ paused: pausedId }: { paused?: string }) {
    const pts = l.shift.patients
    const waiting = pts.filter((s) => s.seen == null && !s.swapped)
    const pool = morePool(l)
    if (!waiting.length) {
      return (
        <>
          <NurseSays large>
            <h2 className={u.h3}>You’ve seen everyone on this week’s shift</h2>
            <p className={u.small}>{pool.length ? 'I can assign you more patients now, or you can come back next week. Up to you.' : 'I’ve no more patients for you right now. Finishing another rotation adds more to your shifts.'}</p>
            <div className={u.actions}>
              {pool.length > 0 && <Button variant="perform" onClick={() => setLearner((x) => ({ ...x, shift: { patients: [...x.shift.patients, ...pool.slice(0, 3).map((id) => ({ id }))], extra: x.shift.extra + 1 } }))}>Assign me more patients</Button>}
              {pool.length > 0 && <Button variant="secondary" onClick={() => go('home')}>Come back next week</Button>}
              {!pool.length && <Button variant="secondary" onClick={() => { go('rotations'); setTimeout(() => setView({ rotTab: 'all' }), 30) }}>All rotations</Button>}
            </div>
          </NurseSays>
          <ul className={sc.grid3}>{pts.map((s) => <Card key={s.id} s={s} pausedId={pausedId} />)}</ul>
        </>
      )
    }
    return (
      <>
        {pausedId && <PausedStrip />}
        <ShiftIntro l={l} />
        <ul className={sc.grid3} data-tour="board">{pts.map((s) => <Card key={s.id} s={s} pausedId={pausedId} />)}</ul>
      </>
    )
  }

  /** Critique 10 Nov: "Blocked by a paused patient" looked the same as a free board, and Home in Shifts mode hid the
   *  paused patient. Say it before the learner hits the warning, with the way back. */
  function PausedStrip() {
    if (!l.paused) return null
    const pp = PATIENTS[l.paused.id]
    return (
      <div className={[u.card, sc.pausedStrip].join(' ')} role="status">
        <p className={u.small}><strong className={u.strong}>Finish {pp.name} first.</strong> You stopped {pp.name}’s visit at {l.paused.where}. Seeing a shift patient now erases that visit, and you’d start it again from the beginning. Past debriefs are kept.</p>
        <Button variant="secondary" size="sm" onClick={() => go('patient', pp.id)}>Resume {pp.name}</Button>
      </div>
    )
  }

  function Card({ s, pausedId }: { s: Learner['shift']['patients'][number]; pausedId?: string }) {
    const p = PATIENTS[s.id]
    if (s.swapped) {
      return <ShiftCard pt={p} done={<p className={u.sub}>Seen by another team. No change to your shift.</p>} action={null} badge={<Tag tone="neutral">Swapped</Tag>} />
    }
    if (s.seen != null) {
      return <ShiftCard pt={p} done={<p className={u.small}><Icon name="check" size={14} stroke={2.5} /> Seen · <strong className={u.strong}>{s.seen}%</strong></p>}
        action={<Button variant="secondary" size="sm" onClick={() => go('debrief', s.id)}>Debrief</Button>} />
    }
    return <ShiftCard pt={p} badge={s.returning ? <Tag tone="perform">Returning patient</Tag> : undefined}
      action={<Button variant="perform" full aria-label={`See ${p.name}`} onClick={() => (pausedId ? setView({ modal: 'paused-warning:' + p.id }) : go('patient', p.id))}>See patient</Button>} />
  }
}
