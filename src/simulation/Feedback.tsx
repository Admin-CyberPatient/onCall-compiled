// The simulation's own Feedback page (screenshots 45–49). Scores come from the made-up answer key in data.ts.
import { useState } from 'react'
import { Icon } from './icons'
import { Chart } from './Chart'
import { CASE, PATIENT, SECTIONS, STEPS, type ChartTab, type Section, type Step } from './data'
import { expected, score, useCopy, useSim, yours } from './state'
import { SECTION_LABEL } from './OnCallFrame'

const clock = (s: number) => [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s) % 60].map((n) => String(n).padStart(2, '0')).join(':')
const pct = (n: number | null) => (n === null ? 'N/A' : `${n.toFixed(1)}%`)

function Mark({ ok, word }: { ok: boolean; word?: string }) {
  // The OnCall look says it in a word (status is never colour alone).
  if (useSim().look === 'oncall') return <span className={`oc-status ${ok ? 'oc-ok' : 'oc-bad'}`}>{word ?? (ok ? 'Correct' : 'Incorrect')}</span>
  return <span className={`cp-mark ${ok ? '' : 'cp-mark-x'}`}><Icon name={ok ? 'check' : 'x'} size={12} stroke={3} /></span>
}

function Detail({ step }: { step: Step }) {
  const { answers } = useSim()
  const [filter, setFilter] = useState('All')
  const mine = yours(step, answers[step.id])
  const key = expected(step)
  const history = step.kind === 'history'
  const c = useCopy()
  const oc = useSim().look === 'oncall'
  const filters = history ? ['All', 'Required', 'Relevant', 'Irrelevant'] : ['All', 'Correct', 'Incorrect']
  const ok = (l: string) => !key.length || key.includes(l)
  const shown = mine.filter((l) => filter === 'All' || (['Required', 'Correct'].includes(filter) ? key.includes(l) : filter === 'Relevant' ? false : !ok(l)))
  const missed = key.filter((k) => !mine.includes(k))
  return (
    <div className="cp-fb-detail">
      <h3>{c(step.title || 'Medications')}</h3>
      <div className="cp-fb-filters" role="group" aria-label="Show">{filters.map((f) => <button key={f} type="button" className={`cp-fpill cp-fpill-${f.toLowerCase()}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <div className="cp-fb-cols">
        <div>
          <h4>{oc ? (history ? `You asked ${mine.length} question${mine.length === 1 ? '' : 's'}` : 'Your choices') : history ? `You asked a total of ${mine.length} question(s):` : 'Your Selections:'}</h4>
          <div className="cp-fb-box">
            {shown.length ? <ul>{shown.map((l) => <li key={l}><Mark ok={ok(l)} word={history ? (key.includes(l) ? 'Required' : 'Asked') : undefined} />{l}</li>)}</ul> : <p>{history ? (oc ? "You haven't asked any questions." : 'You havent asked any questions.') : "You haven't selected anything."}</p>}
          </div>
        </div>
        <div>
          <h4>{oc ? (history ? 'Required questions you missed' : 'Expected answers') : history ? 'Required Questions Not Asked:' : 'Correct Answers:'}</h4>
          <div className="cp-fb-box">
            {(history ? missed : key).length ? <ul>{(history ? missed : key).map((l) => <li key={l}>{history && oc ? <span className="oc-status oc-miss">Missed</span> : <Mark ok />}{l}</li>)}</ul> : <p>{history ? 'You asked every required question.' : 'This step is not scored in the prototype.'}</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Feedback({ times, visited, onBack }: { times: Record<string, number>; visited: string[]; onBack: () => void }) {
  const { answers } = useSim()
  const [section, setSection] = useState<Section>('Initial Assessment')
  const steps = STEPS.filter((s) => s.section === section && s.kind !== 'either')
  const [stepId, setStepId] = useState(steps[0].id)
  const [tab, setTab] = useState<ChartTab>('History Taking')
  const step = steps.find((s) => s.id === stepId) ?? steps[0]
  const scored = STEPS.filter((s) => visited.includes(s.id)).map((s) => score(s, answers[s.id])).filter((n): n is number => n !== null)
  const total = scored.length ? scored.reduce((a, b) => a + b, 0) / scored.length : 0
  const spent = Object.values(times).reduce((a, b) => a + b, 0)
  const c = useCopy()
  const oc = useSim().look === 'oncall'
  return (
    <div className="cp-fb">
      <div className="cp-fb-top">
        <button type="button" className="cp-btn cp-btn-lime cp-fb-back" onClick={onBack}><Icon name="back" size={18} /> {oc ? 'Start again' : 'Back'}</button>
        <span>
          <button type="button" className="cp-btn cp-btn-soft"><Icon name="clipboard" size={16} /> Patient Chart</button>
          <button type="button" className="cp-btn cp-btn-lime"><Icon name="file" size={16} /> {oc ? 'Export PDF' : 'Export Case PDF'}</button>
        </span>
      </div>
      <header className="cp-fb-head">
        <img src={CASE.portrait} alt="" />
        <div><h1>{PATIENT.name}</h1><span className="cp-level">{oc ? 'Level 3' : 'LEVEL3'}</span></div>
        <dl>
          <div><dt>{c('Completion Date')}</dt><dd>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</dd></div>
          <div className="cp-fb-rule"><dt>{oc ? 'Score' : 'Knowledge Score'}</dt><dd>{oc ? `${Math.round(total)}%` : `${total.toFixed(2)}%`}</dd></div>
          <div><dt>{c('Time Spent')}</dt><dd>{clock(spent)}</dd></div>
        </dl>
      </header>
      <div className="cp-fb-grid">
        <section className="cp-panel cp-fb-panel">
          <h2 className="cp-panel-h cp-fb-h">{oc ? 'Your answers, step by step' : 'Feedback'}</h2>
          <div className="cp-fb-body">
            <nav className="cp-fb-sections" aria-label="Sections">
              {SECTIONS.map((s) => <button key={s} type="button" aria-current={s === section} onClick={() => { setSection(s); setStepId(STEPS.find((x) => x.section === s && x.kind !== 'either')!.id) }}>{oc ? SECTION_LABEL[s] : s}</button>)}
            </nav>
            <nav className="cp-fb-steps" aria-label="Steps">
              {steps.map((s) => (
                <button key={s.id} type="button" aria-current={s.id === step.id} onClick={() => setStepId(s.id)}>
                  <strong>{c(s.title || 'Medications')}</strong>
                  <span><Icon name="chart" size={16} /> {oc ? `${Math.round(visited.includes(s.id) ? score(s, answers[s.id]) ?? 0 : 0)}%` : pct(visited.includes(s.id) ? score(s, answers[s.id]) : 0)}</span>
                  {/* OnCall never shows time per step (only Time spent for the whole visit). */}
                  {!oc && <span><Icon name="clock" size={16} /> {clock(times[s.id] ?? 0)}</span>}
                </button>
              ))}
            </nav>
            <Detail key={step.id} step={step} />
          </div>
        </section>
        <Chart tab={tab} onTab={setTab} readOnly />
      </div>
      {/* Instructor comments are a CyberPatient classroom tool; the OnCall look leaves them out. */}
      {!oc && <section className="cp-ff">
        <h2>Formative Feedback</h2>
        <div className="cp-ff-b">
          <div><h3>History</h3><p>No feedback yet.</p></div>
          <div><h3>Add Comment</h3><p className="cp-ff-as">Comment as <strong>Samyak Teacher</strong></p><textarea rows={3} aria-label="Add comment" /></div>
        </div>
      </section>}
    </div>
  )
}
