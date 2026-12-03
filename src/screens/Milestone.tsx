// Milestone overlays, shown over the debrief right after a visit. Distilled and clarified 11 Nov (Samyak:
// "clarify and distill the milestone overlays… redesign how the badges look… what the best call to action should be").
// One pattern for all of them: a badge, one headline, one line, then one main button. The second button is always
// "Read your debrief" (the debrief is right underneath and comes before anything else), except on the certificate.
// Badge: the rotation's own image in a disc of its colour with a check seal (navy for On call). It replaces the tilted
// rubber stamp. Phase milestones add a four-step track: Baseline, Guided, Supervised, Independent (3 Dec).
import { useState } from 'react'
import { useApp } from '../state/app'
import { Button, Icon, Modal } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import { Certificate, certDate, certId } from '../components/Certificate'
import { COMPETENCIES, PATIENTS, honorific, lastVisitIn, phaseIds, phaseState, rotation, rotationScores, targetFor } from '../data/catalog'
import { certificateFor } from '../data/content'
import { PHASES } from '../types'
import { lookOf, rotationVars } from '../data/rotationLook'
import m from './milestone.module.css'

const NEXT_LINE: Record<string, string> = {
  Guided: 'your professor helps with the medicine, with three tries at each answer',
  Supervised: 'less help, no hints and two tries at each answer',
  Independent: 'on your own, with one try at each answer',
}

function Badge({ rotationId, tone = 'learn', seal = true }: { rotationId: string; tone?: 'learn' | 'perform' | 'quiet'; seal?: boolean }) {
  const r = rotation(rotationId)
  return (
    <span className={[m.badge, m[tone]].join(' ')} aria-hidden="true">
      <span className={m.disc}><RotationIcon src={lookOf(r.id).image} name={r.name} size={60} /></span>
      {/* 12 Nov: the rim draws itself round, then the seal stamps on and its tick writes in. */}
      <svg className={m.ring} viewBox="0 0 104 104"><circle cx="52" cy="52" r="50.5" pathLength={1} /></svg>
      {seal && <span className={m.seal}><Icon name="check" size={16} stroke={3} /></span>}
    </span>
  )
}

function Track({ done }: { done: number }) {
  // 12 Nov: done phases fill in turn, the one just finished last with a pop; the phase it opens gets a ring that pulses.
  return (
    <ol className={m.track} aria-label="Phases">
      {PHASES.map((ph, i) => (
        <li key={ph} className={[i < done ? m.tDone : m.tNext, i === done - 1 ? m.tJust : '', i === done ? m.tOpen : ''].join(' ')} style={{ ['--n' as string]: i }}>
          <span className={m.tDot}>{i < done && <Icon name="check" size={12} stroke={3} />}</span>
          {ph}<span className={m.sr}>{i < done ? ', done' : ', next'}</span>
        </li>
      ))}
    </ol>
  )
}

function Shell({ title, onClose, children, actions }: { title: string; onClose: () => void; children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <Modal labelledBy="ms-h" title={title} onClose={onClose}>
      <div className={m.body}>
        {children}
        <div className={m.actions}>{actions}</div>
      </div>
    </Modal>
  )
}

