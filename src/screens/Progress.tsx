// Progress, distilled 11 Nov 2026; split from Portfolio 18 Nov (Samyak: "progress is more about how you're doing
// currently, or how you're improving… portfolio is about information about your whole account").
// Skills: the map card (the radar, and every skill against the target beside it; the controls read as one sentence),
// then Better with each visit (the score at each visit number). Visit history: every visit by month. Habits: clinical
// habits. Certificates, account totals and the e-portfolio's sharing moved to Portfolio. The AI prompt band is gone
// (18 Nov, Samyak: "remove the AI stuff from here for now").
import { useEffect, useRef, useState } from 'react'
import { useApp, useView } from '../state/app'
import { Button, Icon, Portrait, Segmented, Tabs, Tag } from '../components/basics'
import { Radar, type CompScore } from '../components/Radar'
import { COMPETENCIES, PATIENTS, ROTATIONS, TARGET, best, combinedScores, overall, rotation } from '../data/catalog'
import { HabitStat, HabitsChart } from '../components/HabitsChart'
import { activityIndex, dailyHours, fmtHours, habitWord, historyHours, weeklyTarget } from '../data/activity'
import { byVisitNumber } from '../data/visitStats'
import { ProgressionChart, ord } from '../components/VisitCharts'
import { MapInfo } from '../components/MapInfo'
import { WithInfo } from '../components/InfoTip'
import { Frame } from './Frame'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import pg from './progress.module.css'

/** The empty map's example shape (not anyone's scores). */
const SILHOUETTE: CompScore[] = [72, 58, 64, 46, 54, 40].map((score) => ({ score, n: 2 }))

