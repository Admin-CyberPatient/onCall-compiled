// The first shift and the hospital list, shown on Rotations (the Shifts page itself was removed, 3 Dec).
// A setting is a place, never a clue: it starts with Emergency, Ward or Clinic (rule 20), and the learner
// site reads "Emergency" as the most urgent patient on a shift (screens/OnCall.tsx).
import { Icon } from '../components/basics'
import { ShiftCard } from '../components/Patient'
import type { Patient } from '../types'
import { useAdmin } from './store'
import { Checks, ProblemList } from './parts'
import { HOSPITAL, HOSPITAL_PLACES, suggestSetting } from './hospital'
export { suggestSetting }
import a from './admin.module.css'


export function FirstShift({ pool, rotName }: { pool: Patient[]; rotName: (id: string) => string }) {
  const { content, problems, setFirstShift } = useAdmin()
  const ids = content.firstShift
  const ps = problems.filter((x) => x.field === 'firstShift')
  const choices = [...pool].sort((x, y) => Number(!x.setting) - Number(!y.setting) || x.name.localeCompare(y.name))
  return (
    <section className={a.section} aria-labelledby="first-h">
      <div className={a.sectionHeadRow}>
        <div className={a.sectionHead}>
          <h2 id="first-h" className={a.h2}>First shift</h2>
          <p className={a.hint}>Every learner’s first OnCall shift. Three pool patients from a rotation learners usually finish first, in a mix of settings. Shown as learners see them.</p>
        </div>
        <Checks ps={ps} />
      </div>
      <ProblemList ps={ps} compact />
      <ol className={a.firstShift}>
        {[0, 1, 2].map((i) => {
          const p = content.patients[ids[i]]
          const sid = 'first-' + i
          return (
            <li key={i} className={a.firstSlot}>
              {p ? (
                <ul className={a.previewList}>
                  <ShiftCard pt={p} action={<span className={a.previewBtn}>See patient</span>} />
                </ul>
              ) : <div className={a.slotEmpty}><span className={a.muted}>Empty</span></div>}
              <label htmlFor={sid} className={a.labelSm}>Patient {i + 1}</label>
              <select id={sid} className={a.input} value={ids[i] ?? ''} onChange={(e) => { const n = [...ids]; n[i] = e.target.value; setFirstShift(n.filter(Boolean)) }}>
                <option value="">Choose a pool patient…</option>
                {choices.map((c) => (
                  <option key={c.id} value={c.id} disabled={ids.includes(c.id) && ids[i] !== c.id}>
                    {c.name} · {c.setting ?? 'no setting'} · {rotName(c.rotation)}
                  </option>
                ))}
              </select>
            </li>
          )
        })}
      </ol>
      <p className={a.hint}><Icon name="info" size={14} /> The rotation shown in the list is for you; learners never see it on a shift.</p>
    </section>
  )
}

/** The OnCall hospital's places, folded away (Shifts page, and Rotations since 12 Nov). */
export function HospitalList() {
  return (
    <details className={a.formCardWide}>
      <summary className={a.strong} id="hosp-h">The OnCall hospital: {HOSPITAL_PLACES.length} places in {HOSPITAL.length} areas</summary>
      <p className={a.hint}>Every setting is one of these. Choose by the case: how unwell the patient is and whether they’re admitted, never by rotation.</p>
      <dl className={a.hospital}>
        {HOSPITAL.map((h) => (
          <div key={h.name}>
            <dt className={a.strong}>{h.name} <span className={a.muted}>· {h.places.length}</span></dt>
            <dd className={a.muted}>{h.use}<br /><span className={a.mono}>{h.places.length > 4 ? `${h.places[0]} … ${h.places[h.places.length - 1]}` : h.places.join(' · ')}</span></dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
