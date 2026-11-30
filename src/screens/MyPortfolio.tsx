// Portfolio tab (18 Nov, Samyak: "divide that progress tab into progress and portfolio… portfolio is about information
// about your whole account… certificates, and then more like account-wide statistics… the portfolio tab should also let
// them make their portfolio public or hide it").
// Top to bottom: your e-portfolio (share it or keep it private, what it shows, see it as a visitor), the account in
// numbers, certificates (earned, and each rotation's blank one filling in), then every visit over time: score and time
// per visit, each with a trend line (CyberPatient's score and time regression charts). Everything but the e-portfolio
// card is for the learner only; the public page stays its own page (screens/Portfolio.tsx).
import { useApp, useView } from '../state/app'
import { Button, Icon, Toggle } from '../components/basics'
import { COMPETENCIES, OPEN_ROTATIONS, PATIENTS, ROTATIONS, TARGET, doneCount, lastVisitIn, rotation, rotationScores, targetFor } from '../data/catalog'
import { Certificate, certDate, certId } from '../components/Certificate'
import { RotationIcon } from '../components/RotationIcon'
import { lookOf, rotationVars } from '../data/rotationLook'
import { certificateFor } from '../data/content'
import { historyHours } from '../data/activity'
import { dayNo, everyVisit, fmtMinutes, trendLine, type VisitPoint } from '../data/visitStats'
import { ChartStats, TrendScatter } from '../components/VisitCharts'
import type { RotationId } from '../types'
import { Frame } from './Frame'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import pg from './progress.module.css'
import mp from './myPortfolio.module.css'

const MONTH = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

export function MyPortfolio() {
  const { learner: l, go } = useApp()
  const visits = everyVisit(l)
  return (
    <Frame page="portfolio" rotationId={null} title="Portfolio"
      // Phones (20 Nov): the account initial in the top bar gave way to the nurse, so Settings opens from here.
      headerRight={<span className={mp.phoneSettings}><Button variant="secondary" size="sm" onClick={() => go('account')}><Icon name="Settings" size={16} />Settings</Button></span>}>
      <Sharing />
      <Totals visits={visits} />
      <Certificates />
      <OverTime visits={visits} />
    </Frame>
  )
}

/** Your e-portfolio: public or private, what it shows, and a look at it as a visitor would see it. */
function Sharing() {
  const { learner: l, setLearner, go, setView } = useApp()
  const free = l.plan === 'free'
  const set = (patch: Partial<typeof l>) => setLearner((x) => ({ ...x, ...patch }))
  const showProgress = l.portfolioInProgress !== false
  const open = (as: 'owner' | 'visitor') => { go('eportfolio'); setTimeout(() => setView({ epView: as }), 30) }
  return (
    <section className={[u.card, mp.share].join(' ')} aria-labelledby="pf-share" data-tour="pfshare">
      <div className={mp.shareMain}>
        <span className={[mp.badge, l.portfolioPublic ? mp.badgeOn : ''].join(' ')} aria-hidden="true"><Icon name={l.portfolioPublic ? 'link' : 'lock'} size={20} /></span>
        <div className={mp.shareText}>
          <h2 id="pf-share" className={u.h3}>Your e-portfolio</h2>
          <p className={u.sub}>{l.portfolioPublic
            ? 'Public: anyone with the link can see your certificates and skills.'
            : 'Private: only you can see it. Make it public to share your certificates and skills.'}</p>
        </div>
        <div className={mp.switch}>
          <Toggle checked={l.portfolioPublic} label="Make my e-portfolio public"
            onChange={(v) => (free && v ? setView({ modal: 'upgrade:portfolio' }) : set({ portfolioPublic: v }))} />
          <span className={mp.switchWord} aria-hidden="true">{l.portfolioPublic ? 'Public' : 'Private'}</span>
        </div>
      </div>
      <div className={mp.shareFoot}>
        <div className={mp.shows} role="group" aria-label="Your e-portfolio also shows">
          <span className={u.cap}>It also shows</span>
          <label className={mp.opt}><Toggle checked={showProgress} label="Rotations in progress" onChange={(v) => set({ portfolioInProgress: v })} /><span>Rotations in progress</span></label>
          <label className={mp.opt}><Toggle checked={!!l.habitsOnCertificates} label="Clinical habits" onChange={(v) => set({ habitsOnCertificates: v })} /><span>Clinical habits</span></label>
        </div>
        <div className={mp.shareBtns}>
          {l.portfolioPublic && <Button variant="secondary" size="sm"><Icon name="link" size={16} />Copy link</Button>}
          <Button variant="secondary" size="sm" onClick={() => open(l.portfolioPublic ? 'visitor' : 'owner')}>{l.portfolioPublic ? 'See it as a visitor' : 'Preview it'}<Icon name="arrow" size={16} /></Button>
        </div>
      </div>
      <p className={u.cap}>Never shown: patient names, diagnoses, single visits, or the charts below.</p>
    </section>
  )
}

