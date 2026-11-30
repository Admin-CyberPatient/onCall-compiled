// Debriefs (build step 7): the professor's debrief per patient and the Breakdown from the case's answer key.
// The debrief may name the diagnosis: learners only see it after the visit (rule 18).
import { useMemo, useState, type CSSProperties } from 'react'
import { Icon, Portrait, Segmented, Tabs } from '../components/basics'
import { Radar } from '../components/Radar'
import { BREAKDOWNS, breakdownFor, type BItem, type KeyEdit } from '../data/breakdowns'
import { ScorePlan } from '../components/ScorePlan'
import { planFor } from '../data/scorePlan'
import { COMPETENCIES, TARGET, honorific } from '../data/catalog'
import { genericDebrief, type DebriefContent, type Mistake } from '../data/content'
import { lookVars } from '../data/rotationLook'
import type { Patient, Rotation } from '../types'
import type { Problem } from './rules'
import { placeOf, slotLabel, useAdmin, type Place } from './store'
import { Checks, FacultyOnly, ProblemList, SkillTags } from './parts'
import u from '../components/ui.module.css'
import sc from '../screens/screens.module.css'
import a from './admin.module.css'

/** Scores used to show a Breakdown and radar in the Admin (no real visit here). */
const SAMPLE_SCORES = [84, 72, 88, 68, 81, 90]
const placeText = (place: Place) => (place.kind === 'slot' ? slotLabel(place.index) : 'Pool')

type Show = 'all' | 'written' | 'generic' | 'key' | 'problems'
interface Row { p: Patient; r: Rotation; place: Place; written: boolean; key: boolean; ps: Problem[] }

