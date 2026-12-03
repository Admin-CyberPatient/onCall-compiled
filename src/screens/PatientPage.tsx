// Patient page: each patient's permanent home. Every patient card links here.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useApp } from '../state/app'
import { Button, Icon, Portrait, Tag } from '../components/basics'
import { COMPETENCIES, PATIENTS, best, honorific, overall, phaseBefore, phaseOf, pronoun, rotation, statusOf, targetFor } from '../data/catalog'
import { phaseSize } from '../types'
import { Radar } from '../components/Radar'
import { Frame, useBackCrumb } from './Frame'
import { WithInfo } from '../components/InfoTip'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import pp from './patient.module.css'

const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function PatientPage({ id }: { id: string }) {
  const { learner: l, go, start, setView, view } = useApp()
  const p = PATIENTS[id]
  if (!p) return <Frame page="patient" title="Patient not found"><p className={u.empty}>We couldn’t find that patient. <button type="button" className={u.link} onClick={() => go('home')}>Go Home</button></p></Frame>

  const r = rotation(p.rotation)
  const isShift = p.role === 'pool'
  const idx = r.patients.indexOf(id)
  const phase = idx >= 0 ? phaseOf(idx) : null
  const st = statusOf(l, id)
  const attempts = l.attempts[id] ?? []
  const b = best(attempts)
  const bestOv = b ? overall(b.scores) : null
  const firstEver = Object.keys(l.attempts).length === 0 && !l.paused

  const back = useBackCrumb(isShift ? { label: 'Shifts', page: 'oncall' } : { label: r.name, page: 'rotations' })
  const crumbs = [back.crumb, { label: p.name }]
  const eyebrow = isShift ? p.setting : `${r.name} · ${phase} · Patient ${idx + 1} of 6`

  // 10 Nov, Samyak: "a bigger, more eye-catching CTA", then "I don't want two CTAs for the same thing; the main CTA at the
  // bottom, on the phone too": one main action per patient page, large, in a bar pinned to the bottom of the screen
  // (above the phone's bottom bar). The cards above explain; only the bar acts.
  const gapToTarget = bestOv != null ? targetFor(r.id) - bestOv : 0
  const canStartOver = st === 'paused' && !!l.paused && (phase === 'Guided' || phase === 'Supervised')
  const mainAction = st === 'paused' && l.paused ? { label: 'Resume', variant: 'learn' as const, title: `Paused at ${l.paused.where}`, meta: l.paused.closedTab ? 'You closed the page mid-visit, so your place is saved at the last step.' : 'Your professor will catch you up before you go back in.', paused: true }
    : st === 'seen' && !isShift ? { label: `See ${honorific(p)} again`, variant: 'learn' as const, title: 'Practise again', meta: 'Your professor shows you where to go next, with no hints. Only your best score counts.' }
    // 10 Nov, Samyak: "Start" wasn't explanatory enough for a new patient; the button says who you're about to see.
    : st === 'new' ? { label: isShift ? `See ${honorific(p)}` : `Meet ${honorific(p)}`, variant: (isShift ? 'perform' : 'learn') as 'perform' | 'learn', title: isShift ? 'Shift patient' : 'First visit', meta: isShift ? 'Counts toward this week’s goal' : `${phase} · Patient ${idx + 1} of 6` }
    : null

  // 11 Nov distill: what kind of visit this is, as two or three facts instead of sentences.
  // 24 Nov (Samyak: "technical help seems very vague… it could be more visual", then, on the first checklist: "what does
  // screen mean to them? They haven't seen the UI… medicine just sounds like medication… a person who has no idea what
  // this is about will never understand what tries at each step mean, and then three dots and the number three").
  // Three plain statements, each with one line under it that says what it means, written for someone who has never
  // opened a visit: where the professor's help stops, whether there are hints, and what happens when you're wrong.
  // No "technical", "medical", "screen", "step" or "tries" on their own, and no fact that needs a tooltip.
  type Rule = { icon: 'check' | 'close' | 'restart'; on: boolean; title: string; sub: string }
  const wayOn: Rule = { icon: 'check', on: true, title: 'Your professor shows you where to go next', sub: 'From the history to the exam, tests, treatment and your note.' }
  const noHints = (sub: string): Rule => ({ icon: 'close', on: false, title: 'No hints about what to ask, examine or prescribe', sub })
  const again = (n: number): Rule => n > 1
    ? { icon: 'restart', on: true, title: `${n === 3 ? 'Three' : 'Two'} tries when you get something wrong`, sub: `After the ${n === 3 ? 'third' : 'second'}, your professor shows you the correct answer and you carry on.` }
    : { icon: 'close', on: false, title: 'One try at each answer', sub: 'Your first answer is the one that counts.' }
  const rules: Rule[] | null =
    isShift ? [{ icon: 'close', on: false, title: 'No help from your professor', sub: 'You find your own way and make every decision.' }, again(1), { icon: 'close', on: false, title: 'No replays', sub: 'Shift patients are seen once.' }]
    // 3 Dec: Baseline is its own phase (patient 1). Help with how OnCall works only; no medical help and no retries, so the
    // score shows what the learner already knows about this rotation.
    : phase === 'Baseline' ? [{ icon: 'check', on: true, title: 'Your professor shows you how OnCall works', sub: 'Where things are and what to click, the first time you see each kind of page.' }, noHints(`This is your baseline: your professor wants to see what you already know about ${r.name}.`), { icon: 'close', on: false, title: 'One try at each answer', sub: 'No retries here, so your score shows where you start.' }]
    : phase === 'Guided' ? [wayOn, { icon: 'check', on: true, title: 'Hints about what to ask, examine or prescribe', sub: 'Your professor steps in when you need one.' }, again(3)]
    : phase === 'Supervised' ? [wayOn, noHints('From here the decisions are yours.'), again(2)]
    : phase === 'Independent' ? [{ icon: 'close', on: false, title: 'No help from your professor', sub: 'You find your own way and make every decision.' }, again(1)]
    : null
  const visitName = isShift ? 'Shift visit' : `${phase} visit`
  // 11 Nov, Samyak: the voice is chosen in an overlay after the main button, the first time only.
  const go1 = () => (firstEver ? setView({ modal: 'voice:' + id }) : start(id))
  const words = pronoun(p) === 'him' ? 'his' : pronoun(p) === 'her' ? 'her' : 'their'
  // 11 Nov, visit history (Samyak: "what if they have a lot of different visits?", then "I don't like the empty space on
  // the left… you don't have to click a lot… a modular solution that can hold a lot of visits"). The summary (map, best
  // score, what to work on) sits in two balanced columns; under it, full width, the trend line of every visit and the
  // visits five at a time. Tap a point on the line to jump to that visit's row; Newer / Older page through the rest.
  // The card is the same height at 6 visits or 60.
  const PER = 5
  const rows = attempts.map((a, i) => ({ a, i, ov: overall(a.scores), prev: i > 0 ? overall(attempts[i - 1].scores) : null })).reverse()
  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const sel = typeof view.ppVisitSel === 'number' && attempts[view.ppVisitSel] ? (view.ppVisitSel as number) : null
  const pageOf = (i: number) => Math.floor((attempts.length - 1 - i) / PER)
  const page = Math.min(pages - 1, Math.max(0, typeof view.ppVisitPage === 'number' ? (view.ppVisitPage as number) : sel != null ? pageOf(sel) : 0))
  const shown = rows.slice(page * PER, page * PER + PER)
  const vName = (i: number) => (i === 0 ? 'First visit' : `Visit ${i + 1}`)
  const debrief = (i: number) => { setView({ dbVisit: { id, i }, dbSkill: 'all' }); go('debrief', id) }
  const visitRow = ({ a, i, ov, prev }: (typeof rows)[number]) => (
    <li key={i} className={[pp.visitRow, sel === i ? pp.visitSel : ''].join(' ')} aria-current={sel === i ? 'true' : undefined}>
      <span className={pp.visitWhen}><strong>{vName(i)}</strong><span className={u.cap}>{fmtDate(a.date)}</span></span>
      <span className={pp.visitScore}>
        {a === b && attempts.length > 1 && <Tag tone="learn">Best</Tag>}
        {prev != null && <span className={[pp.delta, ov > prev ? pp.up : ''].join(' ')} aria-label={ov === prev ? 'same as the visit before' : `${Math.abs(ov - prev)} ${ov > prev ? 'up' : 'down'} on the visit before`}>{ov > prev ? '+' : ov < prev ? '−' : '±'}{Math.abs(ov - prev)}</span>}
        <strong className={pp.visitPct}>{ov}%</strong>
      </span>
      <Button variant="secondary" size="sm" aria-label={`Debrief, ${i === 0 ? 'first visit' : `visit ${i + 1}`}`} onClick={() => debrief(i)}>Debrief</Button>
    </li>
  )
  const first = page * PER, last = Math.min(rows.length, first + PER)
  const tested = b ? b.scores.map((v, i) => [v, i] as const).filter((x): x is readonly [number, number] => x[0] != null) : []
  const [lowScore, low] = tested.length ? tested.reduce((m, x) => (x[0] < m[0] ? x : m), tested[0]) : [0, 0]

  return (
    <Frame page="patient" rotationId={isShift ? null : p.rotation} nav={back.nav} crumbs={crumbs} title={`${p.name}, ${p.age}`} titleHidden>
      {/* 11 Nov (Samyak: "I want the photo and the name and the age to be close together"): the name and age sit beside
          the face, with where the patient belongs above them; the page heading is kept for screen readers only. */}
      <section className={[u.card, pp.head].join(' ')} data-tour="ppheader" aria-label="On arrival">
        <span className={[sc.ppImg, pp.img].join(' ')}><Portrait src={p.portrait} name={p.name} className="" /></span>
        <div className={pp.about}>
          <div className={pp.who} aria-hidden="true">
            <span className={isShift ? pp.whereOnCall : pp.where}>{eyebrow}</span>
            <span className={pp.name}>{p.name}<span className={pp.age}>, {p.age}</span></span>
          </div>
          <figure className={pp.say}>
            <figcaption className={u.cap}>In {words} words</figcaption>
            <blockquote className={pp.quote}>“{p.complaint}”</blockquote>
          </figure>
          <dl className={pp.facts}>
            <div><dt>Sex</dt><dd>{p.sex}</dd></div>
            {!isShift && <div><dt>Presentation</dt><dd>{p.presentation}</dd></div>}
            {p.setting && <div><dt>Setting</dt><dd>{p.setting}</dd></div>}
          </dl>
        </div>
      </section>

      {st === 'premium' && (
        <section className={[u.card, pp.visit].join(' ')} aria-label="Premium">
          <div className={pp.visitHead}>
            <h2 className={u.h3}>{phase} patients are part of Premium</h2>
            <Tag tone="neutral"><Icon name="lock" size={12} />Premium</Tag>
          </div>
          <div className={u.actions}><Button variant="learn" onClick={() => setView({ modal: 'upgrade:supervised' })}>Meet {p.name} with Premium</Button><Button variant="secondary" onClick={() => go('plans')}>Compare plans</Button></div>
        </section>
      )}
      {st === 'locked' && (
        <section className={[u.card, pp.visit].join(' ')} aria-label="Locked">
          <div className={pp.visitHead}>
            <h2 className={u.h3}>{(() => { const before = phase ? phaseBefore(phase) : null; return before && phaseSize(before) > 1 ? `Opens after both ${before} patients` : `Opens after the ${before ?? 'Baseline'} patient` })()}</h2>
            <Tag tone="neutral"><Icon name="lock" size={12} />Locked</Tag>
          </div>
          <div className={u.actions}><Button variant="secondary" onClick={() => go('rotations')}>Back to {r.name}</Button></div>
        </section>
      )}

      {/* What kind of visit this is: before a first visit. */}
      {rules && st !== 'paused' && st === 'new' && (
        <section className={[u.card, pp.visit, isShift ? u.cardPerform : ''].join(' ')} data-tour="ppstart" aria-labelledby="pp-visit">
          <div className={pp.visitHead}>
            <h2 id="pp-visit" className={u.h3}>{visitName}</h2>
          </div>
          <ul className={pp.rules}>
            {rules.map((x) => (
              <li key={x.title} className={x.on ? undefined : pp.ruleOff}>
                <span className={pp.ruleIcon} aria-hidden="true"><Icon name={x.icon} size={16} /></span>
                <span className={pp.ruleText}><strong>{x.title}</strong><span>{x.sub}</span></span>
              </li>
            ))}
          </ul>
          {phase === 'Guided' && st === 'new' && (
            <button type="button" className={pp.read} onClick={() => go('library')}>
              <span className={pp.readText}><span className={u.cap}>Optional reading · no spoilers</span><span className={pp.readTitle}>Approach to {(p.presentation ?? '').toLowerCase()}</span></span>
              <Icon name="chevron" size={16} />
            </button>
          )}
        </section>
      )}

      {/* After a visit: one card with this patient's map, the best score, what to work on, and every visit. */}
      {attempts.length > 0 && b && bestOv != null ? (
        <section className={[u.card, pp.done].join(' ')} data-tour="ppvisits" aria-labelledby="pp-done">
          <h2 id="pp-done" className={u.h3}>{attempts.length > 1 ? 'Your visits' : 'Your visit'}</h2>
          <div className={pp.doneBody}>
            <div className={pp.map}>
              <Radar target={targetFor(r.id)} scores={b.scores.map((s) => ({ score: s, n: 2 }))} simple ink={isShift ? 'var(--perform)' : 'var(--learn)'} maxWidth={250} caption={`${p.name}: competency scores from your best visit`} />
            </div>
            <div className={pp.side}>
              <div className={pp.best}>
                <span className={[sc.paNum, isShift ? pp.numShift : ''].join(' ')}>{bestOv}<span className={sc.paPct}>%</span></span>
                <span className={pp.bestText}>
                  <span className={sc.paWhat}><WithInfo label={attempts.length > 1 ? 'Your best' : 'Your score'} info="Your highest overall score with this patient. A lower score on a replay never pulls it down. The map shows that visit." /></span>
                  <span className={[sc.paBar, isShift ? pp.barShift : ''].join(' ')} aria-hidden="true"><span style={{ width: `${bestOv}%` }} /><i style={{ left: `${targetFor(r.id)}%` }} /></span>
                  <span className={u.cap}>{gapToTarget > 0 ? `${gapToTarget} to the ${targetFor(r.id)}% target` : `At or above the ${targetFor(r.id)}% target`}</span>
                </span>
              </div>
              {!isShift && tested.length > 0 && lowScore < targetFor(r.id) && (
                <p className={pp.focus}><span className={u.cap}>Work on next</span><strong>{COMPETENCIES[low].name}</strong><span className={pp.focusPct}>{lowScore}%</span></p>
              )}
              {isShift && <p className={u.cap}>Shift patients are seen once.{bestOv < 75 ? ` ${honorific(p)} comes back around 8 Dec, and a better score then replaces this one.` : ''}</p>}
            </div>
          </div>
          <div className={pp.every} aria-labelledby={attempts.length > 1 ? 'pp-every' : 'pp-done'}>
            {attempts.length > 1 && (
              <div className={pp.everyHead}>
                <h3 id="pp-every" className={pp.everyTitle}>{attempts.length} visits</h3>
                <span className={u.cap}>since {fmtDate(attempts[0].date)}</span>
              </div>
            )}
            {attempts.length >= 3 && (
              <Trend target={targetFor(r.id)} scores={attempts.map((a) => overall(a.scores))} dates={attempts.map((a) => fmtDate(a.date))} bestAt={attempts.indexOf(b)} sel={sel} shift={isShift}
                onPick={(i) => setView({ ppVisitSel: i, ppVisitPage: pageOf(i) })} />
            )}
            <ul className={pp.visits}>{shown.map(visitRow)}</ul>
            {pages > 1 && (
              <nav className={pp.pager} aria-label="More visits">
                <span className={u.cap}>{vName(rows[first].i)} to {vName(rows[last - 1].i).toLowerCase()} · {attempts.length} in all</span>
                <span className={pp.pagerBtns}>
                  <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setView({ ppVisitPage: page - 1, ppVisitSel: null })}>Newer</Button>
                  <Button variant="secondary" size="sm" disabled={page === pages - 1} onClick={() => setView({ ppVisitPage: page + 1, ppVisitSel: null })}>Older</Button>
                </span>
              </nav>
            )}
          </div>
        </section>
      ) : (st === 'new' || st === 'paused') && (
        /* 11 Nov distill: before a finished visit, one quiet card with the empty map, not two empty cards. */
        <section className={[u.card, pp.later].join(' ')} aria-labelledby="pp-later">
          <svg className={pp.laterMap} viewBox="-50 -50 100 100" aria-hidden="true">{[1, 0.66, 0.33].map((k) => <polygon key={k} points={COMPETENCIES.map((_, i) => { const a = (Math.PI * 2 * i) / COMPETENCIES.length - Math.PI / 2; return `${(Math.cos(a) * 44 * k).toFixed(1)},${(Math.sin(a) * 44 * k).toFixed(1)}` }).join(' ')} />)}</svg>
          <div className={pp.laterText}>
            <h2 id="pp-later" className={u.h3}>After your visit</h2>
            <p className={u.small}>Your score on each skill {honorific(p)} tests, and a debrief, appear here.</p>
          </div>
        </section>
      )}

      {mainAction && (
        <div className={sc.ctaBar} data-cta-bar data-tour={'paused' in mainAction ? 'ppstart' : undefined}>
          <div className={sc.ctaText}>
            <strong className={[sc.ctaTitle, 'paused' in mainAction ? sc.ctaTitleKeep : ''].join(' ')}>{'paused' in mainAction && <Tag tone="paused">Paused</Tag>}{mainAction.title}</strong>
            <span className={u.cap}>{mainAction.meta}</span>
          </div>
          <div className={sc.ctaBtns}>
            {canStartOver && <Button variant="secondary" size="lg" onClick={() => setView({ modal: 'startover:' + id })}><Icon name="restart" size={18} />Start over</Button>}
            <Button variant={mainAction.variant} size="lg" onClick={go1} data-tour="ppgo"><Icon name="play" size={18} />{mainAction.label}</Button>
          </div>
        </div>
      )}
    </Frame>
  )
}
// Every overall score with this patient, oldest to newest, against the target. Drawn at its real width, so the points and
// labels stay the same size on a phone and a desktop. Each point is a button: it picks that visit in the list below.
function Trend({ target: TARGET, scores, dates, bestAt, sel, shift, onPick }: { target: number; scores: number[]; dates: string[]; bestAt: number; sel: number | null; shift: boolean; onPick: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(600)
  // Measured before the first paint (phone pass, 12 Nov), so a phone never sees one frame at 600px.
  useLayoutEffect(() => { if (ref.current) setW(Math.max(200, Math.round(ref.current.getBoundingClientRect().width))) }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(Math.max(200, Math.round(el.getBoundingClientRect().width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const H = 104, padX = 14, padY = 16, lo = Math.min(40, ...scores), hi = 100
  const x = (i: number) => padX + (scores.length === 1 ? 0 : (i * (W - padX * 2)) / (scores.length - 1))
  const y = (v: number) => padY + ((hi - v) * (H - padY * 2)) / (hi - lo)
  const line = scores.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const tip = sel ?? bestAt
  return (
    <figure className={[pp.trend, shift ? pp.trendShift : ''].join(' ')}>
      <div ref={ref} className={pp.trendPlot} style={{ height: H }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Overall score on each visit, oldest first: ${scores.join('%, ')}%. Target ${TARGET}%.`}>
          <line className={pp.trendTarget} x1={padX} x2={W - padX} y1={y(TARGET)} y2={y(TARGET)} />
          <polyline className={pp.trendLine} points={line} />
          {scores.map((v, i) => <circle key={i} className={i === bestAt ? pp.trendBest : pp.trendDot} cx={x(i)} cy={y(v)} r={i === bestAt || i === sel ? 5.5 : 4} />)}
          {sel != null && <circle className={pp.trendRing} cx={x(sel)} cy={y(scores[sel])} r={10} />}
        </svg>
        <span className={pp.trendTargetText} style={{ top: y(TARGET) - 18 }}>{TARGET}% target</span>
        <span className={pp.trendTip} style={{ left: Math.min(W - 60, Math.max(36, x(tip))), top: y(scores[tip]) + 10 }}>{tip === bestAt && sel == null ? 'Best ' : ''}{scores[tip]}%</span>
        {scores.map((v, i) => (
          <button key={i} type="button" className={pp.trendHit} style={{ left: x(i), top: y(v) }} aria-label={`${i === 0 ? 'First visit' : `Visit ${i + 1}`}, ${dates[i]}, ${v}%`} aria-pressed={sel === i} onClick={() => onPick(i)} />
        ))}
      </div>
      <figcaption className={pp.trendAxis}><span>{dates[0]}</span><span>Tap a point to find that visit</span><span>{dates[dates.length - 1]}</span></figcaption>
    </figure>
  )
}