/** The whole account in numbers. */
function Totals({ visits }: { visits: VisitPoint[] }) {
  const { learner: l } = useApp()
  const patients = new Set(visits.map((v) => v.id)).size
  const hours = Math.round(historyHours(l).reduce((a, d) => a + (d.hours ?? 0), 0))
  const days = historyHours(l).filter((d) => (d.hours ?? 0) > 0).length
  const since = visits[0] ? MONTH(visits[0].date) : null
  const rots = ROTATIONS.filter((r) => r.patients.some((x) => l.attempts[x]?.length)).length
  return (
    <section className={[u.card, mp.totals].join(' ')} aria-labelledby="pf-totals">
      <div className={u.between}>
        <h2 id="pf-totals" className={u.h3}>Your account</h2>
        {since && <span className={u.cap}>Practising since {since}</span>}
      </div>
      <dl className={mp.facts}>
        <div><dt>Certificates</dt><dd>{l.certificates.length}</dd></div>
        <div><dt>On call in</dt><dd>{l.certificates.length} <span>{l.certificates.length === 1 ? 'rotation' : 'rotations'}</span></dd></div>
        <div><dt>Rotations started</dt><dd>{rots}</dd></div>
        <div><dt>Patients seen</dt><dd>{patients}</dd></div>
        <div><dt>Visits</dt><dd>{visits.length}</dd></div>
        <div><dt>Days practised</dt><dd>{days}</dd></div>
        <div><dt>Hours with patients</dt><dd>{hours} <span>h</span></dd></div>
      </dl>
    </section>
  )
}

/** Every visit over time (18 Nov, Samyak's score and time regression charts): one dot per visit, a trend line through
 *  them. Only the learner sees these. Follows a "which patients" choice like the competency map. */
