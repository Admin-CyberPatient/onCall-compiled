// Rotation editor: Details and Patients tabs (build step 2). Look, Materials and Preview are in RotationTabs.tsx (step 5).
import { RotationDownload } from './RotationJson'
import { useMemo, useState, type ReactNode } from 'react'
import { useApp } from '../state/app'
import { Icon, Modal, Portrait, SidePanel, Tabs } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import type { Patient, Phase, Rotation } from '../types'
import { PHASE_DEFAULTS, PHASE_SLOTS, phaseSetup } from '../types'
import { problemsFor, slug, type Problem } from './rules'
import { CASES, CATEGORY_FOR, PHASE_NAMES, PORTRAITS, SLOTS, patientForCase, placeOf, slotLabel, useAdmin, type Place } from './store'
import { TARGET } from '../data/catalog'
import { HOSPITAL_PLACES, suggestSetting } from './hospital'
import { Checks, FacultyOnly, Field, LearnerSees, ProblemList, StatusTag } from './parts'
import { LookTab, MaterialsTab, PreviewTab } from './RotationTabs'
import a from './admin.module.css'

/** Where a patient's setting is edited now (12 Nov). */
export const PATIENT_SETTINGS = 'Each patient’s setting, chief complaint and other details are edited with the patient: open a rotation, then Patients, then Edit details.'

/** What each phase is, for authors (3 Dec). The learner-facing words are PHASE_ABOUT in data/content.ts. */
const PHASE_NOTE: Record<Phase, string> = {
  Baseline: 'Shows what the learner already knows. The professor helps with OnCall itself, never the medicine.',
  Guided: 'The professor helps with the medicine: hints after a miss, and a briefing on each part (Admin → Briefings).',
  Supervised: 'Less help. The professor shows where to go next, but gives no hints.',
  Independent: 'No help, like a real shift. The professor goes through everything in the debrief.',
}

type Tab = 'details' | 'patients' | 'look' | 'materials' | 'preview'

const TABS: Tab[] = ['details', 'patients', 'look', 'materials', 'preview']

export function RotationEditor({ id, tab: start }: { id: string; tab?: string }) {
  const { content, problems } = useAdmin()
  const [tab, setTab] = useState<Tab>(TABS.includes(start as Tab) ? (start as Tab) : 'details')
  if (id === 'new') return <NewRotation />
  const r = content.rotations.find((x) => x.id === id)
  if (!r) {
    return (
      <div className={a.page}>
        <a href="#admin-rotations" className={a.back}><Icon name="back" size={16} />Rotations</a>
        <div className={a.empty}><p className={a.emptyTitle}>There’s no rotation with the id “{id}”.</p><a className={a.linkBtn} href="#admin-rotations">Back to all rotations</a></div>
      </div>
    )
  }
  const ps = problemsFor(problems, r.id).filter((p) => p.field !== 'debrief')
  const meta = content.meta.rotations[r.id]
  const filled = r.patients.filter(Boolean).length
  const patientFields = new Set(['patients', 'pool', 'presentation', 'complaint', 'setting', 'portrait', 'id-patient'])
  const onPatients = ps.filter((p) => p.patient || patientFields.has(p.field ?? ''))
  const onLook = ps.filter((p) => p.field === 'look')
  const onMaterials = ps.filter((p) => p.field === 'material')
  const onDetails = ps.filter((p) => !onPatients.includes(p) && !onLook.includes(p) && !onMaterials.includes(p))
  const dot = (list: Problem[]) => list.some((p) => p.level === 'block') && <span className={a.tabDot} aria-label="has problems" />

  return (
    <div className={a.page}>
      <a href="#admin-rotations" className={a.back}><Icon name="back" size={16} />Rotations</a>
      <div className={a.head}>
        <div className={a.titleRow}>
          <RotationIcon src={content.looks[r.id]?.image ?? null} name={r.name || 'New'} size={48} />
          <div>
            <h1 className={a.h1}>{r.name || 'Untitled rotation'}</h1>
            <div className={a.row}>
              <StatusTag status={r.live === false ? 'retired' : meta?.status ?? 'draft'} />
              <Checks ps={ps} />
            </div>
          </div>
        </div>
        <div className={a.row}>
          <LiveButton r={r} />
          <RotationDownload r={r} />
        </div>
      </div>
      {r.live === false && (
        <div className={a.banner} role="status">
          <div>{meta?.everPublished
            ? <><strong>Unpublished.</strong> <span className={a.muted}>Nobody new can start {r.name || 'this rotation'}. Learners already in it can finish it. You can keep editing it.</span></>
            : <><strong>Not on the learner site yet.</strong> <span className={a.muted}>Put its six patients in, then Publish. Every other edit goes live at once.</span></>}</div>
        </div>
      )}
      <Tabs<Tab> label="Rotation" value={tab} onChange={setTab} tabs={[
        { id: 'details', label: <>Details{dot(onDetails)}</> },
        { id: 'patients', label: <>Patients <span className={a.tabCount}>{filled} of {SLOTS}</span>{dot(onPatients)}</> },
        { id: 'look', label: <>Look{dot(onLook)}</> },
        { id: 'materials', label: <>Materials{dot(onMaterials)}</> },
        { id: 'preview', label: 'Preview' },
      ]} />
      <div role="tabpanel">
        {tab === 'details' && <Details r={r} ps={onDetails} elsewhere={onPatients} onShowPatients={() => setTab('patients')} />}
        {tab === 'patients' && <Patients r={r} ps={ps} />}
        {tab === 'look' && <LookTab r={r} ps={onLook} />}
        {tab === 'materials' && <MaterialsTab r={r} ps={onMaterials} />}
        {tab === 'preview' && <PreviewTab r={r} />}
      </div>
    </div>
  )
}

