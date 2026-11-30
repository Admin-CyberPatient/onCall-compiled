// Cases (build step 3): every CyberPatient case from the roster, where it's used, and its learner-facing fields.
import { useMemo, useState } from 'react'
import { Icon, Portrait, Segmented, SidePanel } from '../components/basics'
import type { Patient, Rotation } from '../types'
import { slug, type Problem } from './rules'
import { CASES, CATEGORY_FOR, PORTRAITS, SLOTS, patientForCase, placeOf, slotLabel, useAdmin, type Place, type RosterCase } from './store'
import { Checks, FacultyOnly, Field, ProblemList } from './parts'
import { RemoveDialog } from './RotationEditor'
import { HOSPITAL_PLACES, suggestSetting } from './hospital'
import a from './admin.module.css'

/** A case not in any rotation yet still shows its photo when public/patients has one (10 Nov). */
const casePortrait = (name: string) => (PORTRAITS.has(slug(name)) ? `patients/${slug(name)}.png` : null)

type Use = 'all' | 'unassigned' | 'rotation' | 'pool' | 'problems'

interface Row { c: RosterCase; p?: Patient; r?: Rotation; place?: Place; ps: Problem[] }

const placeText = (place: Place) => (place.kind === 'slot' ? slotLabel(place.index) : 'Pool')

