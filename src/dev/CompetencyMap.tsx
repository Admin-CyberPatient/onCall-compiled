// Competency map (prototype only, #competency-map; 13 Nov, Samyak: "what im trying to understand is what part of the
// case correlated to what part of the competency. so can you make me a visual interactive way to assign sections inside
// the case to the competency"). A thinking tool: every step and section CyberPatient's 159 cases use, including the ones
// inside each hospital day, and a place to say which competency each one feeds. It does not change the debrief yet.
// The mapping is kept in this browser and can be downloaded as JSON.
import { useEffect, useMemo, useState, type DragEvent } from 'react'
import { CASE_COUNT, STEP_COUNTS, type SectionCount } from './caseSections'
import m from './competencyMap.module.css'
import { AGREED, AGREED_ON } from './competencyMapAgreed'
import { saveFile } from '../admin/saveFile'

// 16 Nov (Samyak): Discharge and follow-up is no longer a competency. 'dc' stays in the type only so an old saved map
// still loads; a section saved there shows where the agreed map puts it.
type Comp = 'hx' | 'ex' | 'dm' | 'mg' | 'tx' | 'dc' | 'doc' | 'none'
const COMPS: { id: Comp; name: string; short: string }[] = [
  { id: 'hx', name: 'History taking', short: 'History' },
  { id: 'ex', name: 'Physical exam', short: 'Physical exam' },
  { id: 'dm', name: 'Decision making', short: 'Decisions' },
  { id: 'mg', name: 'Management', short: 'Management' },
  { id: 'tx', name: 'Treatment', short: 'Treatment' },
  { id: 'doc', name: 'Documentation', short: 'Documentation' },
  { id: 'none', name: 'Not scored / not sure', short: 'Not sure' },
]
const COMP = Object.fromEntries(COMPS.map((c) => [c.id, c])) as Record<Comp, (typeof COMPS)[number]>

/** Each step in the order a case runs, in plain words. */
const STEP_INFO: Record<string, { name: string; when: string }> = {
  initial: { name: 'Initial assessment', when: 'First contact: the history, the exam and a first list of possible diagnoses.' },
  ancillary: { name: 'Ancillary or urgent orders', when: 'Orders straight after the assessment, before the decisions: fluids, first medicines, orders.' },
  decisions: { name: 'Decisions', when: 'Tests, the working diagnosis, and whether to admit, observe or send home.' },
  preop: { name: 'Before surgery', when: 'Surgical cases only: orders, medicines and the operation.' },
  pod: { name: 'Hospital days', when: 'One block per day on the ward (POD1, POD2…, Post-Op Day n). Days can repeat any section.' },
  obs: { name: 'Observation days', when: 'Cases kept for observation instead of admission (Observation 1, 2…).' },
  visit: { name: 'Office or phone visits', when: 'A few cases follow up in an office visit or a phone call.' },
  sendhome: { name: 'Send home', when: 'What the patient leaves with: home orders, advice, medicines, follow-up.' },
  review: { name: 'Case review', when: 'Used in one case only.' },
  oncall: { name: 'Added by OnCall', when: 'Not in the case file. OnCall adds it to the visit.' },
}

/** Each section type: its name on the feedback report, and what the learner does in it. */
const SECTION_INFO: Record<string, { name: string; what: string }> = {
  historyTaking: { name: 'History taking', what: 'Questions asked, tagged Required, Relevant or Irrelevant. On a hospital day: the daily check-in questions.' },
  physicalExam: { name: 'Physical exam', what: 'Vital signs, base exams (palpation, percussion, auscultation…) and special exams.' },
  ancillaryCare: { name: 'Emergent care', what: 'Does this patient need emergent care? Yes or no.' },
  provisionalDiagnosis: { name: 'Differential diagnosis', what: 'The possible diagnoses, each Correct or Incorrect.' },
  finalDiagnosis: { name: 'Working diagnosis', what: 'The one diagnosis the learner commits to.' },
  labTests: { name: 'Lab tests', what: 'Bloods, imaging and other tests, each Correct or Incorrect.' },
  managementPlan: { name: 'Management plan', what: 'Invasive or non-invasive.' },
  invasiveManagement: { name: 'Invasive management', what: 'Which invasive procedure.' },
  hospitalOfficeManagement: { name: 'Hospital / office management', what: 'Admit to hospital, observe, or send home.' },
  hospitalSetting: { name: 'Hospital setting', what: 'Where the patient is today: ICU, CCU, ward, emergency, or discharge.' },
  generalOrder: { name: 'General orders', what: 'Activity, diet, monitoring, oxygen and output.' },
  input: { name: 'Input', what: 'Oral fluids, IV fluids and blood products.' },
  medications: { name: 'Medications', what: 'Drug, dose and frequency, with accepted alternatives.' },
  surgeryPlan: { name: 'Surgery plan', what: 'The primary (and secondary) procedure.' },
  surgery: { name: 'Surgery', what: 'The operation itself.' },
  complications: { name: 'Complications', what: 'Recognising and handling complications after surgery.' },
  consultations: { name: 'Consultations', what: 'Which specialists to involve.' },
  homeOrder: { name: 'Home orders', what: 'Activity and diet at home.' },
  recommendations: { name: 'Recommendations', what: 'Advice for the patient.' },
  followUp: { name: 'Follow-up', what: 'Who sees the patient next, and when.' },
  progressNote: { name: 'Progress note', what: 'The learner’s written note (SOAP), scored for what’s in it and how it reads.' },
}

