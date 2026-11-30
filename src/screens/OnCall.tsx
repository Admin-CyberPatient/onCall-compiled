// OnCall page and the shift report. Shifts never show the rotation or body system.
import { useApp } from '../state/app'
import { Button, Icon, Portrait, Tag } from '../components/basics'
import { PATIENTS, best, honorific, overall } from '../data/catalog'
import { Frame } from './Frame'
import { OnCallBoard, waitingCount } from './OnCallBoard'
import u from '../components/ui.module.css'
import sc from './screens.module.css'

export function OnCall() {
  const { learner: l } = useApp()
  const waiting = waitingCount(l)
  return (
    // 11 Nov: no eyebrow ("You're on call for Respirology ✓"); the board says where patients come from.
    <Frame page="oncall" oncallMode title={waiting ? `${waiting} ${waiting === 1 ? 'patient' : 'patients'} waiting` : 'Shifts'}>
      <OnCallBoard />
      {l.plan !== 'free' && <ShiftVisits />}
    </Frame>
  )
}

/** Every shift patient visit, newest first, each with its own debrief (10 Nov, Samyak: "I want to see the visit
 *  history for all these patients here; I don't think past shifts is something we need"). Replaces Past shifts. */
function ShiftVisits() {
  const { learner: l, go, setView } = useApp()
  // Critique 10 Nov: older visits with a patient now on this week's shift were all labelled "This week's shift".
  // Label each visit by when it happened: the latest visit with a patient on this week's shift is this week's.
  const monday = (iso: string) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }
  const shiftOf = (id: string, i: number, date: string | null) => {
    const n = l.attempts[id]?.length ?? 0
    if (l.shift.patients.some((s) => s.id === id) && i === n - 1) return 'This week’s shift'
    const past = l.pastShifts.find((s) => s.patients.some((p) => p.id === id))
    if (past && (!date || i === n - 1)) return past.label
    return date ? `Week of ${monday(date)}` : past?.label ?? 'Earlier shift'
  }
  const comesBack = (id: string) => l.pastShifts.some((s) => s.patients.some((p) => p.id === id && p.comesBack))
  const rows = [
    ...Object.entries(l.attempts).filter(([id]) => PATIENTS[id]?.role === 'pool')
      .flatMap(([id, as]) => as.map((a, i) => ({ id, i, date: a.date as string | null, score: overall(a.scores) }))),
    // Shift patients from past shifts with no stored visit yet (demo learners): show the shift's score.
    ...l.pastShifts.flatMap((s) => s.patients.filter((p) => !(l.attempts[p.id]?.length)).map((p) => ({ id: p.id, i: 0, date: null as string | null, score: p.score }))),
  ].sort((x, y) => (y.date ?? '').localeCompare(x.date ?? ''))
  if (!rows.length) return null
  const fmt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return (
    <section className={[u.card, sc.ptCard].join(' ')} aria-labelledby="oc-visits" data-tour="past">
      <h2 id="oc-visits" className={u.h3}>Visit history</h2>
      <table className={[u.table, sc.ptTable].join(' ')}>
        <thead><tr><th scope="col">Patient</th><th scope="col" className={sc.ptWhereCol}>Shift</th><th scope="col" className={u.num}>Score</th><th scope="col"><span className="sr-only">Debrief</span></th></tr></thead>
        <tbody>
          {rows.map((v) => {
            const p = PATIENTS[v.id]
            const when = `${shiftOf(v.id, v.i, v.date)}${v.date ? ' · ' + fmt(v.date) : ''}`
            return (
              <tr key={v.id + v.i}>
                <td><div className={sc.ptCell}>
                  <button type="button" className={[u.link, sc.ptLink].join(' ')} onClick={() => go('patient', v.id)}>
                    <span className={sc.ptAv}><Portrait src={p.portrait} name={p.name} /></span><span>{p.name}</span>
                  </button>
                  <span className={[u.cap, sc.ptWhere].join(' ')}>{when}</span>
                  {comesBack(v.id) && <span className={[u.cap, sc.ptNote].join(' ')}>Back on a shift in a few weeks</span>}
                </div></td>
                <td className={sc.ptWhereCol}>{when}</td>
                <td className={u.num}>{v.score}%</td>
                <td className={sc.ptAct}><Button variant="secondary" size="sm" onClick={() => { setView({ dbVisit: v.date ? { id: v.id, i: v.i } : null, dbSkill: 'all' }); go('debrief', v.id) }}>Debrief<span className="sr-only">: {p.name}</span></Button></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}

export function ShiftReport({ id }: { id: string }) {
  const { learner: l, go } = useApp()
  const past = id.startsWith('past') ? l.pastShifts[Number(id.slice(4))] : null
  const pts = past ? past.patients.map((p) => { const b = best(l.attempts[p.id] ?? []); return { id: p.id, seen: b ? overall(b.scores) : p.score } }) : l.shift.patients.filter((s) => s.seen != null).map((s) => { const as = l.attempts[s.id] ?? []; return { id: s.id, seen: as.length ? overall(as[as.length - 1].scores) : (s.seen as number) } })
  if (!pts.length) return <Frame page="oncall" title="Shift report"><p className={u.empty}>Your report appears once you’ve seen your shift patients.</p></Frame>
  const first = PATIENTS[pts[0].id]
  const urgent = PATIENTS[pts.find((p) => /Emergency/.test(PATIENTS[p.id].setting ?? ''))?.id ?? pts[0].id]
  const weakest = [...pts].sort((a, b) => a.seen - b.seen)[0]
  return (
    <Frame page="oncall" crumbs={[{ label: 'Shifts', onClick: () => go('oncall') }, { label: 'Shift report' }]} eyebrow={past ? past.label : 'This week’s shift'} eyebrowTone="perform" title="Shift report">
      <div className={sc.grid2}>
        <section className={u.card} aria-labelledby="sr-order">
          <h2 id="sr-order" className={u.h3}>Who you saw first</h2>
          <p>You saw <strong className={u.strong}>{first.name}</strong> first. The most urgent was <strong className={u.strong}>{urgent.name}</strong>{first.id === urgent.id ? '. Good call.' : `, in ${urgent.setting}.`}</p>
          {first.id !== urgent.id && <p className={u.sub}>Next time, look for the patient who could get worse fastest: breathing, chest pain, the emergency department.</p>}
        </section>
        <section className={u.card} aria-labelledby="sr-spot">
          <h2 id="sr-spot" className={u.h3}>Did you spot the problem?</h2>
          <ul className={u.stackSm}>
            {pts.map((p) => <li key={p.id} className={u.row} style={{ flexWrap: 'nowrap' }}><Icon name={p.seen >= 75 ? 'check' : 'info'} size={18} stroke={2.25} /><span className={u.small}>{PATIENTS[p.id].name}: {p.seen >= 75 ? 'Yes' : 'Partly'} · {p.seen}%</span></li>)}
          </ul>
        </section>
        <section className={u.card} aria-labelledby="sr-safe">
          <h2 id="sr-safe" className={u.h3}>Safety</h2>
          <p className={u.small}>{weakest.seen < 75 ? `One thing to watch with ${honorific(PATIENTS[weakest.id])}: a delayed treatment step. It’s explained in the debrief.` : 'No unsafe decisions this shift.'}</p>
        </section>
        <section className={u.card} aria-labelledby="sr-fix">
          <h2 id="sr-fix" className={u.h3}>One fix</h2>
          <p className={u.small}>Score severity before you treat. It decides where the patient goes and how fast.</p>
        </section>
      </div>
      <section className={u.card} aria-labelledby="sr-db">
        <h2 id="sr-db" className={u.h3}>Debriefs</h2>
        <ul className={sc.grid3}>
          {pts.map((p) => (
            <li key={p.id} className={sc.dbRow}>
              <span style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', flex: 'none', display: 'block' }}><Portrait src={PATIENTS[p.id].portrait} name={PATIENTS[p.id].name} className="" /></span>
              <span style={{ flex: 1, minWidth: 0 }}>{PATIENTS[p.id].name}<br /><span className={u.cap}>{p.seen}%{p.seen < 75 ? ' · back on a shift in a few weeks' : ''}</span></span>
              <Button variant="secondary" size="sm" onClick={() => go('debrief', p.id)}>Debrief<span className="sr-only">: {PATIENTS[p.id].name}</span></Button>
            </li>
          ))}
        </ul>
      </section>
      <div className={u.actions}><Button variant="perform" onClick={() => go('oncall')}>Back to shifts</Button>{!past && <Tag tone="perform">No replays on shifts</Tag>}</div>
    </Frame>
  )
}
