// The Patient Chart column: ten tabs, typed fields, and accordions that list what the learner has submitted.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons'
import { POD_DAYS, CHART_TABS, STEPS, type ChartTab, type Section } from './data'
import { useCopy, useSim, yours } from './state'
import { ChartOC } from './ChartOC'

function Field({ k, label, rows = 2, placeholder }: { k: string; label: string; rows?: number; placeholder?: string }) {
  const { chart, setChart } = useSim()
  const c = useCopy()
  return (
    <label className="cp-cf">
      <span>{c(label).replace(/:$/, useSim().look === 'oncall' ? '' : ':')}</span>
      {rows === 1
        ? <input value={chart[k] ?? ''} onChange={(e) => setChart(k, e.target.value)} />
        : <textarea rows={rows} placeholder={placeholder} value={chart[k] ?? ''} onChange={(e) => setChart(k, e.target.value)} />}
    </label>
  )
}

function Acc({ title, children, count }: { title: string; children: ReactNode; count?: number }) {
  const [open, setOpen] = useState(false)
  const c = useCopy()
  const oc = useSim().look === 'oncall'
  return (
    <div className="cp-acc">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><span>{c(title)}{oc && <small className="oc-acc-n">{count ? `${count} submitted` : 'Not yet'}</small>}</span><Icon name="chevD" size={14} /></button>
      {open && <div className="cp-acc-b">{children}</div>}
    </div>
  )
}

/** The learner's submitted answers for a step, as an accordion. */
function Submitted({ title, id }: { title: string; id: string }) {
  const { answers } = useSim()
  const step = STEPS.find((s) => s.id === id)
  if (!step) return null // a step this patient doesn't have
  const lines = yours(step, answers[id])
  return <Acc title={title} count={lines.length}>{lines.length ? <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <p>Nothing submitted yet.</p>}</Acc>
}

const Rationale = ({ k }: { k: string }) => <Field k={`rationale:${k}`} label="Rationale" />

