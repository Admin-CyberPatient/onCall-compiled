// The patient chart in the OnCall look. Samyak, 24 Nov, after three tries (a section menu, then a list of sections):
// keep CyberPatient's horizontal tabs, and make the chart as easy to fill in as possible now that it's scored.
// A. It moves with you: the tab for the current step is selected and scrolled into view by itself.
// B. It says what's left: each tab counts its empty fields (a ✓ when none), each field has a circle that fills
//    with a tick once written (25 Nov: replaced the amber "Empty" badges), and "Next empty field" jumps to the next
//    one, across sections. It never says what to write: only what's blank.
// 25 Nov (Samyak: the grey chart was hard to read; invite students to fill it): a white page of notes. You write on
//    lines (3:1 edges, WCAG 1.4.11), what you submitted shows in grey blocks, the count sits in the header, and
//    Saved + Next empty field sit in a footer. A blank section opens with one line of invitation.
// C. Narrow (900px and under), the chart is a drawer from the right, opened from a "Patient chart" button.
// E. Zoomed in (901 to 1439px wide; 150% zoom on a 1920 screen is 1280px), Samyak 1 Dec: the task and the patient at
//    40:60 with the patient square, and the chart's sections as tabs down the right edge. A tab opens the chart on that
//    section, over the patient; the same tab, the x or Esc closes it (Mobbin: Canva's and Givingli's edge rails).
// D. Before the visit ends, a check lists the empty fields (App.tsx), with "Go to the chart" or "Finish anyway".
// Only the sections reached so far show, so the tabs never hint at what's ahead (01: the simulation never shows what's ahead).
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Icon } from './icons'
import { podOf, POD_DAYS, CHART_TABS, EXAM, STEPS, type ChartTab, type Section } from './data'
import { BODY } from './daniel'
import { useWriting } from './vitalCard'
import { OPEN_CHART, setChartBtn } from './chartBtn'
import { sentence, useSim, yours, type Sim } from './state'
import { autoNote, type AutoGroup } from './autoNote'
import { Modal, MonitorReadings } from './steps'

export const CHART_NAME: Record<ChartTab, string> = {
  'History Taking': 'History', 'Physical Exam': 'Physical exam', 'Provisional Diagnosis': 'Provisional diagnosis',
  Decisions: 'Orders and medicines', 'Lab Tests': 'Lab tests', 'Final Diagnosis': 'Working diagnosis',
  'Management Decisions': 'Management', 'Progress Notes': 'Progress notes', 'Send Home': 'Discharge plan', 'Discharge Notes': 'Discharge summary',
}

const blank = (v?: string) => !v || !v.trim()
/** A field's state: a hollow circle while it's empty, a tick once something is written. */
const Mark = ({ on }: { on: boolean }) => (
  <span className={`oc-mark ${on ? 'oc-mark-on' : ''}`}>{on && <Icon name="check" size={11} stroke={3} />}<span className="oc-sr">{on ? ' (written)' : ' (empty)'}</span></span>
)

function Note({ k, label, placeholder, line, badge, auto }: { k: string; label: string; placeholder?: string; line?: boolean; badge?: string; auto?: AutoGroup[] }) {
  const { chart, setChart } = useSim()
  const id = useId()
  const [readings, setReadings] = useState<AutoGroup['readings'] | null>(null)
  // A div with its own label (not one big label), so the Readings button inside the filled-in block stays a button.
  return (
    <div className={`oc-note ${badge ? 'oc-note-b' : ''}`}>
      {badge && <span className="oc-note-badge" aria-hidden="true">{badge}</span>}
      <label htmlFor={id} className="oc-note-l"><Mark on={!blank(chart[k])} />{label}</label>
      {auto && auto.length > 0 && (
        <span className="oc-auto" role="group" aria-label={`${label}, filled in from today`}>
          <span className="oc-auto-k">Filled in from today</span>
          {auto.map((g) => (
            <span key={g.title} className="oc-auto-g">
              <b>{g.title}</b>
              {g.readings
                ? <span className="oc-auto-r"><span className="oc-auto-l">{g.lines[0]}</span><button type="button" className="oc-link" onClick={() => setReadings(g.readings)}>See readings</button></span>
                : g.lines.map((l) => <span key={l} className="oc-auto-l">{l}</span>)}
            </span>
          ))}
        </span>
      )}
      {line
        ? <input id={id} data-field={k} value={chart[k] ?? ''} placeholder={placeholder} onChange={(e) => setChart(k, e.target.value)} />
        : <textarea id={id} data-field={k} rows={2} value={chart[k] ?? ''} placeholder={placeholder} onChange={(e) => setChart(k, e.target.value)} />}
      {readings && <Modal title="Monitoring" bar onClose={() => setReadings(null)} footer={<button type="button" className="cp-big" onClick={() => setReadings(null)}>Done</button>}><MonitorReadings {...readings} /></Modal>}
    </div>
  )
}

