// Overlays shared by many pages, driven by view.modal and view.panel.
import { useState } from 'react'
import { RotationOverview } from './Covers'
import { useApp } from '../state/app'
import { Button, Icon, Modal, Portrait, ScoreBar, SidePanel, Tag } from '../components/basics'
import { usePrice } from '../data/pricing'
import { WelcomeStage } from '../components/WelcomeStage'
import { PhasePath } from '../components/Patient'
import { COMPETENCIES, FIRST_SHIFT, lastVisitIn, PATIENTS, ROTATIONS, TARGET, combinedScores, honorific, pronoun, nextPatient, phaseState, rotation, rotationScores, targetFor, whoToSeeAgain } from '../data/catalog'
import { materialsFor, certificateFor, MATERIAL_ICONS } from '../data/content'
import { lookOf, rotationVars } from '../data/rotationLook'
import { Certificate, certDate, certId } from '../components/Certificate'
import { WithInfo } from '../components/InfoTip'
import { habitsLine } from '../data/activity'
import { guidanceFor } from '../data/skillGuidance'
import { SkillGuidance } from '../components/SkillGuidance'
import { HearProfessor } from '../components/AskProfessor'
import { VoiceCards } from '../components/VoiceCards'
import vc from '../components/voice.module.css'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import fl from './flow.module.css'
import type { RotationId } from '../types'

const UPGRADE: Record<string, { title: string; head?: string; body: string; points: string[] }> = {
  supervised: {
    title: 'Supervised and Independent are part of Premium',
    body: 'Four more patients with less help, then a certificate.',
    points: ['Supervised and Independent patients in every rotation', 'A certificate for each rotation', 'Weekly shifts once you have one'],
  },
  oncall: {
    title: 'Shifts are part of Premium',
    head: 'Go on call with Premium',
    body: 'Earn a rotation’s certificate and the nurse puts you on the board each week.',
    points: ['Every certified rotation’s patients on your shifts', 'Three mixed patients a week, in the order you choose', 'A full debrief for every shift patient'],
  },
  breakdown: {
    title: 'The Breakdown tab is part of Premium',
    head: 'See the right answer for every step',
    body: 'Your answer next to the correct one, for all six competencies.',
    points: ['Your answer and the correct answer, side by side', 'Grouped by the six competencies', 'For every visit, including replays'],
  },
  // 13 Nov (debrief Direction D): the Breakdown is free on every plan; the professor's feedback on each skill is Premium.
  professor: {
    title: 'The professor’s feedback is part of Premium',
    head: 'Hear what your professor says about each skill',
    body: 'What to change in each skill, why it matters and what to do with your next patient. Your breakdown stays free.',
    points: ['Feedback on every skill, linked to your breakdown', 'Why each choice mattered, and what an expert would do', 'For every visit, including replays'],
  },
  portfolio: {
    title: 'Sharing your e-portfolio is part of Premium',
    head: 'Show what you’ve earned',
    body: 'Make your e-portfolio public and share one link to your certificates and skills.',
    points: ['A public link to your certificates and skills', 'Certificates anyone can check by their ID', 'You choose what it shows, and can hide it again any time'],
  },
  progress: {
    title: 'Progress tools are part of Premium',
    head: 'Look back on how far you’ve come',
    body: 'Your radar and patients stay free. Premium adds ways to compare.',
    points: ['Compare with where you were on any date', 'Watch your shape grow from where you started'],
  },
}