/** The starting point: the map agreed with the professors (dev/competencyMapAgreed.ts). Anything not in it (a section a
 *  new case adds) falls back to where OnCall's debrief puts it today. */
function suggested(step: string, type: string): Comp {
  const agreed = AGREED[`${step}.${type}`]
  if (agreed) return agreed
  if (type === 'progressNote') return 'doc'
  if (type === 'historyTaking') return 'hx'
  if (type === 'physicalExam') return 'ex'
  if (['provisionalDiagnosis', 'finalDiagnosis', 'labTests', 'complications'].includes(type)) return 'dm'
  if (['medications', 'consultations'].includes(type)) return type === 'medications' ? 'tx' : step === 'sendhome' ? 'dm' : 'mg'
  if (['surgeryPlan', 'surgery'].includes(type)) return 'tx'
  if (type === 'homeOrder') return 'tx'
  if (['recommendations', 'followUp'].includes(type)) return 'mg'
  return 'mg'
}

interface Row { key: string; step: string; day?: string; type: string; cases: number }
const STEPS = [...STEP_COUNTS, { id: 'oncall', cases: CASE_COUNT, sections: [['progressNote', CASE_COUNT]] as SectionCount[] }]
const stepRows = (s: (typeof STEPS)[number]): Row[] => s.sections.map(([type, cases]) => ({ key: `${s.id}.${type}`, step: s.id, type, cases }))
const dayRows = (s: (typeof STEPS)[number]): Row[] => ('days' in s && s.days ? s.days : []).flatMap((d) => d.sections.map(([type, cases]) => ({ key: `${s.id}.${d.day}.${type}`, step: s.id, day: d.day, type, cases })))

type CompMap = Record<string, Comp>
const STORE = 'oncall.competencyMap.v1'
const load = (): { map: CompMap; split: string[] } => {
  try { const v = JSON.parse(localStorage.getItem(STORE) ?? ''); if (v && typeof v === 'object') return { map: v.map ?? {}, split: v.split ?? [] } } catch { /* no storage */ }
  return { map: {}, split: [] }
}