export function Milestone({ kind, rotationId, onClose }: { kind: string; rotationId: string; onClose: () => void }) {
  const { learner: l, go, setView, setLearner } = useApp()
  const r = rotation(rotationId)
  const [step, setStep] = useState<'name' | 'cert'>('name')
  const [name, setName] = useState(l.nameOnCertificate)
  const [copied, setCopied] = useState(false)
  // 3 Dec: phases are 1 · 1 · 2 · 2 patients, so count finished phases rather than pairs.
  const phasesDone = Math.max(1, phaseState(l, r).filter((x) => x.complete).length)
  const read = <Button variant="secondary" className={m.wide} onClick={onClose}>Read your debrief</Button>

  if (kind === 'phase' || kind === 'free-guided') {
    const ph = PHASES[phasesDone - 1]
    const nextPh = PHASES[phasesDone]
    const nextPt = nextPh ? PATIENTS[phaseIds(r, nextPh)[0]] : PATIENTS[r.patients[0]]
    const free = kind === 'free-guided'
    return (
      <Shell title={`${r.name}: ${ph} finished`} onClose={onClose} actions={free
        ? <><Button variant="learn" className={m.wide} onClick={() => setView({ milestone: null, modal: 'upgrade:supervised' })}>Meet {honorific(nextPt)} with Premium</Button>{read}</>
        : <Button variant="learn" className={m.wide} onClick={onClose}>Read your debrief</Button>}>
        <Badge rotationId={r.id} />
        <h2 id="ms-h" className={m.h}>{ph} finished</h2>
        <Track done={phasesDone} />
        {nextPh && <p className={m.line}>Next is {nextPh}: {NEXT_LINE[nextPh]}{free ? ', with a certificate at the end. It’s part of Premium.' : `, starting with ${nextPt.name}.`}</p>}
      </Shell>
    )
  }

  if (kind === 'below') {
    // Achievement first, then the skills that stand between the learner and the certificate.
    const all = rotationScores(l, r)
    const low = all.map((s, i) => ({ ...s, i })).filter((s) => s.score != null && s.score < targetFor(r.id)).sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    const first = low[0]
    return (
      <Shell title="All six patients seen" onClose={onClose} actions={<>
        {first && <Button variant="learn" className={m.wide} onClick={() => setView({ milestone: null, panel: first.i, panelScope: r.id })}>Start with {COMPETENCIES[first.i].name.toLowerCase()}</Button>}
        {read}
      </>}>
        <Badge rotationId={r.id} seal={false} />
        <h2 id="ms-h" className={m.h}>All six patients seen</h2>
        <p className={m.line}>Your {r.name} certificate needs every skill at {targetFor(r.id)}%. {low.length === 1 ? 'One is' : `${low.length} are`} still under:</p>
        <ul className={m.skills}>
          {low.map((s, k) => (
            <li key={s.i} style={{ ['--k' as string]: k, ['--v' as string]: `${s.score}%`, ['--t' as string]: `${targetFor(r.id)}%` }}>
              <span>{COMPETENCIES[s.i].name}</span>
              <span className={m.mini} aria-hidden="true"><span className={m.miniFill} /><span className={m.miniTarget} /></span>
              <span className={m.num}>{s.score}%</span>
            </li>
          ))}
        </ul>
      </Shell>
    )
  }

  // Certificate: the one full-screen moment. Step 1 confirms the name; step 2 shows it with the share actions.
  return (
    <Modal labelledBy="ms-h" title={`${r.name} certificate`} size="full" onClose={onClose}>
      {step === 'name' ? (
        <div className={m.certName}>
          <Badge rotationId={r.id} />
          <h2 id="ms-h" className={m.hBig}>You’ve earned your {r.name} certificate</h2>
          <p className={m.line}>All six patients seen, every skill at {targetFor(r.id)}% or more. Check your name before it’s printed.</p>
          <label className={m.field}>Name on the certificate
            <input className={m.input} value={name} onChange={(e) => setName(e.target.value)} />
            <span className={m.help}>You can change it later in Settings.</span>
          </label>
          <Button variant="learn" className={m.wide} disabled={!name.trim()} onClick={() => { setLearner((x) => ({ ...x, nameOnCertificate: name.trim() })); setStep('cert') }}>Show my certificate</Button>
        </div>
      ) : (
        <div className={m.certShow}>
          <h2 id="ms-h" className={m.sr}>Your {r.name} certificate</h2>
          <div className={m.print} style={rotationVars(r.id)}><Certificate rotationName={r.name} wording={certificateFor(r)} icon={lookOf(r.id).image} name={name} date={certDate(Math.max(0, l.certificates.indexOf(r.id)), lastVisitIn(l, r.id))} verifyId={certId(r.id)} target={targetFor(r.id)} onCall /></div>
          <p className={m.line}>It’s in your e-portfolio, private until you share it.</p>
          <div className={m.share}>
            <Button variant="learn"><Icon name="link" />Add to LinkedIn</Button>
            <Button variant="secondary" onClick={() => setCopied(true)}><Icon name={copied ? 'check' : 'link'} />{copied ? 'Link copied' : 'Copy link'}</Button>
            <Button variant="secondary"><Icon name="download" />Download PDF</Button>
          </div>
          {/* 13 Nov (Samyak): no sign-off patient. The certificate itself puts the learner on call for the rotation. */}
          <p className={m.next}>{l.certificates.length <= 1 ? <>Shifts are open: you’re on call for {r.name}.</> : <>You’re on call for {r.name}: its patients join your shifts.</>} <button type="button" className={m.link} onClick={() => go('oncall')}>Open shifts</button> · <button type="button" className={m.link} onClick={onClose}>Back to your debrief</button></p>
        </div>
      )}
    </Modal>
  )
}