export function CasesPage() {
  const { content, problems } = useAdmin()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [use, setUse] = useState<Use>('all')
  const [open, setOpen] = useState<string | null>(null)
  const categories = useMemo(() => [...new Set(CASES.map((c) => c.category))].sort(), [])

  const rows: Row[] = useMemo(() => CASES.map((c) => {
    const pid = patientForCase(content, c.caseId)
    const at = pid ? placeOf(content, pid) : null
    return { c, p: pid ? content.patients[pid] : undefined, r: at?.rotation, place: at?.place, ps: pid ? problems.filter((x) => x.patient === pid) : [] }
  }), [content, problems])

  const is = (x: Row, u: Use) =>
    u === 'all' ||
    (u === 'unassigned' && !x.p) ||
    (u === 'rotation' && x.place?.kind === 'slot') ||
    (u === 'pool' && x.place?.kind === 'pool') ||
    (u === 'problems' && x.ps.length > 0)
  const count = (u: Use) => rows.filter((x) => is(x, u)).length
  const needle = q.trim().toLowerCase()
  const shown = rows.filter((x) => is(x, use) && (cat === 'all' || x.c.category === cat) && (!needle || (x.c.name + ' ' + x.c.diagnosis).toLowerCase().includes(needle)))
  const openRow = open ? rows.find((x) => x.c.caseId === open) : undefined

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Cases</h1>
          <p className={a.sub}>{CASES.length} CyberPatient cases. {count('unassigned')} aren’t used in any rotation yet.</p>
        </div>
      </div>

      <Segmented<Use> label="Show" value={use} onChange={setUse} small options={[
        { id: 'all', label: `All ${rows.length}` },
        { id: 'unassigned', label: `Unassigned ${count('unassigned')}` },
        { id: 'rotation', label: `In the six ${count('rotation')}` },
        { id: 'pool', label: `Pool ${count('pool')}` },
        { id: 'problems', label: `With problems ${count('problems')}` },
      ]} />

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
        <span className={a.muted} aria-live="polite">{shown.length} {shown.length === 1 ? 'case' : 'cases'}</span>
      </div>

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>No cases match.</p>
          <button type="button" className={a.linkBtn} onClick={() => { setQ(''); setCat('all'); setUse('all') }}>Clear filters</button>
        </div>
      ) : (
        <table className={[a.table, a.casesTable].join(' ')}>
          <caption className="sr-only">CyberPatient cases</caption>
          <thead>
            <tr>
              <th scope="col">Case</th>
              <th scope="col">Category</th>
              <th scope="col">Diagnosis <span className={a.thNote}>(faculty only)</span></th>
              <th scope="col">Used in</th>
              <th scope="col">Checks</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((x) => (
              <tr key={x.c.caseId}>
                <td data-label="Case">
                  <button type="button" className={a.rowBtn} onClick={() => setOpen(x.c.caseId)} aria-haspopup="dialog">
                    <span className={a.avatarSm}><Portrait src={x.p?.portrait ?? casePortrait(x.c.name)} name={x.c.name} /></span>
                    <span className={a.whoText}>
                      <span className={a.rotName}>{x.c.name}</span>
                      <span className={a.muted}>{x.c.age} · {x.c.sex}{x.c.inpatient ? ' · inpatient' : ''}</span>
                    </span>
                  </button>
                </td>
                <td data-label="Category" className={a.muted}>{x.c.category}</td>
                <td data-label="Diagnosis"><FacultyOnly label="">{x.c.diagnosis}</FacultyOnly></td>
                <td data-label="Used in">{x.r && x.place ? <a className={a.usedLink} href={'#admin-rotation-' + x.r.id}>{x.r.name} · {placeText(x.place)}</a> : <span className={a.unassigned}>Unassigned</span>}</td>
                <td data-label="Checks">{x.p ? <Checks ps={x.ps} /> : <span className={a.muted}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {openRow && <CasePanel row={openRow} onClose={() => setOpen(null)} />}
    </div>
  )
}

/* ---------- Side panel ---------- */

function CasePanel({ row, onClose }: { row: Row; onClose: () => void }) {
  const { c, p, r, place, ps } = row
  return (
    <SidePanel label={`Case: ${c.name}`} onClose={onClose}>
      <div className={a.panelHead}>
        <span className={a.avatar}><Portrait src={p?.portrait ?? casePortrait(c.name)} name={c.name} /></span>
        <div className={a.whoText}>
          <h2 className={a.h2}>{c.name}</h2>
          <span className={a.muted}>{c.age} · {p?.sex ?? c.sex} · {c.category}</span>
        </div>
      </div>
      <p className={a.panelWhere}>
        {r && place ? <>In <a className={a.usedLink} href={'#admin-rotation-' + r.id}>{r.name}</a> · {placeText(place)}</> : <span className={a.unassigned}>Unassigned</span>}
      </p>

      <dl className={a.facultyBox} aria-label="Faculty only">
        <div className={a.facultyBoxHead}><Icon name="lock" size={14} />Faculty only. Never sent to learners.</div>
        <div><dt>Diagnosis</dt><dd>{c.diagnosis}</dd></div>
        <div><dt>Case id</dt><dd><code className={a.code}>{c.caseId}</code></dd></div>
        <div><dt>QA</dt><dd>{c.qa === 'active' ? 'Active' : 'Not verified'}</dd></div>
        <div><dt>Inpatient</dt><dd>{c.inpatient ? 'Yes' : 'No'}</dd></div>
        <div><dt>Sex in case file</dt><dd>{c.sex}</dd></div>
      </dl>

      {p && r && place ? <LearnerFields c={c} p={p} r={r} place={place} ps={ps} /> : <Assign c={c} />}
    </SidePanel>
  )
}

function LearnerFields({ c, p, r, place, ps }: { c: RosterCase; p: Patient; r: Rotation; place: Place; ps: Problem[] }) {
  const { updatePatient } = useAdmin()
  const [removing, setRemoving] = useState(false)
  const on = (f: string) => ps.filter((x) => x.field === f)
  const other = ps.filter((x) => !['presentation', 'complaint', 'setting', 'portrait'].includes(x.field ?? ''))
  const hasFile = PORTRAITS.has(p.id)
  return (
    <div className={a.panelFields}>
      <h3 className={a.h3}>What learners see</h3>
      {place.kind === 'pool' ? (
        <p className={a.hint}>Pool patients have no presentation. Shifts never show the rotation, body system or presentation.</p>
      ) : (
        <Field label="Presentation" id="cp-pres" learner hint="Never a diagnosis: “Chronic abdominal pain”, not “Crohn’s disease”." problems={on('presentation')}>
          <input id="cp-pres" className={a.input} value={p.presentation ?? ''} onChange={(e) => updatePatient(p.id, { presentation: e.target.value })} />
        </Field>
      )}

      <Field label="Complaint" id="cp-comp" learner hint="The patient’s opening words, cut so they never name the condition." problems={on('complaint')}>
        <textarea id="cp-comp" className={a.textarea} rows={2} value={p.complaint} onChange={(e) => updatePatient(p.id, { complaint: e.target.value })} />
        <div className={a.original}>
          <span className={a.muted}>Case file: “{c.complaint}”</span>
          {p.complaint !== c.complaint && <button type="button" className={a.linkBtn} onClick={() => updatePatient(p.id, { complaint: c.complaint })}>Use the case’s words</button>}
        </div>
      </Field>

      <Field label="Setting" id="cp-set" learner hint={place.kind === 'pool' ? 'Where the patient is on a shift. Pick a place in the OnCall hospital.' : 'Where in the OnCall hospital the learner meets them. Shown on their patient page.'} problems={on('setting')}>
        <input id="cp-set" className={a.input} list="cp-places" value={p.setting ?? ''} onChange={(e) => updatePatient(p.id, { setting: e.target.value || null })} />
        <datalist id="cp-places">{HOSPITAL_PLACES.map((v) => <option key={v} value={v} />)}</datalist>
        {(!p.setting || !HOSPITAL_PLACES.includes(p.setting)) && <button type="button" className={a.suggest} onClick={() => updatePatient(p.id, { setting: suggestSetting(p) })}>Suggest from the case: “{suggestSetting(p)}”</button>}
      </Field>

      <Field label="Sex" id="cp-sex" hint={p.sex !== c.sex ? `Differs from the case file (${c.sex}).` : 'Male or Female set he or she; anything else uses they.'}>
        <select id="cp-sex" className={a.input} value={['Male', 'Female'].includes(p.sex) ? p.sex : 'Other'} onChange={(e) => updatePatient(p.id, { sex: e.target.value })}>
          <option>Female</option><option>Male</option><option value="Other">Another or not stated</option>
        </select>
      </Field>

      <Field label="Portrait" id="cp-portrait" problems={on('portrait')}>
        <div className={a.portraitRow}>
          <span className={a.avatar}><Portrait src={p.portrait} name={p.name} /></span>
          {p.portrait
            ? <span className={a.muted}><code className={a.code}>{p.portrait}</code></span>
            : hasFile
              ? <button id="cp-portrait" type="button" className={a.secondary} onClick={() => updatePatient(p.id, { portrait: `patients/${p.id}.png` })}>Use patients/{p.id}.png</button>
              : <span className={a.muted}>No portrait yet. Learners see initials. Add <code className={a.code}>patients/{p.id}.png</code> to the app’s public folder.</span>}
        </div>
      </Field>

      {other.length > 0 && <ProblemList ps={other} compact />}

      <div className={a.panelActions}>
        <a href={'#admin-rotation-' + r.id} className={a.secondary}>Open {r.name}</a>
        <button type="button" className={a.linkBtn} onClick={() => setRemoving(true)}>Remove from rotation</button>
      </div>
      {removing && <RemoveDialog p={p} r={r} onClose={() => setRemoving(false)} />}
    </div>
  )
}

function Assign({ c }: { c: RosterCase }) {
  const { content, placeCase } = useAdmin()
  const suggested = Object.keys(CATEGORY_FOR).find((id) => CATEGORY_FOR[id] === c.category && content.rotations.some((r) => r.id === id))
  const [rotId, setRotId] = useState(suggested ?? content.rotations[0]?.id ?? '')
  const r = content.rotations.find((x) => x.id === rotId)
  const options: { key: string; label: string; place: Place }[] = r ? [
    { key: 'pool', label: 'Pool (joins shifts after the certificate)', place: { kind: 'pool' } },
    ...Array.from({ length: SLOTS }, (_, i) => i).filter((i) => !r.patients[i]).map((i) => ({ key: 'slot' + i, label: `${slotLabel(i)} (empty)`, place: { kind: 'slot', index: i } as Place })),
  ] : []
  const [where, setWhere] = useState('pool')
  const [error, setError] = useState<string | null>(null)
  const chosen = options.find((o) => o.key === where) ?? options[0]
  const mismatch = r && CATEGORY_FOR[r.id] && CATEGORY_FOR[r.id] !== c.category

  if (c.qa !== 'active') return <p className={a.alert}>This case hasn’t passed QA, so it can’t be assigned yet.</p>
  return (
    <form className={a.panelFields} onSubmit={(e) => { e.preventDefault(); if (!r || !chosen) return; const err = placeCase(r.id, chosen.place, c.caseId); setError(err) }}>
      <h3 className={a.h3}>Add to a rotation</h3>
      <p className={a.hint}>One case, one rotation, one role. To replace a patient in a filled slot, use Change on the rotation’s Patients tab.</p>
      <Field label="Rotation" id="as-rot">
        <select id="as-rot" className={a.input} value={rotId} onChange={(e) => { setRotId(e.target.value); setWhere('pool') }}>
          {content.rotations.map((x) => <option key={x.id} value={x.id}>{x.name}{x.id === suggested ? ' (matches category)' : ''}</option>)}
        </select>
        {mismatch && <p className={a.warnText}>This case is filed under {c.category}. Check it belongs in {r!.name}.</p>}
      </Field>
      <Field label="Place" id="as-place">
        <select id="as-place" className={a.input} value={chosen?.key} onChange={(e) => setWhere(e.target.value)}>
          {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </Field>
      {error && <p role="alert" className={a.alert}>{error}</p>}
      <div className={a.row}><button type="submit" className={a.primaryBtn}>Add {c.name}</button></div>
      <p className={a.hint}>It becomes a draft change. Learners see it once it’s reviewed and published.</p>
    </form>
  )
}
