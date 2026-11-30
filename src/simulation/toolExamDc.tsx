// Daniel's physical exam with the original tool grid (25 Nov). Samyak: the exam goes back to the way it was,
// with the tool icons placed on the left as in CyberPatient; only the look changes. So this is Eric's ToolExam
// layout (Listen and feel · Measure · Move the patient · Close up) driven by Daniel's views and spots:
// - Pick a tool, then click where to use it on him. A vital sign gives its result at once.
// - A tool with nowhere to use on this view turns him to the first view that has one (as the old tools did).
// - Move the patient: Rotate turns him round, Lie down / sit up, Zoom shows where you can zoom in.
// - Close-up tools wait until you've zoomed in on his head, as before.
// 25 Nov (later, Samyak): the left side keeps the original layout exactly: three columns side by side (Methods for
// examination · Vital signs with Patient control under it · Tools for examination), icon tiles, names on hover.
// Small changes on top of the original: the greyed close-up tools say why on hover, and the result sits under the
// picture so it never covers a place to examine.
// 25 Nov (later, Samyak): in the OnCall look each tool has its name under it, there's no tick for a used tool (a
// method can be used in many places, so "used" says little), and there's no result bar: only vital signs give a
// result, as a reading card on the picture that writes itself into the chart (vitalCard.tsx). Daniel's case has no additional exams
// (specialExams is empty), so there are no General / Additional tabs.
// Saves exactly what the body-region exam saved (answers.exam { general, additional }, 'exam:findings', 'exam:spots',
// with the same labels), so the chart, scoring and feedback page are unchanged.
import { useState } from 'react'
import { Icon } from './icons'
import { CASE, type BodyAction, type BodySpot, type BodyView, type Step } from './data'
import { useSim } from './state'
import { DcStage } from './stage'
import type { Box } from './framing'
import { Panel } from './steps'
import { useToolTip } from './toolTip'
import { VitalCard, type Reading } from './vitalCard'
import { toolName } from './toolNames'
import { ReportFlag, noteAction } from './report'

type Done = (value: unknown) => void
type ExamVal = { general: string[]; additional: string[] }
type Tool = { id: string; label: string; icon: string; acts: string[] }

const METHODS: Tool[] = [
  { id: 'superficial', label: 'Superficial palpation', icon: 'palpSoft', acts: ['head-palp', 'r-axilla', 'l-axilla'] },
  { id: 'deep', label: 'Deep palpation', icon: 'palpDeep', acts: ['abd-feel'] },
  { id: 'percussion', label: 'Percussion', icon: 'percussion', acts: ['chest-tap', 'abd-tap'] },
  { id: 'auscultation', label: 'Auscultation', icon: 'stethoscope', acts: ['chest-listen', 'abd-listen'] },
]
const VITALS: Tool[] = [
  { id: 'pulse', label: 'Pulse', icon: 'pulse', acts: ['pulse'] },
  { id: 'bp', label: 'Blood pressure', icon: 'bp', acts: ['bp'] },
  { id: 'resp', label: 'Respiration', icon: 'lungs', acts: ['resp'] },
  { id: 'temp', label: 'Temperature', icon: 'thermo', acts: ['temp'] },
  { id: 'spo2', label: 'Oxygen saturation', icon: 'monitor', acts: ['spo2'] },
  { id: 'weight', label: 'Weight', icon: 'scale', acts: ['weight'] },
]
const CLOSE: Tool[] = [
  { id: 'ophth', label: 'Ophthalmoscope', icon: 'ophthalmoscope', acts: ['eyes'] },
  { id: 'otoscope', label: 'Otoscope', icon: 'otoscope', acts: ['ears'] },
  { id: 'speculum', label: 'Nasal speculum', icon: 'speculum', acts: ['nose'] },
  { id: 'depressor', label: 'Tongue depressor', icon: 'depressor', acts: ['throat'] },
]