function Tab({ tab }: { tab: ChartTab }) {
  const { answers, chart, setChart, setLabFocus } = useSim()
  const c = useCopy()
  const day = chart.podDay ?? 'Day 1'
  const pod = `pod${Number(day.replace('Day ', '')) || 1}`
  switch (tab) {
    case 'History Taking': return (
      <>
        <Field k="cc" label="Chief Complaint" />
        <Field k="summary" label="Summary" placeholder="Summarize patient's chief complaint, history of present illness, past medical history, family history, social history, and review of systems." />
        <Field k="h1" label="Hypothesis One" rows={1} /><Field k="h2" label="Hypothesis Two" rows={1} /><Field k="h3" label="Hypothesis Three" rows={1} />
      </>
    )
    case 'Physical Exam': return <><Submitted title="Physical Exam" id="exam" /><Submitted title="Emergent Care" id="emergent" /><Rationale k="pe" /></>
    case 'Provisional Diagnosis': {
      const d = (answers.ddx as string[] | undefined) ?? []
      return (
        <>
          <h3 className="cp-ch">{c('Differential Diagnosis')}</h3>
          {d.length ? <ul className="cp-clist">{d.map((x) => <li key={x}>{x}</li>)}</ul> : <p className="cp-cnote">Your differential diagnosis will appear here after you submit your answers</p>}
          <Rationale k="ddx" />
        </>
      )
    }
    case 'Decisions': return <><Submitted title="General Orders" id="orders" /><Submitted title="Input" id="inputs" /><Submitted title="Medications" id="meds" /><Rationale k="dec" /></>
    case 'Lab Tests': {
      const l = (answers.labs as string[] | undefined) ?? []
      return (
        <>
          <p className="cp-ctext">Based on laboratory evidence please provide a differential diagnosis under rationale</p>
          <table className="cp-ctable">
            <thead><tr><th>Name</th><th>Supports</th><th>Rejects</th></tr></thead>
            <tbody>
              {l.map((t) => (
                <tr key={t}>
                  <td>{t} <button type="button" className="cp-btn cp-btn-lime cp-btn-xs" onClick={() => setLabFocus(t)}>Results</button></td>
                  <td><input type="checkbox" aria-label={`${t} supports`} /></td><td><input type="checkbox" aria-label={`${t} rejects`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <Rationale k="labs" />
        </>
      )
    }
    case 'Final Diagnosis': return (
      <>
        <h3 className="cp-ch">{c('Working Diagnosis')}</h3>
        {answers.working ? <ul className="cp-clist"><li>{String(answers.working)}</li></ul> : <p className="cp-cnote">Your working diagnosis will appear here after you submit your answers</p>}
        <Rationale k="final" />
      </>
    )
    case 'Management Decisions': return <><Submitted title="Management Plan" id="plan" /><Submitted title="Hospital Office Management" id="hospital" /><Rationale k="mgmt" /></>
    case 'Progress Notes': return (
      <>
        <label className="cp-cf cp-cf-strong"><span>{c('Select POD Day')}</span>
          <select value={day} onChange={(e) => setChart('podDay', e.target.value)}>{Array.from({ length: Math.max(1, POD_DAYS) }, (_, i) => <option key={i}>Day {i + 1}</option>)}</select>
        </label>
        <Field k={`${pod}:s`} label="Subjective:" /><Field k={`${pod}:o`} label="Objective:" /><Field k={`${pod}:a`} label="Assessment:" /><Field k={`${pod}:p`} label="Plan:" />
        {pod !== 'pod1' && <Submitted title="Inquiry" id={`${pod}-history`} />}
        <Submitted title="General Orders" id={`${pod}-orders`} />
        {pod === 'pod1' && <Submitted title="Input" id="pod1-inputs" />}
        <Submitted title="Medications" id={`${pod}-meds`} />
        {pod === 'pod1' ? <Submitted title="Consultations" id="pod1-consults" /> : <Submitted title="Lab Tests" id={`${pod}-labs`} />}
      </>
    )
    case 'Send Home': return (
      <>
        <Submitted title="Home Orders" id="home-orders" /><Submitted title="Recommendations" id="home-recs" /><Submitted title="Consultations" id="home-consults" />
        <Submitted title="Medications" id="home-meds" /><Submitted title="Follow Up" id="followup" /><Rationale k="home" />
      </>
    )
    case 'Discharge Notes': return (
      <>
        <h3 className="cp-ch">{c('Discharge Summary')}</h3>
        <div className="cp-rich">
          <div className="cp-rich-bar" aria-hidden="true">
            {['↶', '↷', 'B', 'I', 'U', '✎', '❝', '···', '≡', '≔', '🔗'].map((x, i) => <span key={i} className={x === 'B' ? 'b' : x === 'I' ? 'i' : x === 'U' ? 'u' : ''}>{x === '🔗' ? <Icon name="chevR" size={11} /> : x}</span>)}
          </div>
          <textarea aria-label="Discharge summary" placeholder="Briefly summarize the patient's status from admission to discharge." value={chart.discharge ?? ''} onChange={(e) => setChart('discharge', e.target.value)} />
        </div>
      </>
    )
  }
}

/** The chart for the current look: the OnCall redesign (ChartOC.tsx) or CyberPatient's tabs. */
export function Chart(p: { tab: ChartTab; onTab: (t: ChartTab) => void; now?: ChartTab; section?: Section; readOnly?: boolean; stepId?: string }) {
  return useSim().look === 'oncall' ? <ChartOC {...p} /> : <ChartCP {...p} />
}

function ChartCP({ tab, onTab, readOnly }: { tab: ChartTab; onTab: (t: ChartTab) => void; readOnly?: boolean }) {
  const strip = useRef<HTMLDivElement>(null)
  const c = useCopy()
  const oc = useSim().look === 'oncall'
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.offsetLeft, behavior: 'smooth' })
  }, [tab])
  const move = (d: number) => onTab(CHART_TABS[Math.max(0, Math.min(CHART_TABS.length - 1, CHART_TABS.indexOf(tab) + d))])
  return (
    <section className="cp-panel cp-chart" aria-label="Patient Chart">
      <h2 className="cp-panel-h cp-chart-h">{c('Patient Chart')}</h2>
      {oc ? (
        // Ten sections don't fit as tabs in one column: a menu of all ten, with previous / next beside it.
        <div className="oc-csec">
          <label className="oc-sr" htmlFor="oc-chart-sec">Chart section</label>
          <select id="oc-chart-sec" value={tab} onChange={(e) => onTab(e.target.value as ChartTab)}>
            {CHART_TABS.map((t) => <option key={t} value={t}>{c(t)}</option>)}
          </select>
          <button type="button" aria-label="Previous section" disabled={tab === CHART_TABS[0]} onClick={() => move(-1)}><Icon name="chevL" size={18} /></button>
          <button type="button" aria-label="Next section" disabled={tab === CHART_TABS[CHART_TABS.length - 1]} onClick={() => move(1)}><Icon name="chevR" size={18} /></button>
        </div>
      ) : (
      <div className="cp-ctabs">
        <button type="button" aria-label="Previous tab" onClick={() => move(-1)}><Icon name="chevL" size={16} /></button>
        <div className="cp-ctabs-strip" role="tablist" ref={strip}>
          {CHART_TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={t === tab} onClick={() => onTab(t)}>{t}</button>)}
        </div>
        <button type="button" aria-label="Next tab" onClick={() => move(1)}><Icon name="chevR" size={16} /></button>
      </div>
      )}
      <div className="cp-panel-b cp-scroll cp-chart-b"><Tab tab={tab} /></div>
      {!readOnly && (
        <div className="cp-panel-f">
          {oc
            ? <p className="oc-save"><button type="button" className="oc-btn oc-btn-2" onClick={() => setSaved(true)}>Save chart</button>{saved && <span role="status"><Icon name="check" size={14} stroke={2.4} /> Saved</span>}</p>
            : <button type="button" className="cp-big">Save Chart</button>}
        </div>
      )}
    </section>
  )
}
