// Shifts (build step 4): the first shift, and a shift setting for every pool patient.
// A setting is a place, never a clue: it starts with Emergency, Ward or Clinic (rule 20), and the learner
// site reads "Emergency" as the most urgent patient on a shift (screens/OnCall.tsx).
import { useMemo, useState } from 'react'
import { Icon, Portrait, Segmented } from '../components/basics'
import { ShiftCard } from '../components/Patient'
import type { Patient } from '../types'
import { useAdmin } from './store'
import { Checks, LearnerSees, ProblemList } from './parts'
import { HOSPITAL, HOSPITAL_PLACES, suggestSetting } from './hospital'
export { suggestSetting }
import a from './admin.module.css'


type Show = 'missing' | 'all' | 'problems'
type Who = 'pool' | 'rotation' | 'all'
const WHO_LABEL: Record<Who, string> = { pool: 'Shift pool', rotation: 'Rotation patients', all: 'Everyone' }

export function ShiftsPage() {
  const { content, problems, setSettings } = useAdmin()
  const pool = useMemo(() => content.rotations.flatMap((r) => r.pool.map((id) => content.patients[id]).filter((p): p is Patient => !!p)), [content])
  const rotName = (id: string) => content.rotations.find((r) => r.id === id)?.name ?? id
  // Every patient has a setting (9 Nov): shift cards show it, and rotation patients' pages too.
  const everyone = useMemo(() => content.rotations.flatMap((r) => [...r.patients, ...r.pool].map((id) => content.patients[id]).filter((p): p is Patient => !!p)), [content])
  const settingProblems = (id: string) => problems.filter((x) => x.patient === id && (x.field === 'setting'))
  const missing = pool.filter((p) => !p.setting).length
  const missingAll = everyone.filter((p) => !p.setting).length
  const [who, setWho] = useState<Who>('pool')
  const group = who === 'all' ? everyone : everyone.filter((p) => p.role === who)
  const withProblems = group.filter((p) => settingProblems(p.id).some((x) => x.rule === 20)).length

  const [show, setShow] = useState<Show>(missingAll ? 'missing' : 'all')
  const [rot, setRot] = useState('all')
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [bulk, setBulk] = useState('')

  const shown = group.filter((p) => (rot === 'all' || p.rotation === rot) && (show === 'all' || (show === 'missing' && !p.setting) || (show === 'problems' && settingProblems(p.id).some((x) => x.rule === 20))))
  const suggestable = shown.filter((p) => !p.setting)
  const allPicked = shown.length > 0 && shown.every((p) => picked.has(p.id))
  const vocabulary = HOSPITAL_PLACES

  function toggle(id: string) {
    setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  }
  function acceptSuggestions() {
    setSettings(Object.fromEntries(suggestable.map((p) => [p.id, suggestSetting(p)])), `Suggested settings accepted for ${suggestable.length} patients`)
  }
  function applyBulk() {
    if (!bulk.trim() || !picked.size) return
    setSettings(Object.fromEntries([...picked].map((id) => [id, bulk.trim()])), `“${bulk.trim()}” set for ${picked.size} patients`)
    setPicked(new Set())
    setBulk('')
  }

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Shifts</h1>
          <p className={a.sub}>Pool patients join OnCall shifts once a learner signs off their rotation. Shift cards show the setting, never the rotation.</p>
        </div>
      </div>

      <div className={a.stats}>
        <div className={a.stat}><span className={a.statNum}>{pool.length}</span><span className={a.muted}>Pool patients</span></div>
        <div className={a.stat}><span className={a.statNum}>{pool.length - missing}</span><span className={a.muted}>With a setting</span></div>
        <div className={a.stat}><span className={[a.statNum, missing ? a.warnText : ''].join(' ')}>{missing}</span><span className={a.muted}>Missing a setting</span></div>
        <div className={a.statBar} role="img" aria-label={`${pool.length - missing} of ${pool.length} have a setting`}><span style={{ width: `${pool.length ? ((pool.length - missing) / pool.length) * 100 : 0}%` }} /></div>
      </div>

      <FirstShift pool={pool} rotName={rotName} />

      <section className={a.section} aria-labelledby="hosp-h">
        <HospitalList />
      </section>

      <section className={a.section} aria-labelledby="set-h">
        <div className={a.sectionHead}>
          <h2 id="set-h" className={a.h2}>Where every patient is seen</h2>
          <p className={a.hint}>Every patient has a place in the OnCall hospital: shift cards show it, and so do rotation patients’ pages. Pick from the hospital list, by the case. The shift treats Emergency as the most urgent. Never name the rotation, a body system or a specialty ward.</p>
        </div>

        <div className={a.toolbar}>
          <label className={a.selectLabel}>
            <span>Patients</span>
            <select value={who} onChange={(e) => { setWho(e.target.value as Who); setPicked(new Set()) }}>
              {(['pool', 'rotation', 'all'] as Who[]).map((w) => <option key={w} value={w}>{WHO_LABEL[w]} ({w === 'all' ? everyone.length : everyone.filter((p) => p.role === w).length})</option>)}
            </select>
          </label>
          <Segmented<Show> label="Show" value={show} onChange={(v) => { setShow(v); setPicked(new Set()) }} small options={[
            { id: 'missing', label: `Missing ${group.filter((p) => !p.setting).length}` },
            { id: 'all', label: `All ${group.length}` },
            { id: 'problems', label: `Problems ${withProblems}` },
          ]} />
          <label className={a.selectLabel}>
            <span>Rotation</span>
            <select value={rot} onChange={(e) => { setRot(e.target.value); setPicked(new Set()) }}>
              <option value="all">All rotations</option>
              {content.rotations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          {suggestable.length > 0 && (
            <button type="button" className={a.secondary} onClick={acceptSuggestions}>Fill {suggestable.length} with suggestions</button>
          )}
        </div>

        {picked.size > 0 && (
          <form className={a.bulkBar} onSubmit={(e) => { e.preventDefault(); applyBulk() }}>
            <span className={a.strong}>{picked.size} selected</span>
            <label className={a.bulkField}>
              <span className="sr-only">Setting for the selected patients</span>
              <input className={a.input} list="setting-vocab" value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder="Setting for all selected" />
            </label>
            <button type="submit" className={a.primaryBtn} disabled={!bulk.trim()}>Apply</button>
            <button type="button" className={a.linkBtn} onClick={() => setPicked(new Set())}>Clear selection</button>
          </form>
        )}
        <datalist id="setting-vocab">{vocabulary.map((v) => <option key={v} value={v} />)}</datalist>

        {shown.length === 0 ? (
          <div className={a.empty}>
            <p className={a.emptyTitle}>{show === 'missing' ? `Every ${who === 'all' ? '' : WHO_LABEL[who].toLowerCase() + ' '}patient here has a setting.`.replace('patient patient', 'patient') : show === 'problems' ? 'No setting problems.' : 'No patients here.'}</p>
            {show !== 'all' && <button type="button" className={a.linkBtn} onClick={() => setShow('all')}>Show all</button>}
          </div>
        ) : (
          <div className={a.settingsList}>
            <div className={a.settingsHead} aria-hidden="true">
              <span />
              <span>Patient</span>
              <span>Opening words</span>
              <span>Setting <LearnerSees /></span>
            </div>
            <label className={a.selectAll}>
              <input type="checkbox" checked={allPicked} onChange={() => setPicked(allPicked ? new Set() : new Set(shown.map((p) => p.id)))} />
              Select all {shown.length} shown
            </label>
            <ul className={a.settingsRows}>
              {shown.map((p) => <SettingRow key={p.id} p={p} rotation={rotName(p.rotation)} checked={picked.has(p.id)} onToggle={() => toggle(p.id)} />)}
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}

function SettingRow({ p, rotation, checked, onToggle }: { p: Patient; rotation: string; checked: boolean; onToggle: () => void }) {
  const { problems, setSettings } = useAdmin()
  const ps = problems.filter((x) => x.patient === p.id && x.field === 'setting' && x.rule !== 13)
  const id = 'shift-set-' + p.id
  const suggestion = suggestSetting(p)
  return (
    <li className={a.settingRow}>
      <input type="checkbox" className={a.check} checked={checked} onChange={onToggle} aria-label={`Select ${p.name}`} />
      <span className={a.who}>
        <span className={a.avatarSm}><Portrait src={p.portrait} name={p.name} /></span>
        <span className={a.whoText}>
          <span className={a.rotName}>{p.name}</span>
          <span className={a.muted}>{p.age} · {p.sex}{p.inpatient ? ' · inpatient' : ''} · {rotation}{p.role === 'rotation' ? '' : ' pool'}</span>
        </span>
      </span>
      <span className={a.complaint}>“{p.complaint}”</span>
      <span className={a.settingCell}>
        <label htmlFor={id} className="sr-only">Setting for {p.name}</label>
        <input id={id} className={[a.input, p.setting ? '' : a.inputWarn].join(' ')} list="setting-vocab" value={p.setting ?? ''} placeholder="No setting" onChange={(e) => setSettings({ [p.id]: e.target.value || null }, `${p.name}’s setting edited`)} />
        {!p.setting && <button type="button" className={a.suggest} onClick={() => setSettings({ [p.id]: suggestion }, `${p.name}’s setting set`)}>Use “{suggestion}”</button>}
        <ProblemList ps={ps} compact />
      </span>
    </li>
  )
}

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
