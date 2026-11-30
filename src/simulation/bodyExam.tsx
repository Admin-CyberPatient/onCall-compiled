// The physical exam by body region (24 Nov), for patients with body views (Daniel Carter).
// Why it's shaped this way (Samyak: intuitive, on the main page, works on phone, a reason for everything):
// - You choose where to examine, the way a doctor works: a region, then what to do there. Same pattern as the
//   history topics, so there's nothing new to learn.
// - The picture follows you: choosing a region or a spot turns the patient to the view it needs, so there's no
//   rotate / lie down / zoom hunting. The angle buttons are there if you want to look round yourself.
// - Every place you can examine is a chip in the list as well as a marker on the picture, so it works without
//   aiming at small targets, on a phone, and with a keyboard or screen reader.
// - The result shows on the picture and stays in the list, so you can see what you've done.
// Saves answers.exam as { general: [action labels done], additional: [] } (the same shape as the old exam, so the
// scoring and the feedback page work unchanged), plus 'exam:findings' (label → what was found) and 'exam:spots'.
import { useState } from 'react'
import { Icon } from './icons'
import { CASE, type BodyAction, type BodyRegion, type BodySpot, type BodyView, type Step } from './data'
import { useSim } from './state'
import { DcStage } from './stage'
import type { Box } from './framing'
import { Panel } from './steps'

type Done = (value: unknown) => void
type ExamVal = { general: string[]; additional: string[] }
const sentence = (s: string) => s.charAt(0) + s.slice(1).toLowerCase()

const VIEW_NAME: Partial<Record<BodyView, string>> = {
  situp: 'Sitting up', pulse: 'Wrist', bloodPressure: 'Upper arm', hands: 'Hands', legs: 'Legs', layingDown: 'Lying down',
}