export function Progress() {
  const { learner: l, setView } = useApp()
  const [tab, setTab] = useView<'skills' | 'patients' | 'habits' | 'activity'>('pgTab', 'skills')
  const [show, setShow] = useView<string>('pgShow', 'all')
  const [compare, setCompare] = useView<'start' | 'date' | 'none'>('pgCompare', 'start')
  const [filter, setFilter] = useView<string>('pgFilter', 'all')
  const [hot, setHot] = useState<number | null>(null)
  const free = l.plan === 'free'
  const scores = combinedScores(l, show)
  const seenRots = ROTATIONS.filter((r) => r.patients.some((x) => l.attempts[x]?.length))
  const totalSeen = Object.keys(l.attempts).length

  // "Where you started": every rotation's Baseline (patient 1) first attempt, averaged. "A date": illustrative month-ago shape.
  const startShape = (() => {
    const firsts = seenRots.map((r) => l.attempts[r.patients[0]]?.[0]?.scores).filter(Boolean) as (number | null)[][]
    if (!firsts.length) return null
    return COMPETENCIES.map((_, i) => { const v = firsts.map((f) => f[i]).filter((x): x is number => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null })
  })()
  const dateShape = startShape ? startShape.map((v, i) => (v == null ? null : Math.round((v + (scores[i].score ?? v)) / 2))) : null
  const compareShape = compare === 'none' ? null : free ? startShape : compare === 'start' ? startShape : dateShape

  // Play: the shape grows from where you started to now.
  const [frame, setFrame] = useState<number | null>(null)
  const timer = useRef<number | null>(null)
  useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])
  const play = () => {
    if (free) { setView({ modal: 'upgrade:progress' }); return }
    setFrame(0)
    let f = 0
    timer.current = window.setInterval(() => { f += 1; if (f > 5) { clearInterval(timer.current!); setFrame(null) } else setFrame(f) }, 450)
  }
  const shown: CompScore[] = frame != null && startShape
    ? scores.map((s, i) => ({ score: s.score == null ? null : Math.round((startShape[i] ?? s.score) + ((s.score - (startShape[i] ?? s.score)) * frame) / 5), n: s.n }))
    : scores

  const empty = scores.every((s) => s.score == null)
  const atTarget = scores.filter((s) => s.score != null && s.score >= TARGET).length
  const gains = startShape ? scores.map((s, i) => ({ i, g: s.score != null && startShape[i] != null ? s.score - (startShape[i] as number) : -99 })).sort((a, b) => b.g - a.g) : []
  // Positive by default (rules §10), without the points: name the skill that has grown most.
  const headline = totalSeen < 2 ? 'Early days. Your map fills in with every patient.' : gains[0] && gains[0].g > 0 ? `${COMPETENCIES[gains[0].i].name} has grown the most since you started.` : 'Your six skills, everything combined.'
  const canPlay = !!startShape && scores.some((s, i) => s.score != null && startShape[i] != null && s.score !== startShape[i])
  const showWord = show === 'all' ? 'all your patients' : show === 'rotations' ? 'rotation patients' : show === 'shifts' ? 'shift patients' : `${ROTATIONS.find((r) => r.id === show)?.name ?? ''} patients`

  return (
    <Frame page="progress" rotationId={null} title="Progress">
      <Tabs label="Progress" value={tab === 'activity' ? 'habits' : tab} onChange={setTab} tabs={[{ id: 'skills', label: 'Skills' }, { id: 'patients', label: 'Visit history' }, { id: 'habits', label: 'Habits' }]} />
      {tab === 'skills' && (<>
        <p className={pg.leadLine} role="status">{headline}</p>
        <section className={[u.card, pg.map].join(' ')} aria-labelledby="pg-map" data-tour="map">
          <div className={pg.mapHead}>
            <h2 id="pg-map" className={u.h3}><WithInfo label="Competency map" info={<MapInfo score="Your best visit with each patient, averaged." target={`${TARGET}%, the ring on the map.`} />} /></h2>
            {/* The controls read as one sentence (11 Nov): what's on the map, and what it's compared with. */}
            <div className={pg.say} data-tour="controls">
              <span>Showing</span>
              <select className={pg.pick} aria-label="Which patients to include" value={show} onChange={(e) => setShow(e.target.value)}>
                <option value="all">all your patients</option>
                <option value="rotations">rotation patients</option>
                <option value="shifts">shift patients</option>
                {seenRots.length > 0 && <optgroup label="One rotation">{seenRots.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>}
              </select>
              <span>compared with</span>
              <select className={pg.pick} aria-label="Compare with" value={compare}
                onChange={(e) => (free && e.target.value === 'date' ? setView({ modal: 'upgrade:progress' }) : setCompare(e.target.value as 'start' | 'date' | 'none'))}>
                <option value="start">where you started</option>
                <option value="date">{free ? '8 Oct (Premium)' : 'where you were on 8 Oct'}</option>
                <option value="none">nothing</option>
              </select>
              {canPlay && (
                <button type="button" className={pg.replay} onClick={play} disabled={frame != null}>
                  <Icon name="play" size={14} />{frame != null ? 'Playing…' : 'Watch it grow'}{free && <Icon name="lock" size={14} />}
                </button>
              )}
            </div>
          </div>
          <div className={pg.mapBody}>
            <div className={pg.chart}>
              {empty ? (
                <div className={pg.empty}>
                  {/* A faint example shape: what the map could look like (10 Nov, Samyak). */}
                  <div className={pg.emptyShape} aria-hidden="true"><Radar scores={SILHOUETTE} ghost ink="var(--muted)" maxWidth={320} caption="" /></div>
                  <p className={u.small}>Nothing here yet. {show === 'shifts' ? 'Shift patients appear once you’re on call.' : 'See a patient to start your map.'}</p>
                </div>
              ) : (
                <Radar scores={shown} start={compareShape} startLabel={compare === 'date' && !free ? '8 Oct' : 'Where you started'} onPick={(i) => setView({ panel: i, panelScope: show })} active={hot} epa maxWidth={400} animKey={show + compare} caption={`${headline} Showing ${showWord}.`} />
              )}
            </div>
            <div className={pg.skills}>
              <div className={pg.skillsHead}>
                <p className={pg.skillsTitle}>{empty || totalSeen < 2 ? 'Your six skills' : atTarget ? `${atTarget} of 6 skills at the ${TARGET}% target` : `No skills at the ${TARGET}% target yet`}</p>
                <p className={u.cap}>Each rotation’s certificate needs all six at {TARGET}%.</p>
              </div>
              <ul className={pg.list} aria-label="Your skills against the target">
                {shown.map((s, i) => {
                  const at = s.score != null && s.score >= TARGET
                  const aria = `${COMPETENCIES[i].name}, ${s.score == null ? 'not scored yet' : `${s.score}%, ${at ? 'at target' : `${TARGET - s.score} to target`}`}. Open details.`
                  return (
                    <li key={i}>
                      <button type="button" className={pg.row} aria-label={aria} onClick={() => setView({ panel: i, panelScope: show })}
                        onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)}>
                        <span className={pg.name}>{COMPETENCIES[i].name}</span>
                        <span className={pg.pct}>{s.score == null ? '–' : s.score + '%'}</span>
                        <span className={pg.mark} aria-hidden="true">{at && <Icon name="check" size={16} stroke={2.5} />}</span>
                        <span className={pg.bar} aria-hidden="true">
                          <span className={pg.fill} style={{ width: (s.score ?? 0) + '%' }} />
                          <span className={pg.target} />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              {!empty && <p className={pg.hint}>Select a skill for who to see again and what to read.</p>}
            </div>
          </div>
        </section>
        {totalSeen > 0 && <BetterEachVisit />}
      </>)}
      {tab === 'patients' && <VisitHistory filter={filter} setFilter={setFilter} />}
      {(tab === 'habits' || tab === 'activity') && <Habits />}
    </Frame>
  )
}

/** Better with each visit (18 Nov, Samyak's "generalized progression graph… how their scores have gotten better with
 *  attempts"): the score at the 1st, 2nd, 3rd… visit, averaged over every patient seen that often, or one patient's own
 *  visits. Under the map, since it's about improving. */
function BetterEachVisit() {
  const { learner: l } = useApp()
  const [who, setWho] = useView<string>('pgWho', 'all')
  const again = Object.entries(l.attempts).filter(([id, as]) => PATIENTS[id] && as.length > 1).map(([id]) => id)
  const pick = who !== 'all' && l.attempts[who]?.length ? who : 'all'
  const steps = byVisitNumber(l, pick)
  const fmt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const rows = pick === 'all'
    ? steps.map((s) => ({ ...s, note: `${s.patients} ${s.patients === 1 ? 'patient' : 'patients'}` }))
    : steps.map((s, i) => ({ ...s, note: fmt(l.attempts[pick][i].date) }))
  const gain = steps.length > 1 ? steps[steps.length - 1].score - steps[0].score : 0
  // One patient: the visit that counts (the best one, rules §4) gets a ring and a Best tag; the latest may not be it.
  const top = pick === 'all' ? null : best(l.attempts[pick])
  const bestAt = pick === 'all' || !top || steps.length < 2 ? undefined : l.attempts[pick].indexOf(top)
  const bestScore = bestAt != null && bestAt >= 0 ? steps[bestAt].score : null
  const lead = steps.length < 2
    ? 'See a patient again and this shows how much a second visit adds.'
    : pick === 'all'
      ? gain > 0 ? `Patients you’ve seen again: your ${ord(steps.length)} visit scores ${gain} points more than your first, on average.` : 'Patients you’ve seen again: your later visits score about the same as your first, on average.'
      : `${PATIENTS[pick].name}, ${steps.length} visits: ${gain > 0 ? `up ${gain} points since the first` : 'about where the first one was'}. Your best, ${bestScore}% on the ${ord((bestAt ?? 0) + 1)}, is the one that counts${bestAt !== steps.length - 1 && bestScore != null && steps[steps.length - 1].score < bestScore ? ', even though a later visit scored lower' : ''}.`
  const caption = `Score at each visit, ${pick === 'all' ? 'average of the patients you’ve seen more than once' : PATIENTS[pick].name}.`
  return (
    <section className={[u.card, pg.better].join(' ')} aria-labelledby="pg-better" data-tour="better">
      <div className={pg.mapHead}>
        <div className={u.stackSm}>
          <h2 id="pg-better" className={u.h3}>Better with each visit</h2>
          <p className={u.sub}>{lead}</p>
        </div>
        {again.length > 0 && (
          <div className={pg.say}>
            <span>Showing</span>
            <select className={pg.pick} aria-label="Whose visits to show" value={pick} onChange={(e) => setWho(e.target.value)}>
              <option value="all">the average of patients seen again</option>
              <optgroup label="One patient">{again.map((id) => <option key={id} value={id}>{PATIENTS[id].name}</option>)}</optgroup>
            </select>
          </div>
        )}
      </div>
      <div className={pg.betterBody}>
        <ProgressionChart key={pick} steps={rows} target={TARGET} caption={caption} best={bestAt} />
        <div className={pg.stepsBox} tabIndex={rows.length > 6 ? 0 : undefined} aria-label={rows.length > 6 ? 'Every visit, scrolls' : undefined}>
        <table className={pg.steps}>
          <thead><tr><th scope="col">Visit</th><th scope="col">Score</th><th scope="col">{pick === 'all' ? 'Patients' : 'Date'}</th></tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={r.n}>
              <th scope="row">{ord(r.n)}{bestAt === i && <span className={pg.bestTag}>Best</span>}</th>
              <td><strong>{r.score}%</strong>{i > 0 && r.score !== rows[i - 1].score && <span className={r.score > rows[i - 1].score ? pg.up : pg.down}>{r.score > rows[i - 1].score ? '+' : '−'}{Math.abs(r.score - rows[i - 1].score)}</span>}</td>
              <td>{r.note}</td>
            </tr>
          ))}</tbody>
        </table>
        </div>
      </div>
    </section>
  )
}