const Reasoning = ({ k }: { k: string }) => <Note k={`rationale:${k}`} label="Your reasoning" placeholder="Why you chose this. Your professor reads it." />

/** What the learner submitted on a step, as a short list; four lines, then "Show all". */
function Record({ id, title, numbered }: { id: string; title?: string; numbered?: boolean }) {
  const { answers } = useSim()
  const [all, setAll] = useState(false)
  const step = STEPS.find((s) => s.id === id)
  if (!step) return null // a step this patient doesn't have
  const lines = yours(step, answers[id]).map((l) => l.replace(/ \| /g, ' · '))
  const head = sentence(title ?? step.title)
  const shown = all ? lines : lines.slice(0, 4)
  return (
    <div className="oc-rec">
      <p className="oc-rec-h"><span>{head}</span>{lines.length > 0 && <small>{lines.length}</small>}</p>
      {lines.length ? (
        <>
          {numbered ? <ol className="oc-rec-l oc-rec-n">{shown.map((l) => <li key={l}>{l}</li>)}</ol> : <ul className="oc-rec-l">{shown.map((l) => <li key={l}>{l}</li>)}</ul>}
          {lines.length > 4 && <button type="button" className="oc-link" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${lines.length}`}</button>}
        </>
      ) : <p className="oc-rec-none">Fills in when you submit {head.toLowerCase()}.</p>}
    </div>
  )
}

/* Exam findings (25 Nov, Samyak): only the vital signs are filled in for you. Everything else the learner sees on the
   patient, works out and writes down here themselves; the chart never says what an exam found. */
const VITAL_LABELS = new Set([...EXAM.vitals, ...(BODY.find((r) => r.id === 'vitals')?.actions ?? [])].map((v) => v.label))
function Vitals() {
  const { answers } = useSim()
  const step = STEPS.find((s) => s.id === 'exam')!
  const { writing, fresh } = useWriting()
  const taken = yours(step, answers.exam).filter((d) => VITAL_LABELS.has(d))
  // A reading still on its way from the patient (vitalCard.tsx) shows as a row being written, then lands.
  const done = taken.filter((d) => !writing.has(d))
  const coming = taken.filter((d) => writing.has(d))
  const all = [...EXAM.vitals, ...(BODY.find((r) => r.id === 'vitals')?.actions ?? [])]
  const found = (answers['exam:findings'] as Record<string, string> | undefined) ?? {}
  return (
    <div className="oc-rec oc-vitals">
      <p className="oc-rec-h"><span>Vital signs</span>{done.length > 0 && <small key={done.length} className="oc-count-bump">{done.length}</small>}</p>
      {done.length || coming.length ? (
        <dl className="oc-find">
          {done.map((d) => <div key={d} className={fresh.has(d) ? 'oc-find-new' : undefined}><dt>{sentence(d)}</dt><dd>{found[d] ?? all.find((x) => x.label === d)?.finding ?? ''}</dd></div>)}
          {coming.map((d) => <div key={d} className="oc-find-ghost" aria-hidden="true"><dt>{sentence(d)}</dt><dd><span className="oc-pen-line" /></dd></div>)}
        </dl>
      ) : <p className="oc-rec-none">Fills in as you take them.</p>}
    </div>
  )
}

function Body({ tab, days }: { tab: ChartTab; days: string[] }) {
  const { answers, chart, setChart, setLabFocus } = useSim()
  const day = chart.podDay && days.includes(chart.podDay) ? chart.podDay : days[days.length - 1]
  const n = Number(day?.replace('Day ', '')) || 1
  const pod = `pod${n}`, prev = `pod${n - 1}`
  const auto = autoNote(n, answers)
  switch (tab) {
    case 'History Taking': return (
      <>
        <Note k="cc" label="Chief complaint" line placeholder="In a few words" />
        <Note k="summary" label="Summary" placeholder="Present illness, past medical, family and social history, review of systems." />
        <fieldset className="oc-hyp">
          <legend><Mark on={['h1', 'h2', 'h3'].every((k) => !blank(chart[k]))} />Hypotheses</legend>
          {['h1', 'h2', 'h3'].map((k, i) => (
            <label key={k}><span aria-hidden="true">{i + 1}</span><span className="oc-sr">Hypothesis {i + 1}</span><input data-field={k} value={chart[k] ?? ''} placeholder={i === 0 ? 'Most likely' : ''} onChange={(e) => setChart(k, e.target.value)} /></label>
          ))}
        </fieldset>
      </>
    )
    case 'Physical Exam': return <><Vitals /><Note k="findings" label="Findings" placeholder="What you found on examination" /><Record id="emergent" /><Reasoning k="pe" /></>
    case 'Provisional Diagnosis': return <><Record id="ddx" title="Differential diagnosis" numbered /><Reasoning k="ddx" /></>
    case 'Decisions': return <><Record id="orders" title="General orders" /><Record id="inputs" title="Fluids and blood" /><Record id="meds" title="Medicines" /><Reasoning k="dec" /></>
    case 'Lab Tests': {
      const l = (answers.labs as string[] | undefined) ?? []
      return (
        <>
          <div className="oc-rec">
            <p className="oc-rec-h"><span>Ordered tests</span>{l.length > 0 && <small>{l.length}</small>}</p>
            {l.length ? (
              <ul className="oc-labs">
                {l.map((t) => {
                  const v = chart[`lab:${t}`]
                  return (
                    <li key={t}>
                      <button type="button" className="oc-link" onClick={() => setLabFocus(t)}>{t}</button>
                      <span className="oc-sup" role="group" aria-label={`${t}: does it support your diagnosis?`}>
                        <Mark on={!!v} />
                        <button type="button" data-field={`lab:${t}`} aria-pressed={v === 'supports'} onClick={() => setChart(`lab:${t}`, v === 'supports' ? '' : 'supports')}>Supports</button>
                        <button type="button" aria-pressed={v === 'rejects'} onClick={() => setChart(`lab:${t}`, v === 'rejects' ? '' : 'rejects')}>Rejects</button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : <p className="oc-rec-none">Fills in when you order lab tests. Mark each one as supporting or rejecting your diagnosis.</p>}
          </div>
          <Reasoning k="labs" />
        </>
      )
    }
    case 'Final Diagnosis': return (
      <>
        <div className="oc-rec">
          <p className="oc-rec-h"><span>Working diagnosis</span></p>
          {answers.working ? <p className="oc-dx">{String(answers.working)}</p> : <p className="oc-rec-none">Fills in when you submit your working diagnosis.</p>}
        </div>
        <Reasoning k="final" />
      </>
    )
    case 'Management Decisions': return <><Record id="plan" /><Record id="hospital" title="Admission" /><Record id="pod1-room" title="Room" /><Reasoning k="mgmt" /></>
    case 'Progress Notes': return (
      <>
        {days.length > 1 && <DayPicker days={days} day={day} onPick={(d) => setChart('podDay', d)} />}
        {n > 1 && SOAP.every((x) => blank(chart[`${pod}:${x}`])) && SOAP.some((x) => !blank(chart[`${prev}:${x}`])) && (
          <button type="button" className="oc-btn-2 oc-btn-sm oc-copy" onClick={() => SOAP.forEach((x) => { if (!blank(chart[`${prev}:${x}`])) setChart(`${pod}:${x}`, chart[`${prev}:${x}`]) })}>
            <Icon name="file" size={16} />Start from Day {n - 1}'s notes
          </button>
        )}
        <Note k={`${pod}:s`} badge="S" label="Subjective" placeholder="What the patient tells you" />
        <Note k={`${pod}:o`} badge="O" label="Objective" auto={auto.o} placeholder={auto.o.length ? 'Your exam findings, and what these numbers mean' : 'Exam findings, vitals, results'} />
        <Note k={`${pod}:a`} badge="A" label="Assessment" placeholder="How he's doing, and why" />
        <Note k={`${pod}:p`} badge="P" label="Plan" auto={auto.p} placeholder={auto.p.length ? 'Why: what you changed or kept, and what comes next' : 'What happens next'} />
        {n > 1 && <Record id={`${pod}-history`} title="Inquiry" />}
      </>
    )
    case 'Send Home': return (
      <>
        <Record id="home-orders" /><Record id="home-recs" /><Record id="home-consults" /><Record id="home-meds" title="Medicines" /><Record id="followup" />
        <Reasoning k="home" />
      </>
    )
    case 'Discharge Notes': return (
      <>
      <p className="oc-note-l"><Mark on={!blank(chart.discharge)} />Discharge summary</p>
      <div className="oc-doc">
        <div className="oc-doc-bar" aria-hidden="true"><b>B</b><i>I</i><u>U</u><span className="oc-doc-sep" /><Icon name="list" size={16} /></div>
        <textarea data-field="discharge" aria-label="Discharge summary" placeholder="From admission to discharge: what happened, what you did, how he left." value={chart.discharge ?? ''} onChange={(e) => setChart('discharge', e.target.value)} />
      </div>
      </>
    )
  }
}

/** Saved / Saving: the chart saves as you type. */
function useSaved() {
  const { chart } = useSim()
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const prev = useRef(chart)
  useEffect(() => {
    if (prev.current === chart) return
    prev.current = chart
    setState('saving')
    const t = setTimeout(() => setState('saved'), 700)
    return () => clearTimeout(t)
  }, [chart])
  return state
}

/** The days of progress notes reached so far: a day stays out of sight until you get there. */
const daysFor = (section?: Section, readOnly?: boolean) => {
  const all = Math.max(1, POD_DAYS)
  const upTo = readOnly || !section || section === 'Send Home' ? all : Math.max(1, Math.min(all, podOf(section)))
  return Array.from({ length: upTo }, (_, i) => `Day ${i + 1}`)
}

/* 26 Nov (Samyak): stays can run to 10 days, so the two-part switch became a row of numbered days (only the days
   reached so far; never how many are left). The day you're on is filled; a day whose four notes are written gets a tick; past 7 or so the row scrolls sideways, kept in view. */
function DayPicker({ days, day, onPick }: { days: string[]; day: string; onPick: (d: string) => void }) {
  const { chart } = useSim()
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => { row.current?.querySelector<HTMLElement>('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [day])
  const n = Number(day.replace('Day ', ''))
  const go = (d: number) => onPick(`Day ${Math.min(days.length, Math.max(1, d))}`)
  return (
    <div className="oc-pday">
      <div className="oc-pday-top">
        <p className="oc-pday-h">Day {n}</p>
        <span className="oc-pday-step">
          <button type="button" aria-label="Day before" disabled={n <= 1} onClick={() => go(n - 1)}><Icon name="chevL" size={14} stroke={2.2} /></button>
          <button type="button" aria-label="Day after" disabled={n >= days.length} onClick={() => go(n + 1)}><Icon name="chevR" size={14} stroke={2.2} /></button>
        </span>
      </div>
      <div className="oc-pday-row" ref={row} role="group" aria-label="Day">
        {days.map((d, i) => {
          const done = SOAP.every((x) => !blank(chart[`pod${i + 1}:${x}`]))
          return (
            <button key={d} type="button" aria-current={day === d} aria-label={`${d}${done ? ', notes written' : ''}`} data-done={done || undefined} onClick={() => onPick(d)}>
              {i + 1}
              {done && <span className="oc-pday-tick" aria-hidden="true"><Icon name="check" size={9} stroke={3.2} /></span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
const SOAP = ['s', 'o', 'a', 'p']
const SOAP_NAME: Record<string, string> = { s: 'Subjective', o: 'Objective', a: 'Assessment', p: 'Plan' }

export type Field = { key: string; label: string; tab: ChartTab }
/** Every field the learner writes in, per section. Only blanks are ever pointed out, never what to write. */
export function fieldsFor(tab: ChartTab, days: string[], answers: Sim['answers']): Field[] {
  const f = (key: string, label: string): Field => ({ key, label, tab })
  const why = (k: string) => f(`rationale:${k}`, 'Your reasoning')
  switch (tab) {
    case 'History Taking': return [f('cc', 'Chief complaint'), f('summary', 'Summary'), f('h1', 'Hypothesis 1'), f('h2', 'Hypothesis 2'), f('h3', 'Hypothesis 3')]
    case 'Physical Exam': return [f('findings', 'Findings'), why('pe')]
    case 'Provisional Diagnosis': return [why('ddx')]
    case 'Decisions': return [why('dec')]
    case 'Lab Tests': return [...((answers.labs as string[] | undefined) ?? []).map((t) => f(`lab:${t}`, `${t}: supports or rejects`)), why('labs')]
    case 'Final Diagnosis': return [why('final')]
    case 'Management Decisions': return [why('mgmt')]
    case 'Progress Notes': return days.flatMap((d) => SOAP.map((x) => f(`pod${d.replace('Day ', '')}:${x}`, `${d} · ${SOAP_NAME[x]}`)))
    case 'Send Home': return [why('home')]
    case 'Discharge Notes': return [f('discharge', 'The summary')]
  }
}
const reachedTabs = (now?: ChartTab, readOnly?: boolean) => CHART_TABS.slice(0, readOnly || !now ? CHART_TABS.length : CHART_TABS.indexOf(now) + 1)
/** The empty fields in the sections reached so far, in chart order. App.tsx uses it for the check before the visit ends. */
export function emptyFields(chart: Sim['chart'], answers: Sim['answers'], now?: ChartTab, section?: Section): Field[] {
  const days = daysFor(section)
  return reachedTabs(now).flatMap((t) => fieldsFor(t, days, answers)).filter((x) => blank(chart[x.key]))
}
/** Ask the chart to open at the next empty field (the check before the visit ends sends this). */
export const GOTO_EMPTY = 'oc-chart-goto-empty'

export function ChartOC({ tab, onTab, now, section, readOnly, stepId }: { tab: ChartTab; onTab: (t: ChartTab) => void; now?: ChartTab; section?: Section; readOnly?: boolean; stepId?: string }) {
  const { chart, answers, labFocus, setChart } = useSim()
  const saved = useSaved()
  const reached = reachedTabs(now, readOnly)
  const days = daysFor(section, readOnly)
  const empties = readOnly ? [] : reached.flatMap((t) => fieldsFor(t, days, answers)).filter((x) => blank(chart[x.key]))
  const emptyIn = (t: ChartTab) => empties.filter((x) => x.tab === t).length
  const here = readOnly ? [] : fieldsFor(tab, days, answers)
  const hereEmpty = emptyIn(tab)

  // C. The drawer (under 1200px wide). Closed by default; Esc, the × or the backdrop close it.
  const [drawer, setDrawer] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const close = useCallback(() => {
    setDrawer(false)
    // Back to what opened it: the rail's tab when the rail shows (E), else the stage's Patient chart button.
    const rail = document.querySelector<HTMLElement>('.oc-crail [aria-expanded="true"]')
    ;(rail && rail.offsetParent ? rail : document.querySelector<HTMLElement>('.oc-sb-chart'))?.focus()
  }, [])
  useEffect(() => {
    if (!drawer) return
    panel.current?.querySelector<HTMLElement>('#oc-chart-h')?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [drawer, close])
  // Opening a lab result from the chart shows it in the results column, so the drawer steps aside.
  useEffect(() => { if (labFocus) setDrawer(false) }, [labFocus])
  // A new step starts with the task in front of you.
  useEffect(() => { setDrawer(false) }, [now])

  // A. The tab strip follows the selected tab.
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`)
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - 40, behavior: 'smooth' })
  }, [tab, reached.length, drawer])
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => { body.current?.scrollTo({ top: 0 }) }, [tab])
  // E. The rail keeps the current page's section in view when it has more tabs than room.
  const rail = useRef<HTMLElement>(null)
  useEffect(() => { rail.current?.querySelector<HTMLElement>('.oc-crail-now')?.scrollIntoView({ block: 'nearest' }) }, [now, reached.length])
  // 26 Nov (Samyak): "whatever section you are on the left side… scroll down to that section… if I selected lab tests,
  // it should go down to plan." On a hospital day the progress note follows the page: Inquiry → S, Physical exam → O,
  // every order (room, tests, general orders, fluids, medicines, consultations) → P. It scrolls there when the page
  // opens and again each time you change something on it, so you see it land in the note.
  const stepNow = STEPS.find((s) => s.id === stepId)
  const soapKey = stepNow && podOf(stepNow.section) ? (stepNow.kind === 'history' ? 's' : stepNow.kind === 'exam' ? 'o' : 'p') : null
  const stepAnswer = stepId ? JSON.stringify(answers[stepId] ?? null) : ''
  // Only when the page or its answer changes, never on a day switch or Find empty fields (that scroll is theirs).
  const followed = useRef('')
  useEffect(() => {
    if (tab !== 'Progress Notes' || !soapKey || !stepNow) return
    const key = `${stepId}|${stepAnswer}`
    if (followed.current === key) return
    followed.current = key
    const id = requestAnimationFrame(() => {
      const box = body.current
      const el = box?.querySelector<HTMLElement>(`[data-field="pod${podOf(stepNow.section)}:${soapKey}"]`)?.closest<HTMLElement>('.oc-note')
      if (box && el) box.scrollTo({ top: el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 8, behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(id)
  }, [tab, stepId, soapKey, stepAnswer]) // eslint-disable-line react-hooks/exhaustive-deps
  const move = (d: number) => { const i = reached.indexOf(tab) + d; if (i >= 0 && i < reached.length) onTab(reached[i]) }

  // B. Next empty field: after the current one in chart order, wrapping round; switches section if it has to.
  const pending = useRef<string | null>(null)
  const focusField = (key: string) => {
    const el = panel.current?.querySelector<HTMLElement>(`[data-field="${CSS.escape(key)}"]`)
    if (!el) return false
    el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el.focus({ preventScroll: true })
    el.classList.remove('oc-flash'); void el.offsetWidth; el.classList.add('oc-flash')
    return true
  }
  const nextEmpty = useCallback((fromStart?: boolean, inTab?: ChartTab) => {
    if (!empties.length) return
    const active = document.activeElement?.getAttribute('data-field')
    const order = reached.flatMap((t) => fieldsFor(t, days, answers))
    const at = fromStart ? -1 : active ? order.findIndex((x) => x.key === active) : order.findIndex((x) => x.tab === tab) - 1
    // v82: the professor's pop-up asks for one section's fields, so it opens on that section's first empty one.
    // 26 Nov: progress notes show one day at a time. A field on another day switches the chart to that day first
    // (before, it looked for a box that wasn't drawn and did nothing). The professor's "Write your Day N note" goes to
    // the day being shown, which the pop-up has just set.
    const shown = chart.podDay && days.includes(chart.podDay) ? chart.podDay : days[days.length - 1]
    const dayOf = (k: string) => k.match(/^pod(\d+):/)?.[1]
    const onShown = (k: string) => !dayOf(k) || `Day ${dayOf(k)}` === shown
    const target = (inTab && (order.find((x) => x.tab === inTab && blank(chart[x.key]) && onShown(x.key)) || order.find((x) => x.tab === inTab && blank(chart[x.key]))))
      || [...order.slice(at + 1), ...order.slice(0, at + 1)].find((x) => blank(chart[x.key]))
    if (!target) return
    setDrawer(true)
    const d = dayOf(target.key)
    if (d && `Day ${d}` !== shown) setChart('podDay', `Day ${d}`)
    else if (target.tab === tab && focusField(target.key)) return
    pending.current = target.key
    if (target.tab !== tab) onTab(target.tab)
  }, [empties.length, reached, days, answers, chart, tab, onTab, setChart])
  useEffect(() => {
    if (!pending.current) return
    const key = pending.current
    requestAnimationFrame(() => { if (focusField(key)) pending.current = null })
  })
  useEffect(() => {
    const h = (e: Event) => nextEmpty(true, (e as CustomEvent<ChartTab | undefined>).detail)
    window.addEventListener(GOTO_EMPTY, h)
    return () => window.removeEventListener(GOTO_EMPTY, h)
  }, [nextEmpty])

  const total = empties.length
  // v82: the Patient chart button lives on the patient's stage (ProfStage); it reads this and opens the drawer by event.
  useEffect(() => { if (!readOnly) setChartBtn({ n: total, open: drawer }) }, [readOnly, total, drawer])
  useEffect(() => () => setChartBtn(null), [])
  useEffect(() => {
    const h = () => setDrawer(true)
    window.addEventListener(OPEN_CHART, h)
    return () => window.removeEventListener(OPEN_CHART, h)
  }, [])
  return (
    <>
      {drawer && <div className="oc-chart-scrim" aria-hidden="true" onClick={close} />}
      {/* E. The chart's sections down the right edge (shown only from 901 to 1439px, chart.css). */}
      {!readOnly && (
        <nav className="oc-crail" aria-label="Patient chart" ref={rail}>
          <p className="oc-crail-h"><Icon name="file" size={15} />Chart</p>
          {reached.map((t) => {
            const n = emptyIn(t)
            const on = drawer && t === tab
            return (
              <button key={t} type="button" className={`oc-crail-t ${t === now ? 'oc-crail-now' : ''}`} aria-expanded={on} aria-controls="oc-chart"
                onClick={() => { if (on) close(); else { onTab(t); setDrawer(true) } }}>
                <span className="oc-crail-l">{CHART_NAME[t]}</span>
                {n > 0 ? <span className="oc-crail-n" aria-label={`${n} empty`}>{n}</span>
                  : <span className="oc-crail-ok" aria-label="all filled in"><Icon name="check" size={12} stroke={3} /></span>}
              </button>
            )
          })}
        </nav>
      )}
      <section id="oc-chart" ref={panel} className={`cp-panel cp-chart oc-chart ${drawer ? 'oc-drawer-open' : ''} ${readOnly ? 'oc-chart-ro' : ''}`} aria-labelledby="oc-chart-h">
        <header className="oc-chart-top">
          <h2 id="oc-chart-h" tabIndex={-1}><Icon name="file" size={18} />Patient chart</h2>
          {!readOnly && here.length > 0 && (
            <span className={`oc-count-h ${hereEmpty ? '' : 'oc-count-done'}`}>
              {hereEmpty ? <><strong>{here.length - hereEmpty}</strong> of {here.length} done</> : <><Icon name="check" size={14} stroke={2.6} />All done</>}
            </span>
          )}
          <button type="button" className="oc-chart-x" aria-label="Close the chart" onClick={close}><Icon name="x" size={18} /></button>
        </header>

        <div className="oc-ctabs">
          <button type="button" aria-label="Previous section" disabled={reached.indexOf(tab) <= 0} onClick={() => move(-1)}><Icon name="chevL" size={16} /></button>
          <div className="oc-ctabs-strip" role="tablist" aria-label="Chart sections" ref={strip}>
            {reached.map((t) => {
              const n = emptyIn(t)
              return (
                <button key={t} type="button" role="tab" data-tab={t} aria-selected={t === tab} className={t === now && !readOnly ? 'oc-tab-now' : undefined} onClick={() => onTab(t)}>
                  {CHART_NAME[t]}
                  {!readOnly && (n > 0
                    ? <span className="oc-tab-n" aria-label={`${n} empty`}>{n}</span>
                    : <span className="oc-tab-ok" aria-label="all filled in"><Icon name="check" size={12} stroke={3} /></span>)}
                </button>
              )
            })}
          </div>
          <button type="button" aria-label="Next section" disabled={reached.indexOf(tab) >= reached.length - 1} onClick={() => move(1)}><Icon name="chevR" size={16} /></button>
        </div>

        <div className="oc-chart-b cp-scroll" ref={body} role="tabpanel" aria-label={CHART_NAME[tab]}>
          <div className="oc-sec-b">
            {!readOnly && here.length > 0 && hereEmpty === here.length && (
              <p className="oc-invite"><Icon name="file" size={18} />Fill in every part of the chart. Your professor goes through it with you in your debrief.</p>
            )}
            <Body tab={tab} days={days} />
          </div>
        </div>

        {!readOnly && (
          <footer className="oc-chart-f">
            <span className={`oc-saved ${saved === 'saving' ? 'oc-saving' : ''}`} role="status">
              {saved === 'saving' ? 'Saving…' : <><Icon name="check" size={14} stroke={2.4} />{saved === 'saved' ? 'Saved' : 'Saves as you type'}</>}
            </span>
            {total > 0 && <button type="button" className="oc-next" onClick={() => nextEmpty()} aria-label={`Find empty fields, ${total} left`}>Find empty fields<span className="oc-next-n" aria-hidden="true">{total}</span></button>}
          </footer>
        )}
      </section>
    </>
  )
}