export function DebriefsPage() {
  const { content, problems, diagnosisOf } = useAdmin()
  const [show, setShow] = useState<Show>('all')
  const [rot, setRot] = useState('all')
  const [q, setQ] = useState('')

  const rows: Row[] = useMemo(() => {
    const out: Row[] = []
    for (const r of content.rotations) {
      const ids = [...r.patients, ...r.pool].filter(Boolean)
      for (const id of ids) {
        const p = content.patients[id]
        const at = placeOf(content, id)
        if (!p || !at) continue
        out.push({ p, r, place: at.place, written: !!content.debriefs[id], key: BREAKDOWNS[id]?.source === 'case', ps: problems.filter((x) => x.patient === id && x.field === 'debrief') })
      }
    }
    return out
  }, [content, problems])

  const is = (x: Row, s: Show) => s === 'all' || (s === 'written' && x.written) || (s === 'generic' && !x.written) || (s === 'key' && x.key) || (s === 'problems' && x.ps.length > 0)
  const count = (s: Show) => rows.filter((x) => is(x, s)).length
  const needle = q.trim().toLowerCase()
  const shown = rows.filter((x) => is(x, show) && (rot === 'all' || x.r.id === rot) && (!needle || (x.p.name + ' ' + (diagnosisOf(x.p.id) ?? '')).toLowerCase().includes(needle)))

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Debriefs</h1>
          <p className={a.sub}>What the professor says after each visit, and the item-by-item Breakdown. {count('written')} of {rows.length} patients have a written debrief; the rest use the generic one.</p>
        </div>
      </div>

      <Segmented<Show> label="Show" value={show} onChange={setShow} small options={[
        { id: 'all', label: `All ${rows.length}` },
        { id: 'written', label: `Written ${count('written')}` },
        { id: 'generic', label: `Generic ${count('generic')}` },
        { id: 'key', label: `Answer key connected ${count('key')}` },
        { id: 'problems', label: `With problems ${count('problems')}` },
      ]} />

      <div className={a.pickerFilters}>
        <label className={a.searchBox}>
          <Icon name="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" size={16} />
          <span className="sr-only">Search by name or diagnosis</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or diagnosis" />
        </label>
        <label className={a.selectLabel}>
          <span>Rotation</span>
          <select value={rot} onChange={(e) => setRot(e.target.value)}>
            <option value="all">All rotations</option>
            {content.rotations.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
        <span className={a.muted} aria-live="polite">{shown.length} {shown.length === 1 ? 'patient' : 'patients'}</span>
      </div>

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>No patients match.</p>
          <button type="button" className={a.linkBtn} onClick={() => { setQ(''); setRot('all'); setShow('all') }}>Clear filters</button>
        </div>
      ) : (
        <table className={[a.table, a.casesTable].join(' ')}>
          <caption className="sr-only">Debriefs by patient</caption>
          <thead>
            <tr>
              <th scope="col">Patient</th>
              <th scope="col">Rotation</th>
              <th scope="col">Diagnosis <span className={a.thNote}>(faculty only)</span></th>
              <th scope="col">Debrief</th>
              <th scope="col">Breakdown</th>
              <th scope="col">Checks</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((x) => (
              <tr key={x.p.id}>
                <td data-label="Patient">
                  <a className={a.rowBtn} href={'#admin-debrief-' + x.p.id}>
                    <span className={a.avatarSm}><Portrait src={x.p.portrait} name={x.p.name} /></span>
                    <span className={a.whoText}><span className={a.rotName}>{x.p.name}</span><span className={a.muted}>{x.p.age} · {x.p.sex}</span></span>
                  </a>
                </td>
                <td data-label="Rotation" className={a.muted}>{x.r.name} · {placeText(x.place)}</td>
                <td data-label="Diagnosis"><FacultyOnly label="">{diagnosisOf(x.p.id) ?? '—'}</FacultyOnly></td>
                <td data-label="Debrief">{x.written ? <span className={a.tagOn}>Written</span> : <span className={a.tagOff}>Generic</span>}</td>
                <td data-label="Breakdown">{x.key ? <span className={a.tagOn}>Answer key</span> : <span className={a.tagOff}>Sample</span>}</td>
                <td data-label="Checks">{x.written ? <Checks ps={x.ps} /> : <span className={a.muted}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

/* ---------- One patient's debrief ---------- */

type Tab = 'debrief' | 'breakdown' | 'preview'

export function DebriefEditor({ id }: { id: string }) {
  const { content, problems, diagnosisOf, setDebrief } = useAdmin()
  const [tab, setTab] = useState<Tab>('debrief')
  const p = content.patients[id]
  const at = p ? placeOf(content, id) : null
  if (!p || !at) {
    return (
      <div className={a.page}>
        <a href="#admin-debriefs" className={a.back}><Icon name="back" size={16} />Debriefs</a>
        <div className={a.empty}><p className={a.emptyTitle}>There’s no patient “{id}” in any rotation.</p><a className={a.linkBtn} href="#admin-debriefs">Back to all debriefs</a></div>
      </div>
    )
  }
  const written = content.debriefs[id]
  const d = written ?? genericDebrief(p)
  const ps = problems.filter((x) => x.patient === id && x.field === 'debrief')
  const edited = content.changes.some((c) => c.area === `${p.name} · debrief` && c.status === 'draft')
  const look = content.looks[p.rotation] ?? { image: null }

  return (
    <div className={a.page}>
      <a href="#admin-debriefs" className={a.back}><Icon name="back" size={16} />Debriefs</a>
      <div className={a.head}>
        <div className={a.titleRow}>
          <span className={a.avatar}><Portrait src={p.portrait} name={p.name} /></span>
          <div>
            <h1 className={a.h1}>{p.name}</h1>
            <div className={a.row}>
              <span className={a.muted}>{at.rotation.name} · {placeText(at.place)}</span>
              {written ? <span className={a.tagOn}>Written</span> : <span className={a.tagOff}>Generic</span>}
              {edited && <span className={a.edited}>Unpublished changes</span>}
              {written && <Checks ps={ps} />}
            </div>
          </div>
        </div>
      </div>
      <Tabs<Tab> label="Debrief" value={tab} onChange={setTab} tabs={[
        { id: 'debrief', label: <>Debrief{ps.some((x) => x.level === 'block') && <span className={a.tabDot} aria-label="has problems" />}</> },
        { id: 'breakdown', label: 'Answer key and coaching' },
        { id: 'preview', label: 'Preview' },
      ]} />
      <div role="tabpanel">
        {tab === 'debrief' && (
          <div className={a.split}>
            {written
              ? <DebriefForm p={p} d={written} onChange={(next) => setDebrief(id, next)} onGeneric={() => setDebrief(id, null)} />
              : (
                <div className={a.formCard}>
                  <p className={a.banner}>{p.name} uses the generic debrief. Every patient without a written one sees this, with their own name and presentation.</p>
                  <button type="button" className={a.primaryBtn} onClick={() => setDebrief(id, { ...genericDebrief(p), happened: '' })}>Write {p.name}’s debrief</button>
                  <DebriefView p={p} d={d} />
                </div>
              )}
            <aside className={a.sideCard} aria-labelledby="db-side">
              <h2 id="db-side" className={a.h2}>Faculty only</h2>
              <p className={a.facultyText}><Icon name="lock" size={12} /> Diagnosis: {diagnosisOf(id) ?? 'not in the roster'}</p>
              <p className={a.hint}>The debrief may name the diagnosis. Learners only see it after the visit.</p>
              <h2 className={a.h3}>Checks</h2>
              {!written ? <p className={a.muted}>Nothing to check on the generic debrief.</p> : ps.length ? <ProblemList ps={ps} compact /> : <p className={a.ok}><Icon name="check" size={14} />The debrief is all clear.</p>}
              <a className={a.usedLink} href={'#admin-rotation-' + at.rotation.id}>Open {at.rotation.name}</a>
            </aside>
          </div>
        )}
        {tab === 'breakdown' && <CoachingTab p={p} d={d} written={!!written} rotation={at.rotation} ps={ps} onChange={(next) => setDebrief(id, next)} onWrite={() => { setDebrief(id, { ...genericDebrief(p), happened: '' }); setTab('debrief') }} vars={lookVars(look)} />}
        {tab === 'preview' && <PreviewDebrief p={p} d={d} vars={lookVars(look)} />}
      </div>
    </div>
  )
}

function DebriefForm({ p, d, onChange, onGeneric }: { p: Patient; d: DebriefContent; onChange: (d: DebriefContent) => void; onGeneric: () => void }) {
  const set = (patch: Partial<DebriefContent>) => onChange({ ...d, ...patch })
  const setMistake = (i: number, patch: Partial<Mistake>) => set({ didnt: d.didnt.map((m, k) => (k === i ? { ...m, ...patch } : m)) })
  return (
    <div className={a.formCard}>
      <p className={a.banner}>In the prototype every learner sees this debrief. In the product, What worked, What didn’t and Do better are written from each learner’s own visit against the answer key (D22); these are the examples to follow.</p>

      <div className={a.field}>
        <div className={a.fieldHead}><label htmlFor="db-happened" className={a.label}>What happened to {honorific(p)}</label></div>
        <span className={a.hint}>The professor’s account of the case. The same for every learner. May name the diagnosis.</span>
        <textarea id="db-happened" className={[a.textarea, d.happened.trim() ? '' : a.inputWarn].join(' ')} rows={3} value={d.happened} onChange={(e) => set({ happened: e.target.value })} />
      </div>

      <TextList legend="What worked" hint="Start each with “You”." items={d.worked} onChange={(worked) => set({ worked })} addLabel="Add what worked" />

      <fieldset className={a.fieldset}>
        <legend className={a.label}>What didn’t work</legend>
        <span className={a.hint}>Each mistake has three parts. The professor never says more than this.</span>
        <ol className={a.materialList}>
          {d.didnt.map((m, i) => (
            <li key={i} className={a.materialItem}>
              <div className={a.materialTop}>
                <span className={a.labelSm}>Mistake {i + 1}</span>
                <button type="button" className={a.move} aria-label={`Remove mistake ${i + 1}`} onClick={() => set({ didnt: d.didnt.filter((_, k) => k !== i) })}><Icon name="close" size={16} /></button>
              </div>
              {([['chose', 'You chose'], ['why', 'Why it was wrong'], ['should', 'What to do']] as [keyof Mistake, string][]).map(([k, label]) => (
                <div key={k} className={a.field}>
                  <label htmlFor={`m-${i}-${k}`} className={a.labelSm}>{label}</label>
                  <textarea id={`m-${i}-${k}`} className={[a.textarea, m[k].trim() ? '' : a.inputWarn].join(' ')} rows={2} value={m[k]} onChange={(e) => setMistake(i, { [k]: e.target.value })} />
                </div>
              ))}
            </li>
          ))}
        </ol>
        <p className={a.hint}>“Why it was wrong” and “What to do” are read aloud by “Hear the professor explain” and used to answer the learner’s follow-up questions, so write them as full sentences.</p>
        <button type="button" className={a.secondary} onClick={() => set({ didnt: [...d.didnt, { chose: '', why: '', should: '' }] })}><Icon name="M12 5v14M5 12h14" size={16} />Add a mistake</button>
      </fieldset>

      <TextList legend="What to do better" items={d.better} onChange={(better) => set({ better })} addLabel="Add a point" />

      <fieldset className={a.fieldset}>
        <legend className={a.label}>Reading</legend>
        <span className={a.hint}>Shown beside the debrief. May name the condition. Tag the skills each one helps: “How to score higher” offers it to learners who scored low in them.</span>
        <ol className={a.materialList}>
          {d.reading.map((r, i) => (
            <li key={i} className={a.readingRow}>
              <input className={[a.input, r.title.trim() ? '' : a.inputWarn].join(' ')} aria-label={`Reading ${i + 1} title`} placeholder="Title" value={r.title} onChange={(e) => set({ reading: d.reading.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)) })} />
              <input className={a.input} aria-label={`Reading ${i + 1} note`} placeholder="One line on what it covers" value={r.note} onChange={(e) => set({ reading: d.reading.map((x, k) => (k === i ? { ...x, note: e.target.value } : x)) })} />
              <button type="button" className={a.move} aria-label={`Remove reading ${i + 1}`} onClick={() => set({ reading: d.reading.filter((_, k) => k !== i) })}><Icon name="close" size={16} /></button>
              <SkillTags className={a.readingTags} label={r.title || `reading ${i + 1}`} value={r.skills} onChange={(skills) => set({ reading: d.reading.map((x, k) => (k === i ? { ...x, skills } : x)) })} />
            </li>
          ))}
        </ol>
        <button type="button" className={a.secondary} onClick={() => set({ reading: [...d.reading, { title: '', note: '' }] })}><Icon name="M12 5v14M5 12h14" size={16} />Add reading</button>
      </fieldset>

      <button type="button" className={a.linkBtn} onClick={onGeneric}>Go back to the generic debrief</button>
    </div>
  )
}

function TextList({ legend, hint, items, onChange, addLabel }: { legend: string; hint?: string; items: string[]; onChange: (v: string[]) => void; addLabel: string }) {
  return (
    <fieldset className={a.fieldset}>
      <legend className={a.label}>{legend}</legend>
      {hint && <span className={a.hint}>{hint}</span>}
      <ol className={a.objectives}>
        {items.map((x, i) => (
          <li key={i} className={a.objective}>
            <span className={a.objNum} aria-hidden="true">{i + 1}</span>
            <textarea className={a.textarea} rows={1} value={x} aria-label={`${legend} ${i + 1}`} onChange={(e) => onChange(items.map((y, k) => (k === i ? e.target.value : y)))} />
            <span className={a.objActions}>
              <button type="button" className={a.move} aria-label={`Move ${legend} ${i + 1} up`} disabled={i === 0} onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; onChange(n) }}><Icon name="M6 15l6-6 6 6" size={16} /></button>
              <button type="button" className={a.move} aria-label={`Move ${legend} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; onChange(n) }}><Icon name="down" size={16} /></button>
              <button type="button" className={a.move} aria-label={`Remove ${legend} ${i + 1}`} onClick={() => onChange(items.filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className={a.secondary} onClick={() => onChange([...items, ''])}><Icon name="M12 5v14M5 12h14" size={16} />{addLabel}</button>
    </fieldset>
  )
}

/** The generic debrief, read-only. */
function DebriefView({ p, d }: { p: Patient; d: DebriefContent }) {
  return (
    <div className={a.stackLg}>
      <div><p className={a.labelSm}>What happened to {honorific(p)}</p><p>{d.happened}</p></div>
      <div><p className={a.labelSm}>What worked</p><ul className={u.bullets}>{d.worked.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <div><p className={a.labelSm}>What didn’t work</p>{d.didnt.map((m) => <dl key={m.chose} className={sc.mistake}><dt>You chose</dt><dd>{m.chose}</dd><dt>Why it was wrong</dt><dd>{m.why}</dd><dt>What to do</dt><dd>{m.should}</dd></dl>)}</div>
      <div><p className={a.labelSm}>What to do better</p><ul className={u.bullets}>{d.better.map((x) => <li key={x}>{x}</li>)}</ul></div>
    </div>
  )
}

/** Items that cost points in a visit: the plan reads their note to learners, so they need one (rule 25). */
const COSTS = new Set(['missed', 'wrong', 'extra'])

function CoachingTab({ p, d, written, rotation, ps, onChange, onWrite, vars }: { p: Patient; d: DebriefContent; written: boolean; rotation: Rotation; ps: Problem[]; onChange: (d: DebriefContent) => void; onWrite: () => void; vars: CSSProperties }) {
  const bd = breakdownFor(p.id, d, SAMPLE_SCORES, TARGET)
  const isKey = bd.source === 'case'
  const [open, setOpen] = useState<number | null>(() => SAMPLE_SCORES.findIndex((x) => x < TARGET))
  const coaching = COMPETENCIES.map((_, i) => d.coaching?.[i] ?? '')
  const setCoach = (i: number, v: string) => onChange({ ...d, coaching: coaching.map((x, k) => (k === i ? v : x)) })
  const setKey = (id: string, patch: KeyEdit) => {
    const next = { ...(d.key ?? {}) }
    const e = { ...next[id], ...patch }
    if (!e.note?.trim()) delete e.note
    if (e.points == null) delete e.points
    if (Object.keys(e).length) next[id] = e
    else delete next[id]
    onChange({ ...d, key: next })
  }
  const original = (ci: number, x: BItem) => BREAKDOWNS[p.id]?.comps[ci].groups.flatMap((g) => g.items).find((y) => y.text === x.text)
  const plan = planFor(d, bd, SAMPLE_SCORES, rotation)
  const keyPs = ps.filter((x) => x.rule === 25)

  if (!written) {
    return (
      <div className={a.formCard}>
        <p className={a.banner}>Coaching notes, the answer key’s notes and the reveal level are saved with a written debrief. {p.name} uses the generic one.</p>
        <button type="button" className={a.primaryBtn} onClick={onWrite}>Write {p.name}’s debrief</button>
      </div>
    )
  }
  return (
    <div className={a.split}>
      <div className={a.formCard}>
        <div className={a.field}>
          <span className={a.label}>How much the plan reveals</span>
          <span className={a.hint}>“How to score higher” after each visit. Hints only says where points went, never the answer: for patients learners will see again, so the next visit still tests them.</span>
          <Segmented<'full' | 'hints'> label="How much the plan reveals" value={d.reveal ?? 'full'} onChange={(v) => onChange({ ...d, reveal: v === 'full' ? undefined : v })}
            options={[{ id: 'full', label: 'Full explanation' }, { id: 'hints', label: 'Hints only' }]} />
        </div>
        <p className={a.banner}>
          {isKey
            ? `From ${p.name}’s case answer key. Its items come from the CyberPatient case; here you write why each matters and what it’s worth. The learner’s marks are a sample.`
            : `${p.name}’s answer key isn’t connected yet, so only coaching notes apply. The items below are a sample built from the debrief.`}
        </p>
        <ol className={a.coachList}>
          {COMPETENCIES.map((cmp, ci) => {
            const items = bd.comps[ci].groups.flatMap((g) => g.items)
            const missing = items.filter((x) => COSTS.has(x.mark) && !x.note?.trim()).length
            const isOpen = open === ci
            return (
              <li key={cmp.name} className={a.coachItem}>
                <button type="button" className={a.coachHead} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : ci)}>
                  <span className={a.strong}>{cmp.name}</span>
                  <span className={a.muted}>{coaching[ci].trim() ? 'Coaching written' : 'No coaching'}{isKey ? ` · ${items.length} items` : ''}{isKey && missing ? ` · ${missing} need a note` : ''}</span>
                  <Icon name="down" size={16} />
                </button>
                {isOpen && (
                  <div className={a.coachBody}>
                    <div className={a.field}>
                      <label htmlFor={`co-${ci}`} className={a.labelSm}>Coaching note</label>
                      <span className={a.hint}>Optional. Shown as “Your professor’s tip” when a learner is under target here. Say what learners often miss and what to do first.</span>
                      <textarea id={`co-${ci}`} className={a.textarea} rows={2} value={coaching[ci]} placeholder="Learners often miss … Ask about … before …" onChange={(e) => setCoach(ci, e.target.value)} />
                    </div>
                    {isKey && (
                      <table className={[a.table, a.keyTable].join(' ')}>
                        <caption className="sr-only">{cmp.name} answer key</caption>
                        <thead><tr><th scope="col">Item</th><th scope="col">Why it matters</th><th scope="col">Points</th></tr></thead>
                        <tbody>
                          {items.map((x) => {
                            const was = original(ci, x)
                            const need = COSTS.has(x.mark) && !x.note?.trim()
                            return (
                              <tr key={x.id}>
                                <td data-label="Item"><span className={a.keyText}>{x.text}</span><span className={a.muted}>{[x.tag, x.id].filter(Boolean).join(' · ')}</span></td>
                                <td data-label="Why it matters">
                                  <textarea className={[a.textarea, need ? a.inputWarn : ''].join(' ')} rows={1} aria-label={`Why “${x.text}” matters`} value={d.key?.[x.id!]?.note ?? was?.note ?? ''}
                                    placeholder={COSTS.has(x.mark) ? 'Needed: learners hear this' : 'Optional'} onChange={(e) => setKey(x.id!, { note: e.target.value })} />
                                </td>
                                <td data-label="Points">
                                  <input className={[a.input, a.pointsInput].join(' ')} type="number" min={0} max={10} step={1} aria-label={`Points for “${x.text}”`} value={x.points ?? ''} placeholder="1"
                                    onChange={(e) => setKey(x.id!, { points: e.target.value === '' ? undefined : Number(e.target.value) })} />
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        {isKey && <p className={a.hint}>Points: what an item is worth (1 if blank). The plan shows the two items worth most that cost the learner points. Item ids come from the case key in the product; here they’re made from the item’s words.</p>}
      </div>
      <aside className={a.sideCard} aria-labelledby="co-side">
        <h2 id="co-side" className={a.h2}>How to score higher</h2>
        <p className={a.hint}>What a learner sees with the sample scores ({SAMPLE_SCORES.filter((x) => x < TARGET).length} skills under {TARGET}%).</p>
        <div className={a.previewFrame} style={vars} {...{ inert: '' }}>
          <ScorePlan skills={plan.skills} more={plan.more} hints={plan.hints} patient={honorific(p)} voice="Female" onRead={() => {}} />
        </div>
        {keyPs.length > 0 && <ProblemList ps={keyPs} compact />}
      </aside>
    </div>
  )
}

function PreviewDebrief({ p, d, vars }: { p: Patient; d: DebriefContent; vars: CSSProperties }) {
  const [width, setWidth] = useState<'desktop' | 'phone'>('desktop')
  return (
    <div className={a.stackLg}>
      <div className={a.previewBar}>
        <p className={a.muted}>The Debrief tab after a visit, with sample scores. Buttons do nothing here.</p>
        <Segmented<'desktop' | 'phone'> small label="Width" value={width} onChange={setWidth} options={[{ id: 'desktop', label: 'Desktop' }, { id: 'phone', label: 'Phone' }]} />
      </div>
      <div className={[a.previewFrame, width === 'phone' ? [a.previewPhone, sc.asPhone].join(' ') : ''].join(' ')} style={vars} {...{ inert: '' }}>
        <div className={sc.dbGrid}>
          <div className={u.stack}>
            <section className={u.card}><h3 className={u.h3}>What happened to {honorific(p)}</h3><p>{d.happened || <span className={a.missing}>Not written yet</span>}</p></section>
            <section className={u.card}><h3 className={u.h3}>What worked</h3><ul className={u.bullets}>{d.worked.map((x, i) => <li key={i}>{x}</li>)}</ul></section>
            <section className={u.card}><h3 className={u.h3}>What didn’t work</h3>{d.didnt.map((m, i) => <dl key={i} className={sc.mistake}><dt>You chose</dt><dd>{m.chose}</dd><dt>Why it was wrong</dt><dd>{m.why}</dd><dt>What to do</dt><dd>{m.should}</dd></dl>)}</section>
            <section className={u.card}><h3 className={u.h3}>What to do better</h3><ul className={u.bullets}>{d.better.map((x, i) => <li key={i}>{x}</li>)}</ul></section>
          </div>
          <div className={u.stack}>
            <section className={[u.card, sc.mapCard].join(' ')}><h3 className={u.h3}>This visit</h3><Radar scores={SAMPLE_SCORES.map((s) => ({ score: s, n: 1 }))} ink="var(--learn)" maxWidth={230} caption="Sample competency scores" /></section>
            <section className={[u.card, u.cardTight].join(' ')}>
              <h3 className={u.h3}>Reading</h3>
              {d.reading.map((x, i) => <span key={i} className={sc.matItem}><span className={sc.matKind}>Reading</span><span className={sc.matTitle}>{x.title}</span><span className={sc.matNote}>{x.note}</span></span>)}
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