/** Visit history (was My patients; 11 Nov distill): every visit on its own row, grouped by month, newest first, each
 *  with its own Debrief. A paused patient sits on top until it's finished. */
function VisitHistory({ filter, setFilter }: { filter: string; setFilter: (v: string) => void }) {
  const { learner: l, go, setView } = useApp()
  const keep = (id: string) => filter === 'all' || (filter === 'shifts' ? PATIENTS[id].role === 'pool' : PATIENTS[id].rotation === filter && PATIENTS[id].role !== 'pool')
  const all = Object.entries(l.attempts).filter(([id]) => PATIENTS[id])
  const visits = all.filter(([id]) => keep(id))
    .flatMap(([id, as]) => as.map((a, i) => ({ id, i, a, isBest: as.length > 1 && best(as) === a })))
    .sort((x, y) => y.a.date.localeCompare(x.a.date) || y.i - x.i)
  const paused = l.paused && PATIENTS[l.paused.id] && keep(l.paused.id) ? l.paused : null
  const rots = ROTATIONS.filter((r) => all.some(([id]) => PATIENTS[id].rotation === r.id && PATIENTS[id].role !== 'pool'))
  const hasShifts = all.some(([id]) => PATIENTS[id].role === 'pool')
  const fmt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const monthOf = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  const months: [string, typeof visits][] = []
  visits.forEach((v) => { const m = monthOf(v.a.date); const last = months[months.length - 1]; if (last && last[0] === m) last[1].push(v); else months.push([m, [v]]) })
  const whereOf = (id: string) => { const p = PATIENTS[id]; return p.role === 'pool' ? 'Shift' : rotation(p.rotation).name }
  const who = (id: string, sub: React.ReactNode) => {
    const p = PATIENTS[id]
    return (
      <div className={pg.who}>
        <span className={pg.face}><Portrait src={p.portrait} name={p.name} /></span>
        <div className={pg.whoText}>
          <button type="button" className={pg.whoName} onClick={() => go('patient', id)}>{p.name}</button>
          <span className={pg.whoSub}>{sub}</span>
        </div>
      </div>
    )
  }
  const nPatients = new Set(visits.map((v) => v.id)).size
  return (
    <section className={u.card} aria-labelledby="mp" data-tour="mypatients">
      <div className={pg.histHead}>
        <div className={u.stackSm}>
          <h2 id="mp" className={u.h3}>Visit history</h2>
          <p className={u.sub}>{visits.length} {visits.length === 1 ? 'visit' : 'visits'} with {nPatients} {nPatients === 1 ? 'patient' : 'patients'}. Your best visit with each patient is the one that counts.</p>
        </div>
        {rots.length + (hasShifts ? 1 : 0) > 1 && (
          <div className={pg.filterScroll}>
            <Segmented small label="Show" value={filter} onChange={setFilter}
              options={[{ id: 'all', label: 'All' }, ...rots.map((r) => ({ id: r.id as string, label: r.name })), ...(hasShifts ? [{ id: 'shifts', label: 'Shifts' }] : [])]} />
          </div>
        )}
      </div>
      {!visits.length && !paused ? <p className={u.empty}>No visits here yet.</p> : (
        <div>
          {paused && (
            <ul className={pg.visits} aria-label="Paused">
              <li className={[pg.visit, pg.visitPaused].join(' ')}>
                {who(paused.id, <>{whereOf(paused.id)} · stopped at {paused.where}</>)}
                <span className={pg.date} />
                <span className={pg.score}><Tag tone="paused">Paused</Tag></span>
                <div className={pg.act}><Button variant="secondary" size="sm" onClick={() => go('patient', paused.id)}>Resume</Button></div>
              </li>
            </ul>
          )}
          {months.map(([m, vs]) => (
            <div key={m} className={pg.month}>
              <h3 className={pg.monthName}>{m}</h3>
              <ul className={pg.visits}>
                {vs.map((v) => (
                  <li key={v.id + v.i} className={pg.visit}>
                    {who(v.id, <>{whereOf(v.id)} · {v.i === 0 ? 'First visit' : `Visit ${v.i + 1}`}<span className={pg.visitDate}> · {fmt(v.a.date)}</span></>)}
                    <span className={pg.date}>{fmt(v.a.date)}</span>
                    <span className={pg.score}>{v.isBest && <Tag tone="learn">Best</Tag>}{overall(v.a.scores)}%</span>
                    <div className={pg.act}>
                      <button type="button" className={pg.go} onClick={() => { setView({ dbVisit: { id: v.id, i: v.i }, dbSkill: 'all' }); go('debrief', v.id) }}>
                        Debrief<span className="sr-only">: {PATIENTS[v.id].name}, {v.i === 0 ? 'first visit' : `visit ${v.i + 1}`}</span><Icon name="chevron" size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

/** Clinical habits (11 Nov distill): the habit word and one sentence instead of four stat tiles, then the chart and the
 *  month. Private to the learner. The activity index never changes scores. */
function Habits() {
  const { learner: l, go } = useApp()
  const days = dailyHours(l)
  const target = weeklyTarget(l)
  const a = activityIndex(days, target)
  // November 2026 starts on a Sunday.
  const weekStart = 2 // Mon 2 Nov is week 1 in this demo; the day row maps to the current week below.
  const today = weekStart + Math.max(0, l.days.findIndex((d) => d.startsWith('today')))
  // Practised days come from visit dates in November, plus this week's from the day row.
  const practised = new Set(Object.values(l.attempts).flat().filter((x) => x.date.startsWith('2026-11-')).map((x) => Number(x.date.slice(8))).filter((d) => d <= today))
  l.days.forEach((d, i) => { if (d === 'visit' || d === 'today-visit') practised.add(weekStart + i) })
  const cells = [null, null, null, null, null, null, ...Array.from({ length: 30 }, (_, i) => i + 1)]
  return (
    <section className={u.card} aria-labelledby="act" data-tour="habits">
      <div className={u.between}>
        <h2 id="act" className={u.h3}>Clinical habits</h2>
        <span className={u.cap}>Only you can see this</span>
      </div>
      <div className={[sc.actBody, sc.actBodyChart].join(' ')}>
        <div className={sc.actRecent}>
          <HabitsChart days={historyHours(l)} target={target} lead={<HabitStat label={<WithInfo label="Activity index" info={`Hours with patients in the last 7 days against your own weekly target of ${fmtHours(target)} (${l.goal} ${l.goal === 1 ? 'visit' : 'visits'} at about an hour each). Reaching your goal scores 100. It never changes your scores. Working draft: the formula is being finalised.`} />} value={habitWord(a.index)} sub={`${a.index} of 100`} />} />
        </div>
        <div className={sc.actCal}>
          <h3 className={sc.certSub}>November 2026</h3>
          <div className={sc.calendar} role="grid" aria-label={`November: ${practised.size} practised days`}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className={sc.calHead} aria-hidden="true">{d}</span>)}
            {cells.map((d, i) => d == null ? <span key={i} /> : <span key={i} className={[sc.calDay, practised.has(d) ? sc.calOn : '', d === today ? sc.calToday : '', d > today ? sc.calLater : ''].join(' ')} aria-label={`${d} November${practised.has(d) ? ', practised' : ''}${d === today ? ', today' : ''}`}>{d}</span>)}
          </div>
          <p className={sc.calKey}><span className={[sc.calDay, sc.calOn, sc.calSwatch].join(' ')} aria-hidden="true" />{practised.size} {practised.size === 1 ? 'day' : 'days'} practised</p>
        </div>
      </div>
      <p className={u.cap}>Your weekly target comes from the time you said you could give each week. <button type="button" className={u.link} style={{ minHeight: 0, fontSize: 'inherit' }} onClick={() => go('account')}>Change it in Settings</button></p>
    </section>
  )
}

