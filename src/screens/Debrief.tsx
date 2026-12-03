// Debrief: Direction D (13 Nov): the Breakdown beside the professor's feedback, skill by skill (components/DebriefD.tsx). Always ends with See [patient] again and Next patient. No Session done page.
// Milestone overlays (phase stamp, certificate, below target) appear over it.
import { useApp, useView } from '../state/app'
import { Button, Modal, Portrait, Tag } from '../components/basics'
import { DebriefF, type DebriefSel } from '../components/DebriefD'
import { focusHistory, focusProfessor } from '../data/focusVoice'
import { breakdownFor } from '../data/breakdowns'
import { historyReviewFor, scoreHistory } from '../data/historyReview'
import { documentationFor, scoreDocumentation } from '../data/documentation'
import { donnaNote } from '../data/bandNotes'
import { professorFor } from '../data/professor'
import { BANDS, bandScores, nearestBand, donnaBreakdown, donnaHistory, donnaProfessor, hasBandCase, withBand, withBandRead, type Band } from '../data/bands'
import { STAND_IN, asPatient, isStandIn } from '../data/standIn'
import { keyed } from '../data/breakdowns'
import { chartFor } from '../data/patientChart'
import { studentAttemptFor } from '../data/studentAttempts'
import { PatientChart } from '../components/PatientChart'
import { NewBest } from '../components/NewBest'
import { COMPETENCIES, PATIENTS, honorific, overall, phaseOf, rotation, targetFor } from '../data/catalog'
import { debriefFor, materialsFor, splitMaterials } from '../data/content'
import { readingFor } from '../data/reading'
import { RotationNext, ShiftNext, UpNextBar } from './DebriefNext'
import { Milestone } from './Milestone'
import { Frame, useBackCrumb } from './Frame'
import { WithInfo } from '../components/InfoTip'
import type { Attempt } from '../types'
import { phaseSetup } from '../types'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import sh from '../components/shell.module.css'

/** A stand-in time for the visit (hh:mm:ss), the same every time for the same patient and visit. */
function timeSpent(id: string, i: number) {
  let h = i * 7919
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100003
  const secs = 26 * 60 + (h % (28 * 60))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `00:${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`
}

interface LastVisit { id: string; prevBest: number | null; now: number; replay: boolean; before: (number | null)[] | null }