export function Overlays() {
  const { learner: l, view, setView, setLearner, go, start } = useApp()
  const PRICE = usePrice()
  // The welcome has played to its end: Show me where to start gets a gentle ring (Samyak, 1 Dec).
  const [welcomeEnded, setWelcomeEnded] = useState(false)
  const modal = (view.modal as string | null) ?? null
  const close = () => setView({ modal: null })
  const panel = view.panel as number | null | undefined

  let content = null
  if (modal === 'welcome') {
    // 20 Nov (Samyak: "we are changing the payment plan… let the students be on a free version and try out things and if
    // they like what they see, they can upgrade. So we can remove that pop up that asks them to pay as soon as they get in.
    // That overlay should be used to welcome to the platform and show them around", then: "the overlay is just an
    // introduction, but I still want to show them where to click and what to do to start their new patient").
    // Grace's introduction: what's in OnCall (six features, each with a live preview), then Show me where to start runs a short guide: the
    // first patient on Home, the Meet button, then on the patient page what's known on arrival and the Start button.
    const id = nextPatient(l) ?? rotation(l.current).patients[0]
    const p = PATIENTS[id]
    const seen = (view.tipsSeen as Record<string, boolean>) ?? {}
    const done = (guide: boolean) => {
      // 1 Dec: on a phone, Grace glides from her welcome tile into her place in the bottom bar (screens/Nurse.tsx).
      const cam = document.querySelector('[data-grace-cam]')?.getBoundingClientRect()
      if (cam) setTimeout(() => window.dispatchEvent(new CustomEvent('grace-handoff', { detail: cam })), 60)
      setLearner((x) => ({ ...x, firstVisit: false }))
      if (!guide) { setView({ modal: null, tipsSeen: { ...seen, home: true } }); return }
      // 24 Nov, Samyak's own wording for the welcome's five lines ("let's work on the wording together"). The nurse
      // assigns the patient and passes on what she was told; the professor is the one who guides and who wants the
      // baseline ("the nurse isn't the one checking them, right? She's just assigning them patients").
      const he = p.sex === 'Male' ? 'he' : p.sex === 'Female' ? 'she' : 'they'
      const patientStops = [
        { target: 'ppheader', text: `I spoke to ${p.name} when ${he} came in, and this is what ${he} told me. You can talk to ${pronoun(p)} to find out what’s going on.`, say: 'I spoke to your patient when they came in, and this is what they told me. You can talk to them to find out what’s going on.' },
        { target: 'ppstart', text: 'This first one is your baseline. Your professor shows you how OnCall works, but gives no hints, so we see what you already know.' },
        { target: 'ppgo', text: 'Click this button to start whenever you’re ready. You can take a break during the visit and come back to it later.' },
      ]
      setView({ modal: null, tipsSeen: { ...seen, home: true, patient: true }, tour: 0, tourStops: [
        // 1 Dec: `say` is the same line without the name, so each is one recorded clip.
        { target: 'patient', text: `This is where you’ll see your current patient. The first one on your list today is ${p.name}.`, say: 'This is where you’ll see your current patient. Here’s the first one on your list today.' },
        { target: 'meet', text: `Click this button to meet ${pronoun(p)}.`, say: 'Click this button to meet them.', cta: { label: `Meet ${p.name}`, run: () => { go('patient', id); setTimeout(() => setView({ tour: 0, tourStops: patientStops }), 80) } } },
      ] })
    }
    content = (
      <Modal title="Welcome to OnCall" size="xwide" onClose={() => done(false)}>
        <div className={sc.welcomeHead}>
          <div className={sc.welcomeTitle}>
            <h2 className={u.h2Big} tabIndex={-1} data-autofocus>Welcome to your virtual hospital, {l.name}.</h2>
          </div>
        </div>
        {/* 20 Nov (Samyak: "use stageshow to make it animated and not at all text heavy"): the three paragraphs became one
            animated visit. Then (Samyak: "the intro should be more holistic and not just about the simulation"): what's in
            OnCall as a list, with a live preview of each feature. */}
        <WelcomeStage onEnd={setWelcomeEnded} learnerName={l.name} learnerFullName={l.fullName} rotationId={rotation(l.current).id} patient={p} rotationName={rotation(l.current).name} rotationIcon={lookOf(rotation(l.current).id).image}
            rotationPatients={rotation(l.current).patients.map((x) => PATIENTS[x]).filter(Boolean)} shiftPatients={FIRST_SHIFT.map((x) => PATIENTS[x]).filter(Boolean)}
            rotationLibrary={materialsFor(rotation(l.current)).filter((m) => m.kind !== 'Grading').map((m) => ({ kind: m.kind, title: m.title, icon: MATERIAL_ICONS[m.kind] }))}
            certificate={certificateFor(rotation(l.current))} />
        <div className={[u.actions, sc.welcomeFoot].join(' ')} data-ended={welcomeEnded || undefined}>
          {l.plan === 'free' && <p className={[u.cap, sc.welcomeFree].join(' ')}>You’re on the free plan. You can upgrade later.</p>}
          <Button variant="secondary" onClick={() => done(false)}>I’ll look around myself</Button>
          <Button variant="learn" onClick={() => done(true)}>Show me where to start<Icon name="arrow" size={18} /></Button>
        </div>
      </Modal>
    )
  } else if (modal === 'trial-offer') {
    // Dropped 20 Nov (Samyak: "there is no trial offer, either they pay us or they do not"); the welcome took its place on first arrival). Kept for the record; nothing opens it.
    // 11 Nov (Samyak: "when in the process do we ask them if they want … free or trial … the most frictionless place").
    // Mobbin: every learning app asks after the account exists, and none makes it a required choice. Brilliant shows
    // one full-screen "How your free trial works" right after sign up with a close; Codecademy keeps a quiet trial card
    // in the dashboard. So: once, on the first arrival at Home, free is what you have, the trial is an offer; Not now
    // closes it on Home, where the first patient already leads (no second overlay, 11 Nov). The prototype's trial ends 15 Nov; the reminder goes three days before.
    const id = nextPatient(l) ?? rotation(l.current).patients[0]
    const p = PATIENTS[id]
    const later = () => { setLearner((x) => ({ ...x, firstVisit: false })); setView({ modal: null, trialOffered: true }) }
    content = (
      <Modal title="Try Premium free for 7 days" size="wide" onClose={later}>
        <div className={sc.trialHead}>
          <h2 className={u.h2Big} tabIndex={-1} data-autofocus>Try Premium free for 7 days</h2>
          <p className={u.small}>Your account is ready, and {p.name} is waiting on any plan. Premium opens every patient after Guided, in every rotation.</p>
        </div>
        <section aria-labelledby="tr-how" className={sc.trialHow}>
          <h3 id="tr-how" className={u.h3}>How your free week works</h3>
          <ol className={[fl.how, fl.howDates, fl.howDatesRail].join(' ')}>
            {[['Today', 'Premium opens: every patient, certificates and shifts.'], ['12 Nov', 'We email you a reminder.'], ['15 Nov', 'Your trial ends. Cancel before then and you won’t pay.']].map(([t, d]) => (
              <li key={t} className={fl.howItem}><p className={fl.howName}>{t}</p><p className={fl.howText}>{d}</p></li>
            ))}
          </ol>
        </section>
        {/* On phones the price and the two buttons stay at the bottom of the sheet (12 Nov), and this note sits above them. */}
        <p className={[u.cap, sc.trialNote].join(' ')}>Free keeps the Baseline and Guided patients and their debriefs in every rotation. You can try Premium any time from Home.</p>
        <div className={sc.trialFoot}>
          <p className={sc.upPrice}><strong>Free for 7 days</strong>, then {PRICE.year} a year or {PRICE.month} a month.</p>
          <div className={u.actions}>
            <Button variant="learn" onClick={() => { setLearner((x) => ({ ...x, firstVisit: false })); setView({ modal: null, trialOffered: true, coStep: 'trial', coBack: 'home' }); go('checkout') }}>Start my free week</Button>
            <Button variant="secondary" onClick={later}>Not now</Button>
          </div>
        </div>
      </Modal>
    )
  } else if (modal?.startsWith('paused-warning:')) {
    const id = modal.split(':')[1]
    const paused = l.paused ? PATIENTS[l.paused.id] : null
    const p = PATIENTS[id]
    if (paused) content = (
      <Modal title="Unfinished visit" onClose={close}>
        <h2 className={u.h2}>Finish {paused.name} first?</h2>
        <p className={u.small}>You stopped {paused.name}’s visit at {l.paused!.where}. You can only have one unfinished visit, so starting {p.name} erases it and you’d see {paused.name} again from the beginning. Past debriefs are kept.</p>
        <div className={u.actions}>
          <Button variant={l.shift.patients.some((x) => x.id === paused.id) ? 'perform' : 'learn'} onClick={() => start(paused.id)}>Resume {paused.name}</Button>
          <Button variant="secondary" onClick={() => start(id, true)}>Erase and start {p.name}</Button>
        </div>
      </Modal>
    )
  } else if (modal?.startsWith('voice:')) {
    // 11 Nov, Samyak: the first time a learner starts a patient, they choose the doctor's voice here, then go straight in.
    const id = modal.split(':')[1]
    const p = PATIENTS[id]
    content = (
      // 1 Dec: retitled after the team couldn't tell whose voice this was (01 §Doctor's voice, 06).
      <Modal title="How your questions will sound" onClose={close}>
        <div className={vc.intro}>
          <h2 className={u.h2}>How your questions will sound</h2>
          <p className={u.small}>You’re the doctor. Your questions to {p.name} are read out loud in this voice. Patients and the professor have their own.</p>
        </div>
        <VoiceCards showLine value={l.voice} onChange={(v) => setLearner((x) => ({ ...x, voice: v }))} />
        <div className={vc.foot}>
          <p className={vc.later}><Icon name="Settings" size={16} />You can change it any time in Settings.</p>
          <Button variant={p.role === 'pool' ? 'perform' : 'learn'} onClick={() => start(id)}><Icon name="play" size={16} />Meet {honorific(p)}</Button>
        </div>
      </Modal>
    )
  } else if (modal?.startsWith('startover:')) {
    const id = modal.split(':')[1]
    const p = PATIENTS[id]
    content = (
      <Modal title="Start over" onClose={close}>
        <h2 className={u.h2}>Start {p.name} from the beginning?</h2>
        <p className={u.small}>{l.paused?.id === id ? 'Where you stopped will be cleared. ' : ''}Your best score and past debriefs are kept.</p>
        <div className={u.actions}>
          <Button variant="learn" onClick={() => { setLearner((x) => ({ ...x, paused: x.paused?.id === id ? null : x.paused })); setView({ modal: null }); go('visit', id) }}>Start over</Button>
          <Button variant="secondary" onClick={close}>Keep my place</Button>
        </div>
      </Modal>
    )
  } else if (modal?.startsWith('switch:')) {
    const r = rotation(modal.split(':')[1])
    const cur = rotation(l.current)
    content = (
      <Modal title={`Switch to ${r.name}`} onClose={close}>
        <h2 className={u.h2}>Switch to {r.name}?</h2>
        <p className={u.small}>Your {cur.name} progress is kept. You can come back any time and pick up where you left off.{l.paused ? ` ${honorific(PATIENTS[l.paused.id])} stays paused.` : ''}</p>
        <div className={u.actions}>
          <Button variant="learn" onClick={() => { setLearner((x) => ({ ...x, current: r.id })); setView({ modal: null, rotTab: 'current' }) }}>Switch to {r.name}</Button>
          <Button variant="secondary" onClick={close}>Stay in {cur.name}</Button>
        </div>
      </Modal>
    )
  } else if (modal?.startsWith('preview:') || modal === 'covers') {
    const r = modal === 'covers' ? rotation(l.current) : rotation(modal.split(':')[1])
    content = (
      <div style={{ display: 'contents', ...rotationVars(r.id) }}>
      <Modal title={modal === 'covers' ? `What ${r.name} covers` : `Preview: ${r.name}`} size="full" onClose={close}>
        <RotationOverview id={r.id} onSwitch={() => setView({ modal: 'switch:' + r.id })} onClose={close} />
      </Modal>
      </div>
    )
  } else if (modal?.startsWith('upgrade:')) {
    const kind = modal.split(':')[1]
    const k = UPGRADE[kind] ?? UPGRADE.supervised
    // Proposal (11 Nov): the headline names what the learner reached for; the next patient sits in the upgrade, locked,
    // with where the free path ends; one plan, its price and the trial; Not now; plans are one link away.
    const cr = rotation(l.current)
    const done = cr.patients.filter((id) => l.attempts[id]?.length).length
    const nextP = PATIENTS[cr.patients[Math.min(done, 5)]]
    const head = kind === 'supervised' || !UPGRADE[kind] ? `Meet ${nextP.name} with Premium` : k.head ?? k.title
    content = (
      <Modal title={head} onClose={close}>
        <p className={u.eyebrow}>Premium</p>
        <h2 className={u.h2}>{head}</h2>
        <p className={u.small}>{k.body}</p>
        {(kind === 'supervised' || !UPGRADE[kind]) && (
          <div className={sc.upNext}>
            <span className={sc.upNextImg}><Portrait src={nextP.portrait} name={nextP.name} position="center 15%" /></span>
            <div className={sc.upNextBody}>
              <span className={u.strong}>{nextP.name}, {nextP.age} <span className={u.sub}>· Supervised</span></span>
              <span className={u.quoteSoft}>“{nextP.complaint}”</span>
            </div>
            <Tag tone="neutral"><Icon name="lock" size={12} />Premium</Tag>
          </div>
        )}
        {kind !== 'breakdown' && kind !== 'professor' && kind !== 'progress' && (
          <div className={sc.upPath}>
            {(() => {
              const phs = phaseState(l, cr)
              const nowIdx = phs.findIndex((p) => !p.complete)
              return <PhasePath summary={`${cr.name}: ${done} of 6 patients done`} steps={phs.map((p, i) => ({
                label: p.complete ? `${p.phase} ✓` : i === nowIdx ? `${p.phase} · next` : p.phase,
                state: (p.complete ? 'done' : i === nowIdx ? 'now' : 'next') as 'done' | 'now' | 'next',
                filled: p.done,
                total: p.total,
                base: p.phase === 'Baseline',
                locked: l.plan !== 'premium' && i >= 2,
              }))} />
            })()}
            <span className={u.cap}>{cr.name} · {done} of 6 done. Baseline and Guided are open; {kind === 'oncall' ? 'Supervised, Independent and shifts are Premium' : 'Supervised and Independent are Premium'}.</span>
          </div>
        )}
        <ul className={u.stackSm}>{k.points.slice(0, 3).map((x) => <li key={x} className={u.row} style={{ flexWrap: 'nowrap', gap: 10 }}><Icon name="check" size={18} stroke={2.25} /><span className={u.small}>{x}</span></li>)}</ul>
        {/* 20 Nov (Samyak: "there is no trial offer, either they pay us or they do not"): no trial. Was "7 days free, then…" and Try Premium free for 7 days. */}
        <p className={sc.upPrice}><strong>{PRICE.year} a year</strong> or {PRICE.month} a month. Cancel any time.</p>
        <div className={u.actions}>
          <Button variant="learn" onClick={() => { setView({ modal: null, coStep: 'pay', coBack: undefined }); go('checkout') }}>Get Premium</Button>
          <Button variant="secondary" onClick={close}>Not now</Button>
        </div>
        <p className={u.cap}>Everything you’ve done stays yours on any plan. <Button variant="link" onClick={() => go('plans')}>Compare plans</Button></p>
      </Modal>
    )
  } else if (modal?.startsWith('cert:') && l.certificates.includes(modal.split(':')[1] as RotationId)) {
    // One certificate, full size, with its details and share actions beside it.
    const id = modal.split(':')[1] as RotationId
    const r = rotation(id)
    const i = l.certificates.indexOf(id)
    content = (
      <Modal title={`${r.name} certificate`} size="wide" onClose={close}>
        <div className={sc.certView}>
          <Certificate rotationName={r.name} wording={certificateFor(r)} icon={lookOf(id).image} name={l.nameOnCertificate} date={certDate(i, lastVisitIn(l, id))} verifyId={certId(id)} target={targetFor(id)} onCall habits={l.habitsOnCertificates ? habitsLine(l) : undefined} />
          <div className={sc.certSide}>
            <div className={u.stackSm}>
              <p className={u.eyebrowLearn}>{certificateFor(r).kind}</p>
              <h2 className={u.h2}>{certificateFor(r).title}</h2>
              <p className={u.small}>All six patients, every competency at {targetFor(id)}% or more.</p>
            </div>
            <dl className={sc.kv}>
              <dt>Awarded to</dt><dd>{l.nameOnCertificate}</dd>
              <dt>Issued</dt><dd>{certDate(i, lastVisitIn(l, id))}</dd>
              <dt><WithInfo label="Verification ID" info="Anyone can check that this certificate is genuine with this ID." /></dt><dd>{certId(id)}</dd>
              <dt>Shifts</dt><dd>On call for {r.name}</dd>
              <dt><WithInfo label="Clinical habits" info="Your activity index from Progress. Off by default: turn it on to show it on your certificates and e-portfolio." /></dt>
              <dd>{habitsLine(l)} · <button type="button" className={u.link} style={{ minHeight: 0, fontSize: 'inherit' }} onClick={() => setLearner((x) => ({ ...x, habitsOnCertificates: !x.habitsOnCertificates }))}>{l.habitsOnCertificates ? 'Hide from certificates' : 'Show on certificates'}</button></dd>
            </dl>
            <div className={u.actions}>
              <Button variant="learn"><Icon name="link" />Add to LinkedIn</Button>
              <Button variant="secondary"><Icon name="download" />Download PDF</Button>
            </div>
            <p className={u.cap}>{l.portfolioPublic ? 'Shown on your e-portfolio.' : 'In your e-portfolio, which is private until you share it.'}</p>
            <Button variant="link" onClick={() => { close(); go('oncall') }}>Open shifts</Button>
          </div>
        </div>
      </Modal>
    )
  } else if (modal === 'signout') {
    content = (
      <Modal title="Sign out" onClose={close}>
        <h2 className={u.h2}>Sign out of OnCall?</h2>
        <p className={u.small}>{l.paused ? `${honorific(PATIENTS[l.paused.id])} stays paused until you come back.` : 'Everything is saved.'}</p>
        <div className={u.actions}><Button variant="secondary" onClick={() => go('signin')}>Sign out</Button><Button variant="link" onClick={close}>Cancel</Button></div>
      </Modal>
    )
  }

  // Pop-ups about a rotation patient or rotation wear that rotation's colour, like the page behind them.
  const onShift = (id: string) => l.shift.patients.some((x) => x.id === id)
  const modalId = modal?.split(':')[1]
  const rotId: RotationId | null =
    (modal?.startsWith('paused-warning:') || modal?.startsWith('startover:') || modal?.startsWith('voice:')) && modalId && PATIENTS[modalId] && !onShift(modalId) ? PATIENTS[modalId].rotation
    : modal?.startsWith('switch:') && modalId ? (modalId as RotationId)
    : modal?.startsWith('cert:') && modalId ? (modalId as RotationId)
    : null
  const panelScope = (view.panelScope as string) ?? l.current
  const panelRot = ROTATIONS.some((r) => r.id === panelScope) ? (panelScope as RotationId) : null

  return (
    <>
      {content && <div style={{ display: 'contents', ...rotationVars(rotId) }}>{content}</div>}
      {panel != null && <div style={{ display: 'contents', ...rotationVars(panelRot) }}><CompetencyPanel index={panel} scope={(view.panelScope as string) ?? l.current} onClose={() => setView({ panel: null })} /></div>}
    </>
  )
}