/* ---------- New rotation ---------- */

function NewRotation() {
  const { go } = useApp()
  const { createRotation, content } = useAdmin()
  const [name, setName] = useState('')
  const [created, setCreated] = useState(false)
  const taken = !created && content.rotations.some((r) => r.name.trim().toLowerCase() === name.trim().toLowerCase())
  const id = slug(name).replace(/[0-9]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '')
  function create() {
    if (!name.trim() || taken) return
    setCreated(true)
    go('admin-rotation-' + createRotation(name.trim()))
  }
  return (
    <div className={a.page}>
      <a href="#admin-rotations" className={a.back}><Icon name="back" size={16} />Rotations</a>
      <h1 className={a.h1}>New rotation</h1>
      <form className={a.formCard} onSubmit={(e) => { e.preventDefault(); create() }}>
        <Field label="Name" id="new-name" learner hint="By body system, as learners will see it: “Gastroenterology”, not a diagnosis.">
          <input id="new-name" className={a.input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </Field>
        {name.trim() && (taken
          ? <p className={a.blockText}>There’s already a rotation called {name.trim()}.</p>
          : <p className={a.hint}>Its id will be <code className={a.code}>{id || 'rotation'}</code>. You can change it until it’s published.</p>)}
        <p className={a.hint}>It starts off the learner site. Once its six patients are in, Publish puts it on.</p>
        <div className={a.row}>
          <button type="submit" className={a.primaryBtn} disabled={!name.trim() || taken}>Create rotation</button>
          <a href="#admin-rotations" className={a.linkBtn}>Cancel</a>
        </div>
      </form>
    </div>
  )
}

/* ---------- Details ---------- */

function Details({ r, ps, elsewhere, onShowPatients }: { r: Rotation; ps: Problem[]; elsewhere: Problem[]; onShowPatients: () => void }) {
  const { go } = useApp()
  const { content, updateRotation, changeRotationId } = useAdmin()
  const locked = !!content.meta.rotations[r.id]?.everPublished
  const [idDraft, setIdDraft] = useState(r.id)
  const on = (field: string) => ps.filter((p) => p.field === field && !p.patient)
  const objectives = r.objectives
  const setObjectives = (next: string[]) => updateRotation(r.id, { objectives: next })
  const idValid = /^[a-z]+(-[a-z]+)*$/.test(idDraft)
  const idTaken = idDraft !== r.id && content.rotations.some((x) => x.id === idDraft)

  function commitId() {
    if (!idValid || idTaken || idDraft === r.id) return
    const next = changeRotationId(r.id, idDraft)
    if (next !== r.id) go('admin-rotation-' + next)
  }

  return (
    <div className={a.split}>
      <div className={a.formCard}>
        <Field label="Name" id="rot-name" learner problems={on('name')}>
          <input id="rot-name" className={a.input} value={r.name} onChange={(e) => updateRotation(r.id, { name: e.target.value })} />
        </Field>

        <Field label="Id" id="rot-id" hint={locked ? undefined : 'Lowercase letters, with hyphens if needed. Locked once published.'} problems={on('id')}>
          {locked ? (
            <p className={a.lockedField}><Icon name="lock" size={14} /><code className={a.code}>{r.id}</code><span className={a.muted}>Locked: learners have used this rotation, and certificates carry its id. Rename it with Name.</span></p>
          ) : (
            <>
              <input id="rot-id" className={a.input} value={idDraft} onChange={(e) => setIdDraft(e.target.value.toLowerCase())} onBlur={commitId} onKeyDown={(e) => { if (e.key === 'Enter') commitId() }} aria-describedby="rot-id-hint" aria-invalid={!idValid || idTaken} />
              {!idValid && <p className={a.blockText}>Use lowercase letters, with hyphens between words.</p>}
              {idTaken && <p className={a.blockText}>Another rotation already uses “{idDraft}”.</p>}
            </>
          )}
        </Field>

        <Field label="Blurb" id="rot-blurb" learner hint="One sentence. Shown on the Rotations page." problems={on('blurb')}>
          <textarea id="rot-blurb" className={a.textarea} rows={2} value={r.blurb} onChange={(e) => updateRotation(r.id, { blurb: e.target.value })} aria-describedby="rot-blurb-hint" />
        </Field>

        <fieldset className={a.fieldset}>
          <div className={a.fieldHead}>
            <legend className={a.label}>Scores</legend>
            <LearnerSees />
          </div>
          <p className={a.hint}>What this rotation asks for. Leave it at {TARGET}% unless faculty want something else.</p>
          <div className={a.scoreFields}>
            <ScoreField id="rot-target" label="Target for every competency" note="The certificate needs every competency at this or more, and puts the learner on call. The target line on patient pages and debriefs." value={r.target ?? TARGET} dflt={TARGET} onChange={(v) => updateRotation(r.id, { target: v })} />
          </div>
          <ProblemList ps={on('scores')} compact />
        </fieldset>

        <fieldset className={a.fieldset}>
          <div className={a.fieldHead}>
            <legend className={a.label}>Learning objectives</legend>
            <LearnerSees />
          </div>
          <p className={a.hint}>Written for faculty to approve. Learners see the first 4, then a link to the rest. The rotation’s topic is fine; a patient’s diagnosis isn’t.</p>
          <ol className={a.objectives}>
            {objectives.map((o, i) => (
              <li key={i} className={a.objective}>
                <span className={a.objNum} aria-hidden="true">{i + 1}</span>
                <textarea className={a.textarea} rows={1} value={o} aria-label={`Objective ${i + 1}`} onChange={(e) => setObjectives(objectives.map((x, k) => (k === i ? e.target.value : x)))} />
                <span className={a.objActions}>
                  <button type="button" className={a.move} aria-label={`Move objective ${i + 1} up`} disabled={i === 0} onClick={() => { const n = [...objectives]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setObjectives(n) }}><Icon name="M6 15l6-6 6 6" size={16} /></button>
                  <button type="button" className={a.move} aria-label={`Move objective ${i + 1} down`} disabled={i === objectives.length - 1} onClick={() => { const n = [...objectives]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; setObjectives(n) }}><Icon name="down" size={16} /></button>
                  <button type="button" className={a.move} aria-label={`Remove objective ${i + 1}`} onClick={() => setObjectives(objectives.filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>
                </span>
                {i === 3 && objectives.length > 4 && <span className={a.foldLine}>Learners see the objectives above this line first.</span>}
              </li>
            ))}
          </ol>
          <button type="button" className={a.secondary} onClick={() => setObjectives([...objectives, ''])}><Icon name="M12 5v14M5 12h14" size={16} />Add objective</button>
          <ProblemList ps={[...on('objectives')]} compact />
        </fieldset>
      </div>

      <aside className={a.sideCard} aria-labelledby="checks-h">
        <h2 id="checks-h" className={a.h2}>Checks</h2>
        {ps.length ? <ProblemList ps={ps} compact /> : <p className={a.ok}><Icon name="check" size={14} />Details are all clear.</p>}
        {elsewhere.length > 0 && (
          <p className={a.elsewhere}>
            <span>Patients tab: <Checks ps={elsewhere} /></span>
            <button type="button" className={a.linkBtn} onClick={onShowPatients}>Show</button>
          </p>
        )}
      </aside>
    </div>
  )
}

/* ---------- Patients ---------- */

type Picking = { place: Place } | null

function Patients({ r, ps }: { r: Rotation; ps: Problem[] }) {
  const { content } = useAdmin()
  const [picking, setPicking] = useState<Picking>(null)
  const [removing, setRemoving] = useState<Patient | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const { setSettings } = useAdmin()
  const everyone = [...r.patients, ...r.pool].map((id) => content.patients[id]).filter((p): p is Patient => !!p)
  const noSetting = everyone.filter((p) => !p.setting)
  const onField = (field: string) => ps.filter((p) => p.field === field && !p.patient)

  return (
    <div className={a.stackLg}>
      <section aria-labelledby="six-h" className={a.section}>
        <div className={a.sectionHead}>
          <h2 id="six-h" className={a.h2}>The four phases</h2>
          <p className={a.hint}>Six patients in order, from common and foundational to acute or must-not-miss. Each phase has its own tries and debrief. Moving a patient up or down moves it between phases.</p>
        </div>
        <ProblemList ps={onField('patients')} compact />
        <div className={a.phases}>
          {PHASE_NAMES.map((ph) => {
            const [from, to] = PHASE_SLOTS[ph]
            return (
              <section key={ph} className={a.phase} aria-labelledby={`ph-${ph}`}>
                <div className={a.phaseHead}>
                  <h3 id={`ph-${ph}`} className={a.h3}>{ph} <span className={a.tabCount}>{to - from === 1 ? '1 patient' : `${to - from} patients`}</span></h3>
                  <p className={a.hint}>{PHASE_NOTE[ph]}</p>
                  <PhaseSettings r={r} ph={ph} />
                </div>
                <div className={a.phaseSlots} data-n={to - from}>
                  {Array.from({ length: to - from }, (_x, k) => from + k).map((i) => (
                    <SlotCard key={i} r={r} index={i} ps={ps} onEdit={setEditing} onPick={() => setPicking({ place: { kind: 'slot', index: i } })} onRemove={setRemoving} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="pool-h" className={a.section}>
        <div className={a.sectionHeadRow}>
          <div className={a.sectionHead}>
            <h2 id="pool-h" className={a.h2}>Pool <span className={a.tabCount}>{r.pool.length}</span></h2>
            <p className={a.hint}>Join OnCall shifts once a learner earns this rotation’s certificate. Shift cards show the setting and chief complaint, never the rotation or presentation.</p>
          </div>
          <span className={a.row}>
            {noSetting.length > 0 && <button type="button" className={a.secondary} onClick={() => setSettings(Object.fromEntries(noSetting.map((p) => [p.id, suggestSetting(p)])), `${r.name}: suggested settings for ${noSetting.length} patients`)}>Fill {noSetting.length} missing {noSetting.length === 1 ? 'setting' : 'settings'}</button>}
            <button type="button" className={a.secondary} onClick={() => setPicking({ place: { kind: 'pool' } })}><Icon name="M12 5v14M5 12h14" size={16} />Add a case</button>
          </span>
        </div>
        <ProblemList ps={onField('pool')} compact />
        {r.pool.length === 0
          ? <div className={a.emptySmall}>No pool patients yet.</div>
          : <ul className={a.poolList}>{r.pool.map((id) => content.patients[id] && <PoolRow key={id} p={content.patients[id]} ps={ps} onRemove={setRemoving} onEdit={() => setEditing(id)} />)}</ul>}
      </section>

      <datalist id="rot-places">{HOSPITAL_PLACES.map((v) => <option key={v} value={v} />)}</datalist>
      {picking && <CasePicker r={r} place={picking.place} onClose={() => setPicking(null)} />}
      {removing && <RemoveDialog p={removing} r={r} onClose={() => setRemoving(null)} />}
      {editing && content.patients[editing] && <PatientPanel p={content.patients[editing]} ps={ps.filter((x) => x.patient === editing)} onClose={() => setEditing(null)} onRemove={() => { setRemoving(content.patients[editing]); setEditing(null) }} />}
    </div>
  )
}

/** One phase box's settings (Samyak, 3 Dec): tries at each answer, and the professor's debrief on or off. */
function PhaseSettings({ r, ph }: { r: Rotation; ph: Phase }) {
  const { setPhase } = useAdmin()
  const s = phaseSetup(r, ph)
  const d = PHASE_DEFAULTS[ph]
  const changed = s.tries !== d.tries || s.debrief !== d.debrief
  const put = (next: Partial<typeof s>) => setPhase(r.id, ph, { ...s, ...next })
  const tid = `tries-${ph}`
  return (
    <div className={a.phaseSet}>
      <div className={a.triesRow}>
        <label htmlFor={tid} className={a.labelSm}>Tries at each answer</label>
        <span className={a.stepper}>
          <button type="button" className={a.move} aria-label={`One try fewer in ${ph}`} disabled={s.tries <= 1} onClick={() => put({ tries: s.tries - 1 })}><Icon name="M5 12h14" size={14} /></button>
          <input id={tid} className={a.stepperInput} type="number" min={1} max={5} inputMode="numeric" value={s.tries}
            onChange={(e) => { const v = Number(e.target.value); if (v >= 1 && v <= 5) put({ tries: v }) }} />
          <button type="button" className={a.move} aria-label={`One more try in ${ph}`} disabled={s.tries >= 5} onClick={() => put({ tries: s.tries + 1 })}><Icon name="M12 5v14M5 12h14" size={14} /></button>
        </span>
      </div>
      <p className={a.hint}>{s.tries === 1 ? 'One try: a mistake is pointed out and they move on.' : `${s.tries} tries: after a miss they look again, up to ${s.tries} times.`} History taking has no tries.</p>
      <label className={a.switchRow}>
        <input type="checkbox" role="switch" checked={s.debrief} onChange={(e) => put({ debrief: e.target.checked })} />
        <span>Professor’s debrief</span>
      </label>
      <p className={a.hint}>{s.debrief ? 'After each visit, the professor goes through it with them.' : 'Off: after each visit they see their scores only.'}</p>
      {changed && <button type="button" className={a.linkBtn} onClick={() => setPhase(r.id, ph, null)}>Back to the defaults ({d.tries} {d.tries === 1 ? 'try' : 'tries'}, debrief on)</button>}
    </div>
  )
}

function SlotCard({ r, index, ps, onPick, onRemove, onEdit }: { r: Rotation; index: number; ps: Problem[]; onPick: () => void; onRemove: (p: Patient) => void; onEdit: (id: string) => void }) {
  const { content, swapSlots } = useAdmin()
  const id = r.patients[index]
  const p = id ? content.patients[id] : undefined
  const label = slotLabel(index)
  if (!p) return <EmptySlot label={label} onPick={onPick} />
  return (
    <PatientCard p={p} label={label} ps={ps} onEdit={() => onEdit(p.id)} onChange={onPick} onRemove={() => onRemove(p)}
      moves={<>
        <button type="button" className={a.move} aria-label={`Move ${p.name} earlier`} disabled={index === 0} onClick={() => swapSlots(r.id, index, index - 1)}><Icon name="M6 15l6-6 6 6" size={16} /></button>
        <button type="button" className={a.move} aria-label={`Move ${p.name} later`} disabled={index === SLOTS - 1} onClick={() => swapSlots(r.id, index, index + 1)}><Icon name="down" size={16} /></button>
      </>} />
  )
}

function EmptySlot({ label, onPick }: { label: string; onPick: () => void }) {
  return (
    <div className={a.slotEmpty}>
      <span className={a.slotLabel}>{label}</span>
      <span className={a.muted}>Empty</span>
      <button type="button" className={a.secondary} onClick={onPick}>Choose a case</button>
    </div>
  )
}

function PatientCard({ p, label, ps, onChange, onRemove, onEdit, moves }: { p: Patient; label: string; ps: Problem[]; onChange: () => void; onRemove: () => void; onEdit: () => void; moves?: ReactNode }) {
  const { diagnosisOf } = useAdmin()
  const mine = ps.filter((x) => x.patient === p.id)
  return (
    <div className={a.slotCard}>
      <div className={a.slotTop}>
        <span className={a.slotLabel}>{label}</span>
        {moves && <span className={a.moves}>{moves}</span>}
      </div>
      <div className={a.who}>
        <span className={a.avatar}><Portrait src={p.portrait} name={p.name} /></span>
        <span className={a.whoText}>
          <span className={a.rotName}>{p.name}</span>
          <span className={a.muted}>{p.age} · {p.sex}</span>
        </span>
      </div>
      {diagnosisOf(p.id) && <FacultyOnly>{diagnosisOf(p.id)}</FacultyOnly>}
      <dl className={a.patientFacts}>
        {p.role !== 'pool' && <div><dt>Presentation</dt><dd>{p.presentation || <span className={a.missing}>None yet</span>}</dd></div>}
        <div><dt>Chief complaint</dt><dd>{p.complaint ? `“${p.complaint}”` : <span className={a.missing}>None yet</span>}</dd></div>
        <div><dt>Setting</dt><dd>{p.setting || <span className={a.missing}>None yet</span>}</dd></div>
      </dl>
      <ProblemList ps={mine} compact />
      <div className={a.cardActions}>
        <button type="button" className={a.secondary} onClick={onEdit}>Edit details</button>
        <button type="button" className={a.linkBtn} onClick={onChange}>Change</button>
        <button type="button" className={a.linkBtn} onClick={onRemove}>Remove</button>
      </div>
    </div>
  )
}

function PoolRow({ p, ps, onRemove, onEdit }: { p: Patient; ps: Problem[]; onRemove: (p: Patient) => void; onEdit: () => void }) {
  const { diagnosisOf, updatePatient } = useAdmin()
  const mine = ps.filter((x) => x.patient === p.id && x.rule !== 13)
  const sid = 'set-' + p.id
  return (
    <li className={a.poolRow}>
      <span className={a.avatarSm}><Portrait src={p.portrait} name={p.name} /></span>
      <span className={a.whoText}>
        <span className={a.rotName}>{p.name}</span>
        <span className={a.muted}>{p.age} · {p.sex}{p.inpatient ? ' · inpatient' : ''}</span>
        <span className={a.poolComplaint}>{p.complaint ? `“${p.complaint}”` : <span className={a.missing}>No chief complaint</span>}</span>
      </span>
      <span className={a.poolDx}>{diagnosisOf(p.id) && <FacultyOnly>{diagnosisOf(p.id)}</FacultyOnly>}</span>
      <span className={a.poolSetting}>
        <label htmlFor={sid} className="sr-only">Shift setting for {p.name}</label>
        <input id={sid} className={[a.input, p.setting ? '' : a.inputWarn].join(' ')} list="rot-places" value={p.setting ?? ''} placeholder="Setting, e.g. Emergency, Bay 4" onChange={(e) => updatePatient(p.id, { setting: e.target.value || null })} />
      </span>
      <span className={a.poolActions}>
        <button type="button" className={a.linkBtn} onClick={onEdit} aria-label={`Edit ${p.name}’s details`}>Edit</button>
        <button type="button" className={a.move} aria-label={`Remove ${p.name}`} onClick={() => onRemove(p)}><Icon name="close" size={16} /></button>
      </span>
      {mine.length > 0 && <div className={a.poolProblems}><ProblemList ps={mine} compact /></div>}
    </li>
  )
}

/* ---------- Case picker ---------- */

function CasePicker({ r, place, onClose }: { r: Rotation; place: Place; onClose: () => void }) {
  const { content, placeCase } = useAdmin()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState(CATEGORY_FOR[r.id] ?? 'all')
  const [error, setError] = useState<string | null>(null)
  const categories = useMemo(() => [...new Set(CASES.map((c) => c.category))].sort(), [])
  const target = place.kind === 'slot' ? slotLabel(place.index) : 'the pool'
  const occupantId = place.kind === 'slot' ? r.patients[place.index] : ''
  const occupant = occupantId ? content.patients[occupantId] : undefined

  const rows = CASES.filter((c) => (cat === 'all' || c.category === cat) && (!q.trim() || (c.name + ' ' + c.diagnosis).toLowerCase().includes(q.trim().toLowerCase()))).map((c) => {
    const pid = patientForCase(content, c.caseId)
    const at = pid ? placeOf(content, pid) : null
    const here = at?.rotation.id === r.id
    const where = !at ? 'Unassigned' : `${here ? 'This rotation' : at.rotation.name} · ${at.place.kind === 'slot' ? slotLabel(at.place.index) : 'Pool'}`
    const isOccupant = (!!pid && pid === occupantId) || (place.kind === 'pool' && here && at?.place.kind === 'pool')
    const blocked = (at && !here) ? `In ${at.rotation.name}` : c.qa !== 'active' ? 'Not QA-passed' : null
    return { c, where, here, isOccupant, blocked }
  })

  function choose(caseId: string) {
    const err = placeCase(r.id, place, caseId)
    if (err) setError(err)
    else onClose()
  }

  return (
    <Modal title={`Choose a case for ${target}`} onClose={onClose} size="full">
      <div className={a.pickerHead}>
        <h2 className={a.h2}>Choose a case for {target}</h2>
        <p className={a.hint}>
          {occupant ? `${occupant.name} is there now. A case from this rotation swaps places with them; a new case replaces them, and they go back to Unassigned.` : 'One case, one rotation, one role. Cases in other rotations can’t be chosen.'}
        </p>
      </div>
      <div className={a.pickerFilters}>
        <label className={a.searchBox}>
          <Icon name="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" size={16} />
          <span className="sr-only">Search by name or diagnosis</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or diagnosis" />
        </label>
        <label className={a.selectLabel}>
          <span>Category</span>
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <span className={a.muted} aria-live="polite">{rows.length} {rows.length === 1 ? 'case' : 'cases'}</span>
      </div>
      {error && <p role="alert" className={a.alert}>{error}</p>}
      {rows.length === 0 ? (
        <div className={a.emptySmall}>No cases match{q.trim() ? ` “${q.trim()}”` : ''}{cat !== 'all' ? ` in ${cat}` : ''}. <button type="button" className={a.linkBtn} onClick={() => { setQ(''); setCat('all') }}>Clear filters</button></div>
      ) : (
        <ul className={a.caseList}>
          {rows.map(({ c, where, here, isOccupant, blocked }) => (
            <li key={c.caseId} className={[a.caseRow, blocked ? a.caseBlocked : ''].join(' ')}>
              <span className={a.whoText}>
                <span className={a.rotName}>{c.name}</span>
                <span className={a.muted}>{c.age} · {c.sex} · {c.category}{c.inpatient ? ' · inpatient' : ''}</span>
              </span>
              <span><FacultyOnly>{c.diagnosis}</FacultyOnly></span>
              <span className={where === 'Unassigned' ? a.unassigned : here ? a.hereText : a.muted}>{where}</span>
              {isOccupant
                ? <span className={a.hereText}>Here now</span>
                : blocked
                  ? <span className={a.muted}>{blocked}</span>
                  : <button type="button" className={a.secondary} onClick={() => choose(c.caseId)} aria-label={`Choose ${c.name}`}>Choose</button>}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

/* ---------- Remove ---------- */

export function RemoveDialog({ p, r, onClose }: { p: Patient; r: Rotation; onClose: () => void }) {
  const { removePatient, content } = useAdmin()
  const published = !!content.meta.rotations[r.id]?.everPublished
  return (
    <Modal title={`Remove ${p.name}?`} onClose={onClose}>
      <h2 className={a.h2}>Remove {p.name} from {r.name}?</h2>
      <p>{published ? `Learners who’ve already seen ${p.name} keep their visits and scores. Nobody new will get this patient once the change is published.` : 'This rotation hasn’t been published, so no learner has seen this patient.'}</p>
      <p className={a.muted}>The case goes back to Unassigned, so you can use it again.</p>
      <div className={a.row}>
        <button type="button" className={a.dangerBtn} onClick={() => { removePatient(p.id); onClose() }}>Remove</button>
        <button type="button" className={a.secondary} onClick={onClose}>Cancel</button>
      </div>
    </Modal>
  )
}

/* ---------- Scores (12 Nov) ---------- */

function ScoreField({ id, label, note, value, dflt, onChange }: { id: string; label: string; note: string; value: number; dflt: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState(String(value))
  const [seen, setSeen] = useState(value)
  if (seen !== value) { setSeen(value); setDraft(String(value)) }
  const commit = (t: string) => { const n = Number(t); if (t.trim() && Number.isFinite(n)) onChange(Math.round(n)); else setDraft(String(value)) }
  return (
    <div className={a.scoreField}>
      <label htmlFor={id} className={a.labelSm}>{label}</label>
      <span className={a.scoreInput}>
        <input id={id} className={a.input} type="number" inputMode="numeric" min={50} max={100} step={1} value={draft} aria-describedby={id + '-note'}
          onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value.trim() && Number.isInteger(n) && n >= 50 && n <= 100) onChange(n) }}
          onBlur={(e) => commit(e.target.value)} />
        <span aria-hidden="true">%</span>
      </span>
      <span id={id + '-note'} className={a.hint}>{note} {value === dflt ? <>Default.</> : <button type="button" className={a.linkBtn} onClick={() => onChange(dflt)}>Back to {dflt}%</button>}</span>
    </div>
  )
}

/* ---------- Unpublish (12 Nov) ---------- */

function LiveButton({ r }: { r: Rotation }) {
  const { content, problems, setLive } = useAdmin()
  const [asking, setAsking] = useState(false)
  const off = r.live === false
  const lastOn = !off && content.rotations.filter((x) => x.live !== false).length === 1
  if (off) {
    // Edits go live at once (3 Dec), so a rotation goes on the site only once nothing in it blocks.
    const blocked = problemsFor(problems, r.id).some((p) => p.level === 'block' && p.field !== 'debrief')
    const again = !!content.meta.rotations[r.id]?.everPublished
    return <button type="button" className={a.primaryBtn} disabled={blocked} title={blocked ? 'Fix the problems first.' : undefined} onClick={() => setLive(r.id, true)}>{again ? 'Publish again' : 'Publish'}</button>
  }
  return (
    <>
      <button type="button" className={a.secondary} disabled={lastOn} title={lastOn ? 'Learners need at least one rotation.' : undefined} onClick={() => setAsking(true)}>Unpublish</button>
      {asking && (
        <Modal title={`Unpublish ${r.name}?`} onClose={() => setAsking(false)}>
          <h2 className={a.h2}>Unpublish {r.name}?</h2>
          <p>Nobody new can start {r.name}: it leaves the rotations list, onboarding and sign-up at once. Learners already in it can finish it, and keep their certificate and shift patients.</p>
          <p className={a.muted}>Nothing is deleted. Its patients, look and reading stay here, and you can publish it again any time.</p>
          <div className={a.row}>
            <button type="button" className={a.dangerBtn} onClick={() => { setLive(r.id, false); setAsking(false) }}>Unpublish</button>
            <button type="button" className={a.secondary} onClick={() => setAsking(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}

/* ---------- A patient's details (12 Nov: Cases folded into the rotation) ---------- */

function PatientPanel({ p, ps, onClose, onRemove }: { p: Patient; ps: Problem[]; onClose: () => void; onRemove: () => void }) {
  const { content, diagnosisOf, updatePatient } = useAdmin()
  const c = CASES.find((x) => x.caseId === content.caseOf[p.id])
  const on = (f: string) => ps.filter((x) => x.field === f)
  const other = ps.filter((x) => !['presentation', 'complaint', 'setting', 'portrait', 'name'].includes(x.field ?? ''))
  const hasFile = PORTRAITS.has(p.id)
  const role = p.role === 'pool' ? 'Shift pool' : 'Rotation patient'
  return (
    <SidePanel label={`${p.name}’s details`} onClose={onClose}>
      <div className={a.panelHead}>
        <span className={a.avatar}><Portrait src={p.portrait} name={p.name} /></span>
        <div>
          <h2 className={a.h2}>{p.name}</h2>
          <p className={a.muted}>{role}</p>
        </div>
      </div>

      <dl className={a.facultyBox} aria-label="Faculty only">
        <div className={a.facultyBoxHead}><Icon name="lock" size={14} />Faculty only. Never sent to learners.</div>
        <div><dt>Diagnosis</dt><dd>{diagnosisOf(p.id) ?? 'Not linked to a case'}</dd></div>
        {c && <div><dt>Case id</dt><dd><code className={a.code}>{c.caseId}</code></dd></div>}
        {c && <div><dt>QA</dt><dd>{c.qa === 'active' ? 'Active' : 'Not verified'}</dd></div>}
        <div><dt>Inpatient</dt><dd>{p.inpatient ? 'Yes' : 'No'}</dd></div>
      </dl>

      <div className={a.panelFields}>
        <h3 className={a.h3}>What learners see</h3>
        <div className={a.twoFields}>
          <Field label="Name" id="pp-name" learner problems={on('name')}>
            <input id="pp-name" className={a.input} value={p.name} onChange={(e) => updatePatient(p.id, { name: e.target.value })} />
          </Field>
          <Field label="Age" id="pp-age">
            <input id="pp-age" className={a.input} inputMode="numeric" value={String(p.age)} onChange={(e) => { const v = e.target.value.trim(); updatePatient(p.id, { age: /^\d+$/.test(v) ? Number(v) : v }) }} />
          </Field>
        </div>
        <Field label="Sex" id="pp-sex" hint={c && p.sex !== c.sex ? `Differs from the case file (${c.sex}).` : 'Male or Female set he or she; anything else uses they.'}>
          <select id="pp-sex" className={a.input} value={['Male', 'Female'].includes(p.sex) ? p.sex : 'Other'} onChange={(e) => updatePatient(p.id, { sex: e.target.value })}>
            <option>Female</option><option>Male</option><option value="Other">Another or not stated</option>
          </select>
        </Field>
        {p.role === 'pool' ? (
          <p className={a.hint}>Pool patients have no presentation. Shifts never show the rotation, body system or presentation.</p>
        ) : (
          <Field label="Presentation" id="pp-pres" learner hint="Never a diagnosis: “Chronic abdominal pain”, not “Crohn’s disease”." problems={on('presentation')}>
            <input id="pp-pres" className={a.input} value={p.presentation ?? ''} onChange={(e) => updatePatient(p.id, { presentation: e.target.value })} />
          </Field>
        )}
        <Field label="Chief complaint" id="pp-comp" learner hint="What the patient comes in with, in their own words. Shown on patient cards, shift cards and the patient page. Never names the condition. Past about 110 characters it’s cut with “…” on phones." problems={on('complaint')}>
          <textarea id="pp-comp" className={a.textarea} rows={3} value={p.complaint} onChange={(e) => updatePatient(p.id, { complaint: e.target.value })} />
          <span className={a.charCount} aria-live="polite">{p.complaint.length} characters</span>
          {c && (
            <div className={a.original}>
              <span className={a.muted}>Case file: “{c.complaint}”</span>
              {p.complaint !== c.complaint && <button type="button" className={a.linkBtn} onClick={() => updatePatient(p.id, { complaint: c.complaint })}>Use the case’s words</button>}
            </div>
          )}
        </Field>
        <Field label="Setting" id="pp-set" learner hint="Where in the OnCall hospital the learner meets them. Pick a place by the case, never by rotation." problems={on('setting')}>
          <input id="pp-set" className={a.input} list="pp-places" value={p.setting ?? ''} onChange={(e) => updatePatient(p.id, { setting: e.target.value || null })} />
          <datalist id="pp-places">{HOSPITAL_PLACES.map((v) => <option key={v} value={v} />)}</datalist>
          {(!p.setting || !HOSPITAL_PLACES.includes(p.setting)) && <button type="button" className={a.suggest} onClick={() => updatePatient(p.id, { setting: suggestSetting(p) })}>Suggest from the case: “{suggestSetting(p)}”</button>}
        </Field>
        <Field label="Portrait" id="pp-portrait" problems={on('portrait')}>
          <div className={a.portraitRow}>
            <span className={a.avatar}><Portrait src={p.portrait} name={p.name} /></span>
            {p.portrait
              ? <span className={a.muted}><code className={a.code}>{p.portrait}</code></span>
              : hasFile
                ? <button id="pp-portrait" type="button" className={a.secondary} onClick={() => updatePatient(p.id, { portrait: `patients/${p.id}.png` })}>Use patients/{p.id}.png</button>
                : <span className={a.muted}>No portrait yet. Learners see initials. Add <code className={a.code}>patients/{p.id}.png</code> to the app’s public folder.</span>}
          </div>
        </Field>
        {other.length > 0 && <ProblemList ps={other} compact />}
        <p className={a.hint}>Edits are saved as you type and go live at once. They’re in the rotation’s JSON too.</p>
        <div className={a.panelActions}>
          <button type="button" className={a.primaryBtn} onClick={onClose}>Done</button>
          <button type="button" className={a.linkBtn} onClick={onRemove}>Remove from rotation</button>
        </div>
      </div>
    </SidePanel>
  )
}