export function Debrief({ id }: { id: string }) {
  const { learner: l, view, go, setView } = useApp()
  // Which part of the debrief is open: the whole visit or one skill (Direction D, 13 Nov).
  const [dbSkill, setDbSkill] = useView<DebriefSel>('dbSkill', 'all')
  // The patient chart overlay (11 Nov, Samyak: "a button that says… view patient chart… an overlay opens up").
  const [chartOpen, setChartOpen] = useView<boolean>('dbChart', false)
  // 16 Nov: Current (D) is the default; the demo bar's switch shows Simple (E) to compare.
  // 17 Nov: Coached replaces Simple on the switch (no answer key; the professor's hints beside each part).
  // 18 Nov: Focused builds on Coached (the same hint-mode points, in a warmer voice, about what to change).
  // 1 Dec (Samyak: "the debrief current and debrief coached do not matter at all… we're 100% focused"): Focused is the
  // only debrief. The switch is gone; DebriefD and DebriefC stay in components/DebriefD.tsx only as Focused's base.
  const DebriefView = DebriefF
  const p = PATIENTS[id]
  if (!p) return null
  const r = rotation(p.rotation)
  // 16 Nov (Samyak: "I want this feedback to be part of every single case"): a patient with no visit yet still opens
  // the sample debrief, as one Average visit made up for the prototype. Production has no debrief before a visit.
  // 17 Nov: a real student attempt (data/studentAttempts.ts) is this patient's one visit, in place of the stand-in.
  const sa = studentAttemptFor(id)
  // Coached: a student attempt with hint-mode feedback uses it (other patients keep their stand-in words for now).
  const co0 = sa?.coached ?? null
  const co = co0 ? { ...co0, professor: focusProfessor(id, co0.professor), hxCoach: focusHistory(id, co0.hxCoach) } : co0
  const real = l.attempts[id] ?? []
  const sampleVisit = real.length === 0
  const attempts: Attempt[] = sa ? [{ date: sa.date, scores: [] }]
    : sampleVisit ? [{ date: new Date().toISOString().slice(0, 10), scores: [], band: 'average' }] : real
  // Any visit's debrief (10 Nov, Samyak: a Debrief for every visit in My patients); the newest by default.
  const pick = view.dbVisit as { id: string; i: number } | null | undefined
  const vi = pick && pick.id === id && attempts[pick.i] ? pick.i : attempts.length - 1
  const latest = vi === attempts.length - 1
  const thisAttempt = attempts[vi]
  const lv = latest && (view.lastVisit as LastVisit | undefined)?.id === id ? (view.lastVisit as LastVisit) : null
  const c = debriefFor(p)
  // History taking from a recorded conversation (12 Nov): its score comes from the checklist (data/historyReview.ts),
  // so it replaces the visit's history score everywhere on this page. Only the latest visit has the recording.
  // Score bands (13 Nov): a visit finished in the simulation with a band picked gets that band's feedback, modelled on
  // CyberPatient's real reports (data/bands.ts). Donna Williams has a version of each band built from her answer key.
  // Stand-in (13 Nov, Samyak: "make sure all 4 score versions are available to all patients feedback"): every other
  // patient shows Donna's feedback for the band, with their own name and pronouns (data/standIn.ts). A visit with no
  // band picked (the demo's seeded visits) gets the band nearest its score.
  const standIn = !sa && isStandIn(id)
  const band: Band | undefined = sa ? undefined : thisAttempt?.band ?? (standIn && thisAttempt ? nearestBand(overall(thisAttempt.scores)) : undefined)
  const bandCase = !!band && (standIn || hasBandCase(id))
  const as = <T,>(v: T): T => (standIn ? asPatient(v, p) : v)
  const review = sa ? (co ? { ...sa.review, coach: co.hxCoach, takeaway: co.takeaways[0] } : sa.review) : latest || standIn ? (bandCase ? as(donnaHistory(band!)) : historyReviewFor(id)) : null
  const hs = review ? scoreHistory(review) : null
  const base = sa ? [null, sa.scores.ex, sa.scores.dm, sa.scores.mg, sa.scores.tx, null] : standIn && band ? bandScores(id, band, vi) : thisAttempt?.scores ?? []
  // Documentation (13 Nov; a competency since 16 Nov, in Discharge and follow-up's place): scored from the visit's
  // written note (data/documentation.ts), so it replaces the sixth score and counts in the overall.
  // The note varies by band (16 Nov, data/bandNotes.ts); a visit with no band keeps the patient's written note.
  const doc = sa ? sa.doc : bandCase ? as(donnaNote(band!)) : standIn ? as(documentationFor(STAND_IN)) : latest ? documentationFor(id) : null
  const docScore = doc ? scoreDocumentation(doc) : null
  const scores = thisAttempt ? [hs ? hs.total : base[0], ...base.slice(1, 5), docScore ? docScore.total : base[5] ?? null] : []
  const bd0 = !thisAttempt ? null
    : sa ? (co ? { ...keyed(sa.breakdown, c.key), comps: keyed(sa.breakdown, c.key).comps.map((x, i) => ({ ...x, takeaway: co.takeaways[i] ?? x.takeaway })) } : keyed(sa.breakdown, c.key))
    : bandCase ? as(keyed(donnaBreakdown(band!), c.key))
    : band ? withBand(breakdownFor(id, c, scores, targetFor(r.id)), band, scores, targetFor(r.id))
    : breakdownFor(id, c, scores, targetFor(r.id))
  const bd = bd0 && review ? { ...bd0, comps: bd0.comps.map((x, i) => (i === 0 ? { ...x, takeaway: review.takeaway } : x)) } : bd0
  const isShift = p.role === 'pool'
  // 3 Dec (Samyak): each rotation can turn the professor's debrief off for a phase (Admin → the rotation → Patients).
  // Then the visit ends on its scores only.
  const phase = isShift ? null : phaseOf(r.patients.indexOf(id))
  const noDebrief = !!phase && !phaseSetup(r, phase).debrief
  const now = thisAttempt ? overall(scores) : 0
  const waiting = l.shift.patients.filter((s) => s.seen == null && !s.swapped)
  const milestone = view.milestone as string | null

  const back = useBackCrumb(isShift ? { label: 'Shifts', page: 'oncall' } : { label: r.name, page: 'rotations' })
  const crumbs = [back.crumb, { label: p.name, onClick: () => go('patient', id) }, { label: 'Debrief' }]

  if (!thisAttempt) {
    return <Frame page="debrief" rotationId={p.role === 'pool' ? null : p.rotation} nav={back.nav} crumbs={crumbs} title={`${p.name}: debrief`}><p className={u.empty}>No visits yet, so there’s no debrief. <Button variant="link" onClick={() => go('patient', id)}>Open {p.name}</Button></p></Frame>
  }

  const prof = !bd ? null
    : sa ? (co ? co.professor : sa.professor)
    : bandCase ? as(donnaProfessor(band!))
    : band ? withBandRead(professorFor(id, bd.comps, scores, targetFor(r.id), c), band)
    : professorFor(id, bd.comps, scores, targetFor(r.id), c)
  const weekLine = l.weekVisits >= l.goal ? `That’s ${l.weekVisits} of ${l.goal} visits this week. Goal met.` : `That’s ${l.weekVisits} of ${l.goal} visits this week.`

  return (
    <Frame page="debrief" rotationId={isShift ? null : p.rotation} nav={back.nav} crumbs={crumbs} eyebrow={<span className={sc.eyeTagged}><Tag tone={isShift ? 'perform' : 'learn'}>{isShift ? 'Shift' : 'Rotation'}</Tag><span>{isShift ? p.setting : `${r.name} · ${phaseOf(r.patients.indexOf(id))}`}</span></span>} eyebrowTone={isShift ? 'perform' : 'learn'}
      title={p.name} face={<span className={sh.face}><Portrait src={p.portrait} name={p.name} position="center top" /></span>}
      headerRight={<dl className={sc.visitFacts} aria-label="This visit" data-tour="dbscore">
        <div><dt className={u.cap}><WithInfo label="Overall score" info={'Your overall score for this visit is the average of the competencies it tested. Your best visit with each patient is the one that counts.'} /></dt><dd className={u.h2}>{now}%</dd></div>
        <div><dt className={u.cap}>Completed</dt><dd className={u.h2}>{new Date(thisAttempt.date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</dd>{attempts.length > 1 && <span className={[u.cap, sc.factNote].join(' ')}>Visit {vi + 1} of {attempts.length}</span>}</div>
        {/* Time spent (Samyak, 11 Nov): the one place a duration shows. Made up here; the simulation records it (11 Backend handoff). */}
        <div><dt className={u.cap}>Time spent</dt><dd className={u.h2}>{sa ? sa.time : band ? BANDS[band].time : timeSpent(id, vi)}</dd></div>
      </dl>}>
      {/* Which visit (distilled 11 Nov, Samyak: "I don't know what it's trying to say"): the count now sits under the
          date in the header. A sentence shows only on an earlier visit, to say so and lead back to the latest. */}
      {/* 16 Nov (Samyak: "remove the prototype note from everywhere… I know it"): no note on the stand-in or the
          made-up visit; data/standIn.ts and 11_Backend_Handoff record what's a stand-in. */}
      {!latest && (
        <p className={sc.olderVisit} role="status">This is an earlier visit with {honorific(p)}. <Button variant="link" onClick={() => setView({ dbVisit: null })}>See your latest visit</Button></p>
      )}
      {lv?.replay && (
        lv.prevBest != null && now > lv.prevBest
          ? <NewBest now={now} prevBest={lv.prevBest} scores={scores} before={lv.before} patient={honorific(p)} target={p.role === 'rotation' ? targetFor(p.rotation) : undefined} />
          : <p className={u.soft} role="status">This visit: {now}%. Your best stays <strong className={u.strong}>{lv.prevBest}%</strong>, and that’s the one that counts.</p>
      )}
      {/* Direction D (13 Nov): Breakdown and the professor side by side, one skill at a time, linked by numbered points.
          Replaces the Feedback and Breakdown tabs (and the one fix, radar and score plan they held). */}
      {/* 16 Nov: Direction E, the simple debrief, is the default; the demo bar switches back to D to compare. */}
      {noDebrief ? (
        <section className={u.card} aria-labelledby="scores-only-h">
          <h2 id="scores-only-h" className={u.h2}>Your scores</h2>
          <p className={u.cap}>{phase} patients in {r.name} don’t have a debrief with your professor. Here’s how this visit went. Your best visit with each patient is the one that counts.</p>
          <dl className={sc.scoresOnly}>
            {COMPETENCIES.map((c, i) => (
              <div key={c.name}>
                <dt>{c.name}</dt>
                <dd>{scores[i] == null ? 'Not tested' : `${scores[i]}%`}{scores[i] != null && <span className={u.cap}> · {scores[i]! >= targetFor(r.id) ? 'at the target' : `target ${targetFor(r.id)}%`}</span>}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : <DebriefView first={p.name.split(' ')[0]} his={p.sex === 'Male' ? 'his' : p.sex === 'Female' ? 'her' : 'their'} happened={sa ? sa.happened : standIn ? as(debriefFor(PATIENTS[STAND_IN]).happened) : c.happened} comps={bd!.comps} scores={scores} target={targetFor(r.id)} overall={now}
        review={review} historyFix={hs?.toFix} doc={doc} docScore={docScore} prof={prof!} free={l.plan === 'free'} voice={l.voice}
        reading={readingFor(id, c, p.name.split(' ')[0], splitMaterials(materialsFor(r)).study.filter((m) => m.kind !== 'Grading'))}
        sel={dbSkill} onSel={setDbSkill} onUnlock={() => setView({ modal: 'upgrade:professor' })} onChart={() => setChartOpen(true)} onLibrary={() => go('library')} />}
      {chartOpen && bd && (
        <Modal labelledBy="chart-title" size="wide" onClose={() => setChartOpen(false)}>
          <PatientChart chart={chartFor(p, bd)} name={p.name} facts={`${p.age} · ${p.sex} · ${new Date(thisAttempt.date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`} />
        </Modal>
      )}

      {isShift ? (
        <ShiftNext id={id} />
      ) : (
        <RotationNext id={id} weekLine={weekLine} shown={now} />
      )}
      {latest && <UpNextBar id={id} shift={isShift ? waiting.map((w) => w.id) : undefined} />}
      {milestone && <Milestone kind={milestone} rotationId={r.id} onClose={() => setView({ milestone: null })} />}
    </Frame>
  )
}