export function BodyExam({ step, done, confirmEl, finishEl }: {
  step: Extract<Step, { kind: 'exam' }>; done: Done
  confirmEl: (onBack: () => void, onSubmit: () => void) => React.ReactNode
  finishEl: (onClick: () => void) => React.ReactNode
}) {
  const body = CASE.body!
  const { answers, setAnswer, look } = useSim()
  const oc = look === 'oncall'
  const val = (answers[step.id] as ExamVal | undefined) ?? { general: [], additional: [] }
  const found = (answers['exam:findings'] as Record<string, string> | undefined) ?? {}
  const spots = (answers['exam:spots'] as string[] | undefined) ?? []
  const [regionId, setRegionId] = useState<string | null>(null)
  const [actId, setActId] = useState<string | null>(null)
  const [view, setView] = useState<BodyView>('situp')
  const [caption, setCaption] = useState<{ q: string; a: string } | null>(null)
  const [confirm, setConfirm] = useState(false)
  const region = body.find((r) => r.id === regionId) ?? null
  const act = region?.actions.find((a) => a.id === actId) ?? null

  const isDone = (a: BodyAction) => val.general.includes(a.label)
  const doneIn = (r: BodyRegion) => r.actions.filter(isDone).length

  const record = (a: BodyAction, finding: string, spot?: BodySpot) => {
    setAnswer(step.id, isDone(a) ? val : { ...val, general: [...val.general, a.label] })
    if (spot) {
      const nextSpots = spots.includes(spot.id) ? spots : [...spots, spot.id]
      setAnswer('exam:spots', nextSpots)
      const lines = a.spots!.filter((s) => nextSpots.includes(s.id)).map((s) => `${s.label}: ${s.finding}`)
      setAnswer('exam:findings', { ...found, [a.label]: lines.join('\n') }) // one place per line (chart shows them with pre-line)
    } else setAnswer('exam:findings', { ...found, [a.label]: finding })
  }

  const openRegion = (r: BodyRegion) => {
    setRegionId(r.id); setActId(null); setCaption(null)
    setView(r.views[0]?.view ?? r.actions.find((a) => a.view)?.view ?? 'situp')
  }
  const allRegions = () => { setRegionId(null); setActId(null); setCaption(null); setView('situp') }

  const doAction = (a: BodyAction) => {
    if (a.spots) {
      if (actId === a.id) { setActId(null); return }
      setActId(a.id); setCaption(null)
      const first = a.spots.find((s) => !spots.includes(s.id)) ?? a.spots[0]
      setView(first.view)
      return
    }
    setActId(a.id)
    if (a.view) setView(a.view)
    // OnCall look (25 Nov, Samyak): only vital signs show a result; the learner works out and writes down the rest.
    setCaption(oc && region?.id !== 'vitals' ? null : { q: a.label, a: a.finding! })
    record(a, a.finding!)
  }
  const doSpot = (a: BodyAction, s: BodySpot) => {
    setView(s.view)
    setCaption(oc ? null : { q: `${a.label} · ${s.label}`, a: s.finding })
    record(a, s.finding, s)
  }

  const viewLabel = region?.views.find((v) => v.view === view)?.label ?? VIEW_NAME[view] ?? ''
  const shownSpots = act?.spots?.filter((s) => s.view === view) ?? []
  // What the frame must keep in view: on the whole-body picture, every region marker and his head; in a region,
  // every place to examine on this side (so a marker is never off the edge). framing.ts does the rest.
  const bounds = (pts: [number, number][], top?: number): Box | undefined => pts.length ? [
    Math.min(...pts.map((p) => p[0])), Math.min(top ?? Infinity, ...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])),
  ] : undefined
  const focus = region === null
    ? bounds(body.flatMap((r) => r.targets ?? (r.target ? [r.target] : [])), 71)
    : bounds(region.actions.flatMap((a) => a.spots ?? []).filter((s) => s.view === view).map((s) => [s.x, s.y]))
  const leftOn = (v: BodyView) => act?.spots?.filter((s) => s.view === v && !spots.includes(s.id)).length ?? 0

  return (
    <>
      <Panel title={step.title} footer={
        <>
          {confirm && confirmEl(() => setConfirm(false), () => done(val))}
          {finishEl(() => setConfirm(true))}
        </>
      }>
        {region === null ? (
          <>
            <p className="cp-help">{oc ? 'Choose where to examine. The picture turns to show it.' : 'Select an area of the body to examine your patient:'}</p>
            <div className="cp-scroll">
              <ul className="cp-cats">
                {body.map((r) => (
                  <li key={r.id}>
                    <button type="button" className="cp-cat" onClick={() => openRegion(r)}>
                      <span className="cp-cat-i"><Icon name={r.icon} size={30} stroke={1.3} /></span>
                      <span>{r.label}{oc && <small>{doneIn(r)} of {r.actions.length} done</small>}</span><Icon name="chevR" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          <div className="cp-scroll">
            <button type="button" className="cp-goback" onClick={allRegions}><Icon name="chevL" size={18} stroke={2.2} /> {oc ? 'All regions' : 'Go back'}</button>
            <h3 className="oc-cat-h dc-region-h">{region.label}</h3>
            <ul className="cp-list dc-acts">
              {region.actions.map((a) => {
                const n = a.spots?.filter((s) => spots.includes(s.id)).length ?? 0
                const open = actId === a.id && !!a.spots
                return (
                  <li key={a.id}>
                    <button type="button" className={`cp-row dc-act ${isDone(a) ? 'cp-row-done' : ''} ${actId === a.id ? 'dc-act-on' : ''}`}
                      aria-expanded={a.spots ? open : undefined} onClick={() => doAction(a)}>
                      <span className="oc-row-t">
                        <span className="dc-act-l"><Icon name={a.icon} size={20} stroke={1.5} />{sentence(a.label)}</span>
                        {a.spots && <small className="dc-act-n">{n ? `${n} of ${a.spots.length} places` : `${a.spots.length} places`}</small>}
                        {!a.spots && isDone(a) && (!oc || region?.id === 'vitals') && <small className="oc-ans">{a.finding}</small>}
                      </span>
                    </button>
                    {open && (
                      <ul className="dc-spots" aria-label={`${a.label}: places`}>
                        {a.spots!.map((s) => (
                          <li key={s.id}>
                            <button type="button" className={`dc-spot ${spots.includes(s.id) ? 'dc-spot-done' : ''}`} onClick={() => doSpot(a, s)}>
                              {spots.includes(s.id) && <Icon name="check" size={14} stroke={2.4} />}{s.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </Panel>

      <div className="cp-scene dc-scene">
        <DcStage view={view} focus={focus}>{(at) => <>
          {region === null && body.flatMap((r) => (r.targets ?? (r.target ? [r.target] : [])).map(([x, y], i) => (
            <button key={`${r.id}${i}`} type="button" className="dc-mark dc-mark-region" style={at(x, y)} onClick={() => openRegion(r)}
              aria-label={`Examine: ${r.label}`} tabIndex={i === 0 ? 0 : -1}>
              <Icon name="plus" size={14} stroke={2.4} />{i === 0 && <span>{r.label}</span>}
            </button>
          )))}
          {shownSpots.map((s) => (
            <button key={s.id} type="button" className={`dc-mark ${spots.includes(s.id) ? 'dc-mark-done' : ''}`} style={at(s.x, s.y)}
              onClick={() => doSpot(act!, s)} aria-label={`${act!.label}: ${s.label}`} title={s.label}>
              <Icon name={spots.includes(s.id) ? 'check' : 'plus'} size={14} stroke={2.4} />
            </button>
          ))}
        </>}</DcStage>
        {viewLabel && !(region && region.views.length > 1) && <p className="dc-view-l">{viewLabel}</p>}
        {region && region.views.length > 1 && (
          <div className="dc-angles" role="group" aria-label="Turn the patient">
            {region.views.map((v) => (
              <button key={v.view} type="button" aria-pressed={view === v.view} onClick={() => setView(v.view)}
                aria-label={leftOn(v.view) ? `${v.label}, ${leftOn(v.view)} ${leftOn(v.view) === 1 ? 'place' : 'places'} left` : v.label}>
                <span className="dc-long">{v.label}</span><span className="dc-short" aria-hidden="true">{v.label.replace(/ side$/, '')}</span>{leftOn(v.view) > 0 && <span className="dc-angle-n" aria-hidden="true">{leftOn(v.view)}</span>}
              </button>
            ))}
          </div>
        )}
        {/* The result sits under the picture, never over it, so it can't hide a place to examine. Always there,
            so the picture doesn't jump when the first result comes in. */}
        <div className="cp-caption dc-result" aria-live="polite">
          {caption ? <><p className="cp-caption-q">{caption.q}</p><p className="cp-caption-a">{caption.a}</p></>
            : <p className="dc-result-hint">{region ? (oc && region.id !== 'vitals' ? 'Write what you find in the chart.' : 'What you find shows here.') : 'Choose a region on the left or on him.'}</p>}
        </div>
      </div>
    </>
  )
}
