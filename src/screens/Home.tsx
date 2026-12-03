// Home, built from OptC: rotation card with the top patient, competency map, rotation materials.
// 20 Nov (Samyak: "the rotations and shifts toggle is not needed anymore… replaced with the nurse"): no Rotations | Shifts
// switch in the header; the charge nurse's line holds that place. Shifts are the Shifts page in the side menu.
import { NURSE } from '../data/nurseLook'
import { useEffect } from 'react'
import { useApp, useView } from '../state/app'
import { Button, Icon, Portrait, Segmented, Tag } from '../components/basics'
import { HeroPatient, PhasePath } from '../components/Patient'
import { CompBars, Radar } from '../components/Radar'
import { RotationIcon } from '../components/RotationIcon'
import { lookOf, rotationVars } from '../data/rotationLook'
import { COMPETENCIES, PATIENTS, doneCount, honorific, nextPatient, phaseOf, phaseState, rotation, rotationScores, statusOf, targetFor, whoToSeeAgain } from '../data/catalog'
import { MATERIAL_ICONS, materialsFor, splitMaterials, wardLine } from '../data/content'
import { Frame } from './Frame'
import { MapInfo } from '../components/MapInfo'
import { WithInfo } from '../components/InfoTip'
import u from '../components/ui.module.css'
import sc from './screens.module.css'

/** An empty competency map: the six skills on the grid, no shape yet (11 Nov, Samyak's canvas comment). */
const EMPTY_MAP = COMPETENCIES.map(() => ({ score: null, n: 0 }))