export function CompetencyMap() {
  const [state, setState] = useState(load)
  const [view, setView] = useState<'board' | 'grid'>('board')
  const [focus, setFocus] = useState<Comp | null>(null)
  const [pinned, setPinned] = useState<Comp | null>(null)
  const [over, setOver] = useState<Comp | null>(null)
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(state)) } catch { /* no storage */ } }, [state])

  const { map, split } = state
  const live = (c: Comp | undefined) => (c === 'dc' ? undefined : c)
  const valueOf = (r: Row): Comp => live(map[r.key]) ?? (r.day ? live(map[`${r.step}.${r.type}`]) : undefined) ?? suggested(r.step, r.type)
  const set = (key: string, c: Comp) => setState((s) => ({ ...s, map: { ...s.map, [key]: c } }))
  const toggleSplit = (id: string) => setState((s) => ({ ...s, split: s.split.includes(id) ? s.split.filter((x) => x !== id) : [...s.split, id] }))
  // The rows shown: one per section, or one per section per day where the step is split by day.
  const rows = useMemo(() => STEPS.flatMap((s) => (split.includes(s.id) ? dayRows(s) : stepRows(s))), [split])
  const active = focus ?? pinned
  const changed = rows.filter((r) => map[r.key] && map[r.key] !== suggested(r.step, r.type)).length

  const drag = (r: Row) => ({ draggable: true, onDragStart: (e: DragEvent) => { e.dataTransfer.setData('text/plain', r.key); e.dataTransfer.effectAllowed = 'move' } })
  const drop = (c: Comp) => ({
    onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(c) },
    onDragLeave: () => setOver(null),
    onDrop: (e: DragEvent) => { e.preventDefault(); setOver(null); const k = e.dataTransfer.getData('text/plain'); if (k) set(k, c) },
  })
  // 16 Nov: the plain browser download did nothing in the published prototype (the claude.ai viewer blocks it); saveFile
  // asks through the viewer's downloads capability there. Copy JSON is the fallback when a view can't save files.
  const [saved, setSaved] = useState('')
  const [askReset, setAskReset] = useState(false)
  const json = () => JSON.stringify(rows.map((r) => ({ step: STEP_INFO[r.step]?.name ?? r.step, day: r.day, section: SECTION_INFO[r.type]?.name ?? r.type, sectionType: r.type, cases: r.cases, competency: COMP[valueOf(r)].name })), null, 2)
  const download = async () => {
    const res = await saveFile('oncall-competency-map.json', json())
    setSaved(res === 'saved' ? 'Saved oncall-competency-map.json.' : res === 'declined' ? 'Not saved.' : res)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(json()); setSaved('Copied the map as JSON.') } catch { setSaved('Couldn’t copy here. Try Download JSON.') }
  }

  const select = (r: Row, label: string) => (
    <select className={[m.select, m['c_' + valueOf(r)]].join(' ')} value={valueOf(r)} onChange={(e) => set(r.key, e.target.value as Comp)} aria-label={label}>
      {COMPS.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}
    </select>
  )
  const rowEl = (r: Row) => {
    const c = valueOf(r)
    const info = SECTION_INFO[r.type] ?? { name: r.type, what: '' }
    const sug = suggested(r.step, r.type)
    return (
      <li key={r.key} className={[m.row, m['c_' + c], active && active !== c ? m.dim : '', active === c ? m.lit : ''].join(' ')} {...drag(r)}>
        <span className={m.grip} aria-hidden="true">⋮⋮</span>
        <div className={m.rowBody}>
          <p className={m.rowName}>{info.name} <span className={m.count}>{r.cases} {r.cases === 1 ? 'case' : 'cases'}</span></p>
          <p className={m.what}>{info.what}{c !== sug && <span className={m.was}> · Agreed: {COMP[sug].short}</span>}</p>
        </div>
        {select(r, `${STEP_INFO[r.step]?.name}${r.day ? ', ' + r.day : ''}: ${info.name}`)}
      </li>
    )
  }

  return (
    <div className={m.page}>
      <header className={m.head}>
        <p className={m.eyebrow}>Prototype tool · not part of the learner site</p>
        <h1 className={m.h1}>Which part of a case feeds which competency</h1>
        <p className={m.lede}>Every step and section CyberPatient’s {CASE_COUNT} cases use, in the order a case runs, with how many cases use it. Drag a section onto a competency, or pick one from its menu. It starts from the map agreed with the professors, saved into the prototype itself on {AGREED_ON}, so a refresh or Reset always comes back to it. Changes you make here are kept in this browser only. Nothing here changes the debrief yet.</p>
        <div className={m.tools}>
          <div className={m.seg} role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'board'} onClick={() => setView('board')}>Board</button>
            <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>Grid</button>
          </div>
          <span className={m.note}>{rows.length} sections · {changed === 0 ? 'matches the agreed map' : `${changed} changed from the agreed map`}</span>
          <button type="button" className={m.btn} onClick={download}>Download JSON</button>
          <button type="button" className={m.btn} onClick={copy}>Copy JSON</button>
          {/* Reset asks inline: the published viewer blocks confirm() dialogs. */}
          {askReset
            ? <><button type="button" className={m.btn} onClick={() => { setState({ map: {}, split: [] }); setAskReset(false); setSaved('Back to the agreed map.') }}>Yes, reset</button><button type="button" className={m.btn} onClick={() => setAskReset(false)}>Keep my changes</button></>
            : <button type="button" className={m.btn} onClick={() => setAskReset(true)} disabled={changed === 0 && split.length === 0}>Reset to agreed map</button>}
          <span className={m.note} role="status" aria-live="polite">{askReset ? 'Go back to the agreed map? Changes you made here will be lost.' : saved}</span>
        </div>
      </header>

      {view === 'board' ? (
        <div className={m.board}>
          <ol className={m.steps}>
            {STEPS.map((s, i) => {
              const info = STEP_INFO[s.id]
              const byDay = split.includes(s.id)
              const days = 'days' in s ? s.days : undefined
              return (
                <li key={s.id} className={m.step}>
                  <div className={m.stepHead}>
                    <span className={m.stepN}>{s.id === 'oncall' ? '+' : i + 1}</span>
                    <div>
                      <h2 className={m.stepName}>{info.name} <span className={m.count}>{s.cases === CASE_COUNT ? `all ${CASE_COUNT} cases` : `${s.cases} of ${CASE_COUNT} cases`}</span></h2>
                      <p className={m.what}>{info.when}</p>
                    </div>
                  </div>
                  {days && (
                    <div className={m.days}>
                      <span className={m.daysLabel}>Days:</span>
                      {days.map((d) => <span key={d.day} className={m.day}>{d.day.replace('Day ', s.id === 'pod' ? 'POD' : 'Obs ')} <span className={m.count}>{d.cases}</span></span>)}
                      <label className={m.switch}><input type="checkbox" checked={byDay} onChange={() => toggleSplit(s.id)} /> Map each day on its own</label>
                    </div>
                  )}
                  {byDay && days
                    ? days.map((d) => (
                      <div key={d.day} className={m.dayBlock}>
                        <h3 className={m.dayName}>{d.day.replace('Day ', s.id === 'pod' ? 'POD' : 'Observation ')} <span className={m.count}>{d.cases} cases</span></h3>
                        <ul className={m.rows}>{rows.filter((r) => r.step === s.id && r.day === d.day).map(rowEl)}</ul>
                      </div>
                    ))
                    : <ul className={m.rows}>{rows.filter((r) => r.step === s.id).map(rowEl)}</ul>}
                </li>
              )
            })}
          </ol>

          <aside className={m.buckets} aria-label="Competencies">
            <p className={m.hint}>Point at a competency to see its sections. Click to keep it lit. Drop a section here to move it.</p>
            {COMPS.map((c) => {
              const mine = rows.filter((r) => valueOf(r) === c.id)
              return (
                <section key={c.id} className={[m.bucket, m['c_' + c.id], over === c.id ? m.over : '', active === c.id ? m.bucketOn : ''].join(' ')} {...drop(c.id)}
                  onMouseEnter={() => setFocus(c.id)} onMouseLeave={() => setFocus(null)}>
                  <button type="button" className={m.bucketHead} aria-pressed={pinned === c.id} onClick={() => setPinned(pinned === c.id ? null : c.id)} onFocus={() => setFocus(c.id)} onBlur={() => setFocus(null)}>
                    <span className={m.dot} aria-hidden="true" />{c.name}<span className={m.bucketN}>{mine.length}</span>
                  </button>
                  {mine.length > 0 && (
                    <ul className={m.tags}>
                      {mine.map((r) => <li key={r.key} className={m.tag} {...drag(r)}>{(SECTION_INFO[r.type]?.name ?? r.type)}<span className={m.tagStep}>{STEP_INFO[r.step].name}{r.day ? ` · ${r.day}` : ''}</span></li>)}
                    </ul>
                  )}
                </section>
              )
            })}
          </aside>
        </div>
      ) : (
        <Grid valueOf={valueOf} set={set} />
      )}
    </div>
  )
}