/** Click a competency: score vs target, what it means, who to see again (with the nurse's reason), reading. */
function CompetencyPanel({ index, scope, onClose }: { index: number; scope: string; onClose: () => void }) {
  const { learner: l, go } = useApp()
  const c = COMPETENCIES[index]
  const isRot = ROTATIONS.some((r) => r.id === scope)
  const sc0 = isRot ? rotationScores(l, rotation(scope))[index] : combinedScores(l, scope)[index]
  const who = whoToSeeAgain(l, index, isRot ? scope : undefined, true).slice(0, 3)
  // 16 Nov: one rotation's panel compares with that rotation's target (Admin); everything combined keeps the default.
  const tgt = isRot ? targetFor(scope as RotationId) : TARGET
  const first = who[0] ? PATIENTS[who[0].id] : null
  const mats = materialsFor(rotation(isRot ? scope : l.current))
  // A reading tagged with this skill if there is one, else the old pick.
  const reading = mats.find((m) => m.skills?.includes(c.name)) ?? (index === 1 ? mats[2] : mats[0])
  const guide = guidanceFor(l, index, isRot ? scope : undefined)
  return (
    <SidePanel label={c.name} onClose={onClose}>
      <div className={u.stackSm}>
        <p className={u.eyebrow}>{isRot ? rotation(scope).name : 'Everything combined'}</p>
        <h2 className={u.h2}>{c.name}</h2>
        <p className={u.small}>{c.meaning}</p>
      </div>
      <div className={u.stackSm}>
        <div className={u.between}><span className={u.strong}>{sc0.score == null ? 'Not scored yet' : sc0.score + '%'}</span><span className={u.sub}>Target {tgt}%</span></div>
        {sc0.score != null && <ScoreBar score={sc0.score} label={c.name} />}
        <p className={u.cap}>{sc0.score == null ? 'No patient has tested this yet.' : sc0.score >= tgt ? 'At target.' : `${tgt - sc0.score}% to target.`} From {sc0.n} {sc0.n === 1 ? 'patient' : 'patients'}.</p>
      </div>
      {who.length > 0 && (
        <section className={u.stackSm}>
          <h3 className={u.h3}>Who to see again</h3>
          {first && (
            <div className={sc.nurseAsk}>
              <img src="nurse-avatar.png" alt="" className={sc.nurseFace} />
              <p className={u.small}>{honorific(first)} is pulling your {c.name.toLowerCase()} down. Seeing {pronoun(first)} again is a good next step.</p>
            </div>
          )}
          <ul className={u.stackSm}>
            {who.map((w) => (
              <li key={w.id} className={sc.whoRow}>
                <span className={sc.whoFace}><Portrait src={PATIENTS[w.id].portrait} name={PATIENTS[w.id].name} className="" /></span>
                <span className={sc.whoText}>{PATIENTS[w.id].name}<span className={u.cap}>{c.name}: {w.score}%</span></span>
                <Button variant="secondary" onClick={() => go('patient', w.id)} aria-label={`Visit ${PATIENTS[w.id].name}`}>Visit patient</Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {guide && (
        <section className={u.stackSm}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <h3 className={u.h3}>Your professor’s guidance</h3>
            <HearProfessor text={guide.explain} voice={l.voice} />
          </div>
          <SkillGuidance g={guide} />
        </section>
      )}
      <section className={u.stackSm}>
        <h3 className={u.h3}>Reading</h3>
        <button type="button" className={sc.matItem} onClick={() => go('library')}>
          <span className={sc.matKind}>{reading.kind}</span>
          <span className={sc.matTitle}>{reading.title}</span>
          <span className={sc.matNote}>{reading.note || 'From the Library.'}</span>
        </button>
      </section>
    </SidePanel>
  )
}