export function Home() {
  const { learner: l, go, setView, start, view } = useApp()
  const [chart, setChart] = useView<'radar' | 'bars'>('homeChart', 'radar')
  const r = rotation(l.current)
  const done = doneCount(l, r)
  const phases = phaseState(l, r)
  const scores = rotationScores(l, r)

  // First visit: a new free learner is offered the trial once (11 Nov, the question moved here from the sign-up flow).
  // No second overlay after it (Samyak: "like a overlay to a second overlay?"): Home already leads with the first patient.
  // 20 Nov (Samyak: "we let the students be on a free version… remove that pop up that asks them to pay as soon as they get
  // in. That overlay should be used to welcome to the platform and show them around"). Every new account, any plan.
  useEffect(() => { if (l.firstVisit && !view.modal) setView({ modal: 'welcome' }) }, [l.firstVisit]) // eslint-disable-line react-hooks/exhaustive-deps

  const nowIdx = phases.findIndex((p) => !p.complete)
  // 3 Dec: four phases (Baseline · Guided · Supervised · Independent); free covers Baseline and Guided (i < 2).
  const steps = phases.map((p, i) => ({
    // Free plan (11 Nov): a locked phase isn't "now"; the lock says why.
    label: p.complete ? `${p.phase} ✓` : i === nowIdx && !(l.plan === 'free' && i >= 2) ? `${p.phase} · now` : p.phase,
    state: (p.complete ? 'done' : i === nowIdx ? 'now' : 'next') as 'done' | 'now' | 'next',
    filled: p.done,
    total: p.total,
    base: p.phase === 'Baseline',
    locked: l.plan === 'free' && i >= 2,
  }))

  const title = l.backAfterBreak ? `Welcome back, ${l.name}` : `Good afternoon, ${l.name}`

  return (
    <Frame page="home" title={title} subtitle={wardLine(l.backAfterBreak ? 'break' : Object.keys(l.attempts).length ? 'back' : 'first')}>
        <div style={{ display: 'contents', ...rotationVars(r.id) }}>
          <div className={sc.grid}>
            <section aria-labelledby="c-rot" className={[u.card, u.cardLearn, sc.rotCard].join(' ')}>
              <div className={[u.between, sc.homeHead].join(' ')}>
                <div className={sc.homeHeadText}>
                  <h2 id="c-rot" className={[u.h2Big, sc.titleIcon].join(' ')}><RotationIcon src={lookOf(r.id).image} name={r.name} size={36} />{r.name}</h2>
                  <p className={u.sub}>{done} of 6 patients finished</p>
                </div>
                <button type="button" className={u.link} onClick={() => go('rotations')}>Open rotation</button>
              </div>
              <div className={sc.homePath}>
                <PhasePath arrive slim steps={steps} summary={`Rotation path: ${steps.map((s) => s.label).join(', ')}. ${done} of 6 patients finished.`} />
                <span className={sc.homeCount} aria-hidden="true">{done} of 6</span>
              </div>
              {/* After Not now (11 Nov): the offer stays one quiet line under the path, where the locks are. */}
              {l.plan === 'free' && <p className={[u.cap, sc.freeLine].join(' ')}>Baseline and Guided are free. Supervised, Independent and shifts come with Premium. <button type="button" className={u.link} onClick={() => go('plans')}>See Premium</button></p>}
              {/* Called, not mounted as <TopCard />: it's declared inside Home, so as a component it got a new identity on
                  every render and remounted, replaying the patient's arrival whenever Radar/Bars changed (12 Nov fix). */}
              {TopCard()}
            </section>
            <section aria-labelledby="c-map" className={[u.card, sc.mapCard].join(' ')} data-tour="map">
              <div className={[u.between, sc.mapHead].join(' ')}>
                {/* 20 Nov (condense): the rotation-name label above the title went; the rotation card beside it names it. */}
                <div style={{ minWidth: 0 }}>
                  <h2 id="c-map" className={u.h2}><WithInfo label="Competency map" info={<MapInfo score="Your best visit with each patient here, averaged." target={`${targetFor(r.id)}% in every skill. Click one for details.`} />} /></h2>
                </div>
                <Segmented small tone="learn" label="Show competencies as" value={chart} onChange={setChart} options={[{ id: 'radar', label: 'Radar' }, { id: 'bars', label: 'Bars' }]} />
              </div>
              {done === 0
                ? <div className={sc.mapEmpty}>
                    {/* 20 Nov (Samyak: "this line of text makes the layout worse… it makes the radar so small"): the empty
                        radar is the same size as a filled one, and its note moved into the card's one caption line. */}
                    <div className={sc.mapSilhouette} aria-hidden="true"><Radar scores={EMPTY_MAP} ghost simple ink="var(--muted)" maxWidth={272} caption="" /></div>
                  </div>
                : <div className={sc.mapBody}>
                    {/* 12 Nov (Samyak: "the height of radars and bars widget remains the same"): one fixed box, the radar's
                        height; Bars fits its six rows into it, so the switch never stretches the patient card beside it. */}
                    {chart === 'radar'
                      ? <Radar target={targetFor(r.id)} scores={scores} simple epa maxWidth={272} onPick={(i) => setView({ panel: i, panelScope: r.id })} caption={`${r.name} competencies from ${done} patients`} animKey={chart} />
                      : <CompBars fit scores={scores} onPick={(i) => setView({ panel: i, panelScope: r.id })} />}
                  </div>}
              <p className={u.cap} style={{ textAlign: 'center' }}>{done === 0 ? `Your scores appear here after you see ${PATIENTS[r.patients[0]].name}.` : 'Click a skill for details.'}</p>
            </section>
          </div>
          <section aria-labelledby="c-mat" className={[u.card, u.cardTight].join(' ')} data-tour="reading">
            {/* 12 Nov (Samyak, /impeccable: "I don't like… a box inside of a box… for the phone… in a column of two"): on
                phones the materials are a two-by-two grid of plain tiles split by hairlines, and Open Library stays top right. */}
            <div className={[u.between, sc.matHead].join(' ')}>
              <div>
                <h2 id="c-mat" className={u.h3}>{r.name} materials</h2>
                <p className={u.sub}>Reading and grading guides for this rotation.</p>
              </div>
              <button type="button" className={u.link} onClick={() => go('library')}>Open Library</button>
            </div>
            <ul className={[sc.grid4, sc.matGrid].join(' ')} aria-label={`${r.name} materials`}>
              {splitMaterials(materialsFor(r)).study.map((m) => (
                <li key={m.title}><button type="button" className={sc.matItem} onClick={() => go('library')}>
                  <span className={sc.matKind}><Icon name={MATERIAL_ICONS[m.kind]} size={16} stroke={2} />{m.kind}</span>
                  <span className={sc.matTitle}>{m.title}</span>
                  <span className={sc.matNote}>{m.note}</span>
                </button></li>
              ))}
            </ul>
          </section>
        </div>
    </Frame>
  )

  function TopCard() {
    // Rotation finished: certificate earned, which puts the learner on call for it (13 Nov: no sign-off patient).
    if (done === 6 && l.certificates.includes(r.id)) {
      return (
        <div className={[u.soft, u.stackSm].join(' ')} data-tour="patient">
          <div className={u.row}><Tag tone="learn"><Icon name="check" size={12} stroke={3} />Certificate earned</Tag><Tag tone="perform">On call ✓</Tag></div>
          <h3 className={u.h2}>{`You're on call for ${r.name}.`}</h3>
          <p className={u.small}>{r.name} patients now join your shifts. Pick your next rotation whenever you’re ready; everything here is kept.</p>
          <div className={u.actions}>
            <Button variant="learn" onClick={() => { go('rotations'); setTimeout(() => setView({ rotTab: 'all' }), 30) }}>Choose your next rotation</Button>
            {/* 16 Nov (Samyak: "just opens the other tab inside dashboard instead of opening the shifts in the nav bar"). */}
            <Button variant="secondary" onClick={() => go('oncall')}>Open shifts</Button>
            <Button variant="secondary" onClick={() => setView({ modal: 'cert:' + r.id })}>See your certificate</Button>
          </div>
        </div>
      )
    }
    // All six done, below target.
    if (done === 6) {
      const low = scores.map((s, i) => ({ ...s, i })).filter((s) => s.score != null && s.score < targetFor(r.id))
      const atTarget = scores.filter((s) => s.score != null && s.score >= targetFor(r.id)).length
      // One patient per weak skill (no repeats), lowest skill first, shown as face cards like the debrief's "What's next".
      const picks: { id: string; skill: number; score: number; now: number }[] = []
      ;[...low].sort((a, b) => (a.score ?? 0) - (b.score ?? 0)).forEach((s) => {
        const w = whoToSeeAgain(l, s.i, r.id, true).find((x) => !picks.some((p) => p.id === x.id))
        if (w && picks.length < 2) picks.push({ id: w.id, skill: s.i, score: w.score, now: s.score ?? 0 })
      })
      return (
        <div className={[u.soft, u.stackSm].join(' ')} data-tour="patient">
          {/* Critique 10 Nov, Samyak: endings lead with what was achieved; one or two skills to bring up, not all of them. */}
          {/* 16 Nov (Samyak, /impeccable: "at a glance, it's hard for me to understand… why I need to see these patients
              again"): each card now leads with the reason, the skill and how far it is from the target, then the patient
              where it scored low and the button. One sentence above says what the cards are for, and how many skills are low in all
              when there are more than the two cards (16 Nov, Samyak: "Yes, fix the line"). The rest are listed under the cards. */}
          <h3 className={u.h2}>All six patients seen.</h3>
          <p className={u.small}>{atTarget} of {COMPETENCIES.length} skills at the {targetFor(r.id)}% target. {picks.length === 0 ? `${low.length} ${low.length === 1 ? 'skill' : 'skills'} to raise for your certificate.` : low.length > picks.length ? `${low.length} skills to raise. Start with your ${picks.length === 1 ? 'lowest' : 'two lowest'}.` : low.length === 1 ? 'One skill left: raise it to earn your certificate.' : 'Raise these two to earn your certificate.'}</p>
          {picks.length > 0 && (
            <div className={sc.nextPair}>
              {picks.map((k, n) => {
                const p = PATIENTS[k.id]
                const t = targetFor(r.id)
                return (
                  <div key={k.id} className={[sc.raise, n === 0 ? sc.raiseMain : '', sc.nextArrive].join(' ')} style={{ ['--i' as string]: n }}>
                    <div className={sc.raiseSkill}>
                      <span className={sc.raiseName}>{COMPETENCIES[k.skill].name}</span>
                      <span className={sc.raiseNum}><strong>{k.now}%</strong> of {t}%</span>
                    </div>
                    <span className={sc.raiseBar} role="img" aria-label={`${COMPETENCIES[k.skill].name}: ${k.now}%, target ${t}%`} style={{ ['--v' as string]: k.now + '%', ['--t' as string]: t + '%' }}><span /></span>
                    <div className={sc.raiseWho}>
                      <span className={sc.raiseFace}><Portrait src={p.portrait} name={p.name} /></span>
                      <span className={sc.nextText}>
                        <span className={sc.nextName}>{p.name}, {p.age}</span>
                        <span className={sc.nextNote}>Scored {k.score}% in {COMPETENCIES[k.skill].name.toLowerCase()}</span>
                      </span>
                    </div>
                    <Button variant={n === 0 ? 'learn' : 'secondary'} onClick={() => start(k.id)}>See {honorific(p)} again</Button>
                  </div>
                )
              })}
            </div>
          )}
          {/* 16 Nov (Samyak: "If this is just about gastroenterology cases, what's the point of sending them to progress?"):
              the other low skills, in one line under the cards. Each opens the same panel as that corner of the map beside:
              the skill, this rotation only, with the patients to see again. */}
          {low.length > picks.length && (() => {
            const rest = [...low].sort((a, b) => (a.score ?? 0) - (b.score ?? 0)).filter((s) => !picks.some((k) => k.skill === s.i))
            return (
              <p className={sc.raiseRest}>
                <span className={sc.raiseRestLabel}>Also below {targetFor(r.id)}%:</span>{' '}
                {rest.map((s, n) => (
                  <span key={s.i}>{n > 0 && <span aria-hidden="true"> · </span>}<span className={sc.raiseRestItem}><button type="button" className={u.link} onClick={() => setView({ panel: s.i, panelScope: r.id })}>{COMPETENCIES[s.i].name}</button> {s.score}%</span></span>
                ))}
              </p>
            )
          })()}
        </div>
      )
    }
    if (l.paused && PATIENTS[l.paused.id].role === 'rotation') {
      const p = PATIENTS[l.paused.id]
      const i = rotation(p.rotation).patients.indexOf(p.id)
      return (
        <HeroPatient arrive flat pt={p} title={`${p.name} is waiting.`} meta={<>{p.age} · {p.sex}<span className={sc.metaPhase}> · {phaseOf(i)}</span> · <span className={sc.metaN}>Patient {i + 1} of 6</span></>}
          line={<><strong>Paused</strong> at {l.paused.where}{l.attempts[p.id]?.length ? ` · ${l.attempts[p.id].length} visits` : ''}</>}
          actions={<><Button variant="learn" onClick={() => start(p.id)}>Resume<Icon name="arrow" size={18} /></Button><Button variant="secondary" onClick={() => go('patient', p.id)}>View patient</Button></>} />
      )
    }
    const nx = nextPatient(l)
    const premiumNext = r.patients.find((id) => statusOf(l, id) === 'premium')
    if (!nx && premiumNext) {
      const p = PATIENTS[premiumNext]
      return (
        // 11 Nov, Samyak: "asking for premium should be overlay… keep the design as it was. You can add the mentions of
        // premium, but when they click on it and try to do the case, it should be an overlay". The usual next-patient
        // card with one Premium mention; Meet opens the Premium overlay (UP1).
        <HeroPatient arrive flat pt={p} title={`Next: ${p.name}`} meta={<>{p.age} · {p.sex}<span className={sc.metaPhase}> · Supervised</span> · <span className={sc.metaN}>Patient {done + 1} of 6</span></>}
          line={`${NURSE.name} has ${honorific(p)} ready for you. Supervised patients are part of Premium.`}
          actions={<Button variant="learn" onClick={() => setView({ modal: 'upgrade:supervised' })}>Meet {p.name}<Icon name="arrow" size={18} /></Button>} />
      )
    }
    if (!nx) return null
    const p = PATIENTS[nx]
    const i = r.patients.indexOf(nx)
    return (
      <HeroPatient arrive flat pt={p} title={done === 0 ? `Meet ${p.name}.` : `Next: ${p.name}`} meta={<>{p.age} · {p.sex}<span className={sc.metaPhase}> · {phaseOf(i)}</span> · <span className={sc.metaN}>Patient {i + 1} of 6</span></>}
        line={l.backAfterBreak ? 'Pick up with your next patient whenever you’re ready.' : i === 0 && !l.attempts[p.id]?.length ? `${NURSE.name} has ${honorific(p)} ready for you. This first one is your baseline: no medical help, so we see where you start.` : `${NURSE.name} has ${honorific(p)} ready for you.`}
        actions={<><Button variant="learn" data-tour="meet" onClick={() => go('patient', p.id)}>Meet {p.name}<Icon name="arrow" size={18} /></Button></>} />
    )
  }
}