/** Sections down the side, steps across the top: one cell per section a step uses, coloured by its competency. */
function Grid({ valueOf, set }: { valueOf: (r: Row) => Comp; set: (key: string, c: Comp) => void }) {
  const types = Object.keys(SECTION_INFO).filter((t) => STEPS.some((s) => s.sections.some(([x]) => x === t)))
  return (
    <div className={m.gridWrap}>
      <table className={m.grid}>
        <caption className={m.what}>Each cell is a section a step uses (the number: how many cases). Change it from its menu. Days are shown together here; split them on the Board.</caption>
        <thead>
          <tr><th scope="col">Section</th>{STEPS.map((s) => <th key={s.id} scope="col">{STEP_INFO[s.id].name}</th>)}</tr>
        </thead>
        <tbody>
          {types.map((t) => (
            <tr key={t}>
              <th scope="row">{SECTION_INFO[t].name}</th>
              {STEPS.map((s) => {
                const hit = s.sections.find(([x]) => x === t)
                if (!hit) return <td key={s.id} className={m.empty}>·</td>
                const r: Row = { key: `${s.id}.${t}`, step: s.id, type: t, cases: hit[1] }
                const c = valueOf(r)
                return (
                  <td key={s.id} className={m['c_' + c]}>
                    <div className={m.cell}>
                      <select className={[m.select, m['c_' + c]].join(' ')} value={c} onChange={(e) => set(r.key, e.target.value as Comp)} aria-label={`${STEP_INFO[s.id].name}: ${SECTION_INFO[t].name}`}>
                        {COMPS.map((x) => <option key={x.id} value={x.id}>{x.short}</option>)}
                      </select>
                      <span className={m.count}>{hit[1]}</span>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