function OverTime({ visits }: { visits: VisitPoint[] }) {
  const { learner: l } = useApp()
  const [show, setShow] = useView<string>('pfShow', 'all')
  const seenRots = ROTATIONS.filter((r) => r.patients.some((x) => l.attempts[x]?.length))
  const hasShifts = visits.some((v) => PATIENTS[v.id].role === 'pool')
  const keep = (v: VisitPoint) => show === 'all' || (show === 'shifts' ? PATIENTS[v.id].role === 'pool' : show === 'rotations' ? PATIENTS[v.id].role !== 'pool' : PATIENTS[v.id].rotation === show && PATIENTS[v.id].role !== 'pool')
  const inShow = visits.filter(keep)
  // 18 Nov (Samyak: "filter based on the patients I've seen for all the statistics here"): one patient, from those in
  // the Showing choice, grouped by rotation (shift patients last). It drives the tiles, both charts and their trends.
  const [whoRaw, setWho] = useView<string>('pfWho', 'all')
  const counts = new Map<string, number>()
  inShow.forEach((v) => counts.set(v.id, (counts.get(v.id) ?? 0) + 1))
  const who = whoRaw !== 'all' && counts.has(whoRaw) ? whoRaw : 'all'
  const groups = [
    ...ROTATIONS.map((r) => ({ label: r.name, ids: [...counts.keys()].filter((id) => PATIENTS[id].rotation === r.id && PATIENTS[id].role !== 'pool') })),
    { label: 'Shift patients', ids: [...counts.keys()].filter((id) => PATIENTS[id].role === 'pool') },
  ].filter((g) => g.ids.length).map((g) => ({ ...g, ids: g.ids.sort((x, y) => PATIENTS[x].name.localeCompare(PATIENTS[y].name)) }))
  const vs = who === 'all' ? inShow : inShow.filter((v) => v.id === who)
  const fmt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const dayLabel = (d: number) => new Date(d * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const visitName = (v: VisitPoint) => `${fmt(v.date)} · ${PATIENTS[v.id].name}, ${v.n === 1 ? 'first visit' : `visit ${v.n}`}`
  const sPts = vs.map((v) => ({ x: dayNo(v.date), y: v.score, label: `${visitName(v)} · ${v.score}%` }))
  const tPts = vs.map((v) => ({ x: dayNo(v.date), y: v.minutes, label: `${visitName(v)} · ${fmtMinutes(v.minutes)}` }))
  const sTrend = trendLine(sPts)
  const tTrend = trendLine(tPts)
  const span = vs.length > 1 ? dayNo(vs[vs.length - 1].date) - dayNo(vs[0].date) : 0
  // Per 30 days, rounded; only said when there's at least two weeks of visits.
  const perMonth = (t: ReturnType<typeof trendLine>) => (t && span >= 14 ? Math.round(t.slope * 30) : null)
  const sm = perMonth(sTrend), tm = perMonth(tTrend)
  const firstLast = vs.length > 1 ? vs[vs.length - 1].score - vs[0].score : 0
  const sLine = vs.length === 1 ? 'One visit so far.' : who !== 'all' ? (firstLast > 0 ? `Up ${firstLast} points from the first visit to the latest.` : firstLast < 0 ? `${-firstLast} points under the first visit; the best visit is the one that counts.` : 'The same score as the first visit.') : sm == null ? 'A dot for every visit. The trend appears after two weeks of visits.' : sm > 0 ? `Rising: about ${sm} points a month.` : sm < 0 ? `Down about ${-sm} points a month, because later patients in a rotation give less help.` : 'Steady over time.'
  const tLine = tm == null ? 'How long each visit took, start to finish.' : tm < 0 ? `Getting quicker: about ${fmtMinutes(-tm)} shorter a month.` : tm > 0 ? `Taking longer: about ${fmtMinutes(tm)} more a month, often as help fades.` : 'About the same length over time.'
  const latest = vs[vs.length - 1]
  const maxMin = Math.max(60, ...tPts.map((p) => p.y))
  const tTop = Math.ceil(maxMin / 30) * 30
  const tTicks = Array.from({ length: tTop / 30 + 1 }, (_, k) => k * 30).filter((v, k, a) => a.length <= 6 || k % 2 === 0 || v === tTop)
  return (
    <section className={mp.over} aria-labelledby="pf-over" data-tour="pfover">
      <div className={mp.overHead}>
        <div className={u.stackSm}>
          <h2 id="pf-over" className={u.h2}>Every visit, over time</h2>
          <p className={u.sub}>Each dot is one visit. The line shows where you’re heading. Only you can see these.</p>
        </div>
        {visits.length > 0 && (
          <div className={pg.say}>
            <span>Showing</span>
            {(seenRots.length > 1 || hasShifts) ? (
              <select className={pg.pick} aria-label="Which visits to include" value={show} onChange={(e) => setShow(e.target.value)}>
                <option value="all">every visit</option>
                <option value="rotations">rotation visits</option>
                {hasShifts && <option value="shifts">shift visits</option>}
                {seenRots.length > 1 && <optgroup label="One rotation">{seenRots.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>}
              </select>
            ) : <span>every visit</span>}
            <span>with</span>
            <select className={pg.pick} aria-label="Which patient" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="all">all {counts.size} {counts.size === 1 ? 'patient' : 'patients'}</option>
              {groups.map((g) => <optgroup key={g.label} label={g.label}>{g.ids.map((id) => <option key={id} value={id}>{PATIENTS[id].name} · {counts.get(id)} {counts.get(id) === 1 ? 'visit' : 'visits'}</option>)}</optgroup>)}
            </select>
            {who !== 'all' && <button type="button" className={mp.clear} onClick={() => setWho('all')}><Icon name="close" size={14} />All patients</button>}
          </div>
        )}
      </div>
      {!vs.length ? <section className={u.card}><p className={u.empty}>{visits.length ? 'No visits here yet.' : 'Your visits appear here once you’ve seen a patient, one dot each.'}</p></section> : (
        <div className={mp.charts}>
          <section className={[u.card, mp.chartCard].join(' ')} aria-labelledby="pf-score">
            <div className={u.stackSm}>
              <h3 id="pf-score" className={u.h3}>Score over time</h3>
              <p className={u.small}>{sLine}</p>
            </div>
            <ChartStats items={[
              { label: 'Visits', value: vs.length },
              { label: 'Latest', value: `${latest.score}%`, sub: fmt(latest.date) },
              { label: 'Best', value: `${Math.max(...vs.map((v) => v.score))}%` },
            ]} />
            <TrendScatter key={'s' + show + who} points={sPts} yMax={100} yTicks={[0, 25, 50, 75, 100]} fmt={(v) => `${v}%`} xLabel={dayLabel} trend={sTrend}
              caption={`Score for every visit over time. ${sLine}`} legend={['Trend', 'A visit']} />
          </section>
          <section className={[u.card, mp.chartCard].join(' ')} aria-labelledby="pf-time">
            <div className={u.stackSm}>
              <h3 id="pf-time" className={u.h3}>Time per visit</h3>
              <p className={u.small}>{tLine}</p>
            </div>
            <ChartStats items={[
              { label: 'Average', value: fmtMinutes(Math.round(vs.reduce((a, v) => a + v.minutes, 0) / vs.length)) },
              { label: 'Latest', value: fmtMinutes(latest.minutes), sub: fmt(latest.date) },
              { label: 'Longest', value: fmtMinutes(Math.max(...vs.map((v) => v.minutes))) },
            ]} />
            <TrendScatter key={'t' + show + who} points={tPts} yMax={tTop} yTicks={tTicks} fmt={(v) => (v >= 60 ? `${v / 60} h` : `${v} m`)} xLabel={dayLabel} trend={tTrend}
              caption={`Time for every visit over time. ${tLine}`} legend={['Trend', 'A visit']} />
          </section>
        </div>
      )}
    </section>
  )
}

/** A segmented ring: n segments, k filled, the count in the middle and a label under it. */
function Seal({ n, k, label }: { n: number; k: number; label: string }) {
  const R = 31, C = 2 * Math.PI * R, gap = 4, seg = C / n - gap
  const on = Array.from({ length: k }, () => `${seg} ${gap}`).join(' ')
  return (
    <span className={pg.seal}>
      <span className={pg.ring}>
        <svg viewBox="0 0 76 76" width="76" height="76">
          <circle cx="38" cy="38" r={R} className={pg.ringOff} strokeDasharray={`${seg} ${gap}`} />
          {k > 0 && <circle cx="38" cy="38" r={R} className={pg.ringOn} strokeDasharray={`${on} 0 ${C}`} />}
        </svg>
        <span className={pg.ringNum}><span><strong>{k}</strong> of {n}</span></span>
      </span>
      <span className={pg.sealLabel}>{label}</span>
    </span>
  )
}

/** Certificates (moved from Progress, 18 Nov): one shelf. Earned certificates as small documents; each rotation in
 *  progress as the blank certificate it's filling in (its colour, x of 6, what's left); the rest as one line. */
function Certificates() {
  const { learner: l, go, setView } = useApp()
  const earned = l.certificates.map((id) => rotation(id))
  let going = ROTATIONS.filter((r) => !l.certificates.includes(r.id) && doneCount(l, r) > 0)
  if (!earned.length && !going.length) going = [rotation(l.current)]
  const later = OPEN_ROTATIONS.filter((r) => !l.certificates.includes(r.id) && !going.includes(r))
  const free = l.plan === 'free'
  const open = (id: RotationId) => (id === l.current ? go('rotations') : setView({ modal: 'switch:' + id }))
  return (
    <section className={u.card} aria-labelledby="pg-certs" data-tour="pfcerts">
      <div className={u.stackSm}>
        <h2 id="pg-certs" className={u.h3}>Certificates</h2>
        <p className={u.sub}>One for each rotation: all six patients, every skill at {TARGET}%. Each one puts you on call for that rotation.{l.certificates.length ? ` On call for ${l.certificates.map((x) => rotation(x).name).join(', ')}.` : ''}</p>
      </div>
      <ul className={pg.shelf}>
        {earned.map((r, i) => (
          <li key={r.id} style={rotationVars(r.id)}>
            <button type="button" className={sc.certCard} onClick={() => setView({ modal: 'cert:' + r.id })} aria-label={`Open your ${r.name} certificate`}>
              <Certificate preview rotationName={r.name} wording={certificateFor(r)} icon={lookOf(r.id).image} name={l.nameOnCertificate} date={certDate(i, lastVisitIn(l, r.id))} verifyId={certId(r.id)} target={targetFor(r.id)} onCall />
              <span className={pg.slotMeta}>
                <span className={sc.certMetaName}>{r.name}</span>
                <span className={u.cap}>Issued {certDate(i, lastVisitIn(l, r.id))} · On call</span>
              </span>
            </button>
          </li>
        ))}
        {going.map((r) => {
          const done = doneCount(l, r)
          const tgt = targetFor(r.id) // 16 Nov: this rotation's target, from Admin
          const scores = rotationScores(l, r)
          const at = scores.filter((x) => x.score != null && x.score >= tgt).length
          const left = 6 - done, under = COMPETENCIES.length - at
          // 11 Nov, Samyak: six patients alone don't earn it, so the blank certificate shows both halves of the rule.
          const line = free && done >= 2 ? 'The certificate comes with Premium.' : left && under ? `${left} ${left === 1 ? 'patient' : 'patients'} to go, and ${under} ${under === 1 ? 'skill' : 'skills'} to bring to ${tgt}%` : left ? `${left} ${left === 1 ? 'patient' : 'patients'} to go` : under ? `All six seen · ${under} ${under === 1 ? 'skill' : 'skills'} under ${tgt}%` : 'Ready to issue'
          return (
            <li key={r.id} className={pg.slot} style={rotationVars(r.id)}>
              <div className={pg.blank} role="img" aria-label={`${r.name} certificate: ${done} of 6 patients seen, ${at} of ${COMPETENCIES.length} skills at ${tgt}%. It needs both.`}>
                <RotationIcon src={lookOf(r.id).image} name={r.name} size={28} />
                <div className={pg.seals} aria-hidden="true">
                  <Seal n={6} k={done} label="Patients seen" />
                  <span className={pg.and}>and</span>
                  <Seal n={COMPETENCIES.length} k={at} label={`Skills at ${tgt}%`} />
                </div>
              </div>
              <div className={pg.slotMeta}>
                <span className={pg.slotName}>{r.name}</span>
                <span className={u.cap}>{line}</span>
              </div>
              <button type="button" className={u.link} onClick={() => open(r.id)}>{r.id === l.current ? 'Continue' : 'Open'} {r.name}</button>
            </li>
          )
        })}
      </ul>
      {later.length > 0 && (
        <p className={pg.more}>{later.length} more {later.length === 1 ? 'rotation' : 'rotations'} to start, each with its own certificate.
          <button type="button" className={u.link} onClick={() => { go('rotations'); setTimeout(() => setView({ rotTab: 'all' }), 30) }}>Browse rotations</button></p>
      )}
    </section>
  )
}