const HEAD: BodyView[] = ['head', 'head90', 'head180', 'head270']
const TORSO: BodyView[] = ['torso', 'torso90', 'torso180', 'torso270']
const ARMS: BodyView[] = ['hands', 'rightArmRaised', 'leftArmRaised']
const VIEW_NAME: Record<BodyView, string> = {
  situp: 'Sitting up', head: 'Head, front', head90: 'Head, left side', head180: 'Head, back', head270: 'Head, right side',
  torso: 'Chest, front', torso90: 'Chest, left side', torso180: 'Back', torso270: 'Chest, right side', layingDown: 'Lying down',
  hands: 'Hands', rightArmRaised: 'Right arm raised', leftArmRaised: 'Left arm raised', legs: 'Legs', pulse: 'Wrist', bloodPressure: 'Upper arm',
}
/** Where Zoom can take you from the whole-body picture: the region's marker and its first close view. */
const ZOOMS = ['head', 'chest', 'arms', 'legs']

export function ToolExamDc({ step, done, confirmEl, finishEl }: {
  step: Extract<Step, { kind: 'exam' }>; done: Done
  confirmEl: (onBack: () => void, onSubmit: () => void) => React.ReactNode
  finishEl: (onClick: () => void) => React.ReactNode
}) {
  const body = CASE.body!
  const actions = new Map<string, BodyAction>(body.flatMap((r) => r.actions.map((a) => [a.id, a] as const)))
  const actsOf = (t: Tool) => t.acts.map((id) => actions.get(id)).filter((a): a is BodyAction => !!a)
  const { answers, setAnswer, look } = useSim()
  // OnCall look (25 Nov, Samyak): only vital signs show a result; every other finding the learner works out and writes in the chart.
  const hideResult = look === 'oncall'
  const val = (answers[step.id] as ExamVal | undefined) ?? { general: [], additional: [] }
  const found = (answers['exam:findings'] as Record<string, string> | undefined) ?? {}
  const spots = (answers['exam:spots'] as string[] | undefined) ?? []
  const [view, setView] = useState<BodyView>('situp')
  const [toolId, setToolId] = useState<string | null>(null)
  const [zoom, setZoom] = useState(false)
  const [caption, setCaption] = useState<{ q: string; a: string } | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const [confirm, setConfirm] = useState(false)
  const tool = [...METHODS, ...VITALS, ...CLOSE].find((t) => t.id === toolId) ?? null
  const onHead = HEAD.includes(view)
  const tip = useToolTip()
  // The newest thing examined, for Report a problem on the picture.
  const [lastDone, setLastDone] = useState<{ what: string; sound: boolean } | null>(null)
  const did = (what: string, t: Tool | null) => { const sound = t?.id === 'auscultation' || t?.id === 'percussion'; noteAction(what, { exam: true, sound, asset: `${CASE.id}/${view}` }); setLastDone({ what, sound }) }

  const record = (a: BodyAction, finding: string, spot?: BodySpot) => {
    setAnswer(step.id, val.general.includes(a.label) ? val : { ...val, general: [...val.general, a.label] })
    if (spot) {
      const next = spots.includes(spot.id) ? spots : [...spots, spot.id]
      setAnswer('exam:spots', next)
      const lines = a.spots!.filter((s) => next.includes(s.id)).map((s) => `${s.label}: ${s.finding}`)
      setAnswer('exam:findings', { ...found, [a.label]: lines.join('\n') })
    } else setAnswer('exam:findings', { ...found, [a.label]: finding })
  }

  // What a tool can do on a view: places to click, or one thing done at once (a vital, deep palpation).
  const spotsOn = (t: Tool, v: BodyView) => actsOf(t).flatMap((a) => (a.spots ?? []).filter((s) => s.view === v).map((s) => ({ a, s })))
  const directOn = (t: Tool, v: BodyView) => actsOf(t).find((a) => !a.spots && a.view === v)

  const pick = (t: Tool) => {
    setToolId(t.id); setZoom(false); setCaption(null); setReading(null)
    let v = view
    if (!spotsOn(t, v).length && !directOn(t, v)) {
      // Nowhere to use it here: turn him to the first view that has a place still to do, else the first one.
      const views = actsOf(t).flatMap((a) => a.spots ? a.spots.map((s) => ({ v: s.view, left: !spots.includes(s.id) })) : a.view ? [{ v: a.view, left: !val.general.includes(a.label) }] : [])
      const to = views.find((x) => x.left) ?? views[0]
      if (to) { v = to.v; setView(v) }
    }
    const d = directOn(t, v)
    if (d && !spotsOn(t, v).length) {
      if (hideResult && VITALS.includes(t)) setReading({ n: Date.now(), label: d.label, icon: t.icon, finding: d.finding! })
      else if (!hideResult) setCaption({ q: t.label, a: d.finding! })
      record(d, d.finding!)
      did(`${t.label} · ${VIEW_NAME[v]}`, t)
    }
  }
  const examineSpot = (a: BodyAction, s: BodySpot) => { did(`${tool?.label ?? a.label} · ${s.label}`, tool); setCaption(hideResult ? null : { q: `${tool?.label ?? a.label} · ${s.label}`, a: s.finding }); record(a, s.finding, s) }

  const move = (id: string) => {
    setCaption(null); setZoom(false); setReading(null)
    if (id === 'rotate') {
      const ring = HEAD.includes(view) ? HEAD : TORSO.includes(view) ? TORSO : ARMS.includes(view) ? ARMS : null
      setView(ring ? ring[(ring.indexOf(view) + 1) % ring.length] : 'torso180')
    }
    if (id === 'lie') setView(view === 'layingDown' ? 'situp' : 'layingDown')
    if (id === 'zoom') { if (view === 'situp') setZoom(!zoom); else setView('situp') }
  }
  const zoomedIn = view !== 'situp' && view !== 'layingDown'

  // Markers: the active tool's places on this view; or, while Zoom is on, where you can zoom in.
  const shown = tool ? spotsOn(tool, view) : []
  const zoomTo = zoom && view === 'situp' ? body.filter((r) => ZOOMS.includes(r.id) && r.target) : []
  const pts: [number, number][] = shown.length ? shown.map(({ s }) => [s.x, s.y]) : zoomTo.map((r) => r.target!)
  const focus: Box | undefined = pts.length ? [Math.min(...pts.map((p) => p[0])), Math.min(view === 'situp' ? 71 : Infinity, ...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))] : undefined

  // A tool tile. OnCall: its name under it, the full name on hover where it's shortened. Greyed close-up tools stay
  // focusable (aria-disabled) so they can say why.
  const oc = look === 'oncall'
  const btn = (t: { id: string; label: string; icon: string }, on: boolean, onClick: () => void, opts: { disabled?: boolean; why?: string } = {}) => {
    const name = toolName(t.id, t.label)
    const hint = opts.disabled && opts.why ? `${t.label}: ${opts.why}` : !oc || name.replace(/­/g, '') !== t.label ? t.label : null
    return (
      <button key={t.id} type="button" className={`cp-tool ${on ? 'cp-tool-on' : ''} ${opts.disabled ? 'cp-tool-off' : ''}`}
        aria-disabled={opts.disabled || undefined} aria-pressed={on}
        aria-label={opts.disabled && opts.why ? `${t.label}. ${opts.why}` : t.label}
        onClick={() => { if (!opts.disabled) onClick() }} {...(hint ? tip.on(hint) : { onMouseEnter: tip.hide })}>
        {oc ? <><span className="cp-tool-face"><Icon name={t.icon} size={30} stroke={1.3} /></span><span className="cp-tool-name" aria-hidden="true">{name}</span></>
          : <Icon name={t.icon} size={30} stroke={1.3} />}
      </button>
    )
  }
  const MOVE = [
    { id: 'rotate', label: 'Rotate patient', icon: 'rotate' },
    { id: 'lie', label: view === 'layingDown' ? 'Sit up' : 'Lie down', icon: 'lie' },
    { id: 'zoom', label: zoomedIn ? 'Zoom out' : 'Zoom', icon: zoomedIn || zoom ? 'zoomOut' : 'zoom' },
  ]

  return (
    <>
      <Panel title={step.title} footer={
        <>
          {confirm && confirmEl(() => setConfirm(false), () => done(val))}
          {finishEl(() => setConfirm(true))}
        </>
      }>
        {/* OnCall: one line under the title, as History taking has (25 Nov, v49, Samyak). */}
        {oc ? <p className="cp-help">Choose a method or tool, then click where to use it.</p> : <p className="cp-q cp-q-line">Please perform a physical exam on your patient</p>}
        <div className="cp-scroll cp-exam-wrap" onScroll={tip.hide}>
          <div className="cp-exam">
            <div className="cp-exam-col"><h3>Methods for examination</h3><div className="cp-exam-1">{METHODS.map((t) => btn(t, toolId === t.id, () => pick(t)))}</div></div>
            <div className="cp-exam-col cp-exam-mid">
              <h3>Vital signs</h3><div className="cp-exam-3">{VITALS.map((t) => btn(t, toolId === t.id, () => pick(t)))}</div>
              <h3 className="cp-exam-pc">Patient control</h3><div className="cp-exam-3">{MOVE.map((t) => btn(t, t.id === 'zoom' && zoom, () => move(t.id)))}</div>
            </div>
            <div className="cp-exam-col"><h3>Tools for examination</h3>
              <div className="cp-exam-1">{CLOSE.map((t) => btn(t, toolId === t.id, () => pick(t), { disabled: !onHead, why: 'zoom in on his head first' }))}</div></div>
          </div>
        </div>
        {tip.el}
      </Panel>

      <div className="cp-scene dc-scene">
        <DcStage view={view} focus={focus}>{(at) => <>
          {shown.map(({ a, s }) => (
            <button key={s.id} type="button" className={`dc-mark ${spots.includes(s.id) ? 'dc-mark-done' : ''}`} style={at(s.x, s.y)}
              onClick={() => examineSpot(a, s)} aria-label={`${tool!.label}: ${s.label}`} title={s.label}>
              <Icon name={spots.includes(s.id) ? 'check' : 'plus'} size={14} stroke={2.4} />
            </button>
          ))}
          {zoomTo.map((r) => (
            <button key={r.id} type="button" className="dc-mark dc-mark-region" style={at(...r.target!)} aria-label={`Zoom in: ${r.label}`}
              onClick={() => { setZoom(false); setView(r.views[0].view) }}>
              <Icon name="plus" size={14} stroke={2.4} /><span>{r.label}</span>
            </button>
          ))}
        </>}</DcStage>
        <p className="dc-view-l">{VIEW_NAME[view]}</p>
        <ReportFlag className="oc-flag-scene" target={{ kind: 'exam', what: lastDone?.what ?? `${VIEW_NAME[view]} picture`, sound: lastDone?.sound, asset: `${CASE.id}/${view}` }} label="Report a problem with the exam" />
        {oc ? (
          <>
            {reading && <VitalCard key={reading.n} reading={reading} />}
            {(tool && shown.length > 0) || zoomTo.length > 0
              ? <p className="oc-stage-hint" key={zoomTo.length ? 'zoom' : tool!.id}>{zoomTo.length ? 'Click where to zoom in' : `Click where to use the ${tool!.label.toLowerCase()}`}</p>
              : null}
          </>
        ) : (
          <div className="cp-caption dc-result" aria-live="polite">
            {caption ? <><p className="cp-caption-q">{caption.q}</p><p className="cp-caption-a">{caption.a}</p></>
              : <p className="dc-result-hint">{tool && shown.length ? `Click where to use the ${tool.label.toLowerCase()}.` : zoomTo.length ? 'Click where to zoom in.' : 'Pick a tool, then click where to use it on him.'}</p>}
          </div>
        )}
      </div>
    </>
  )
}
