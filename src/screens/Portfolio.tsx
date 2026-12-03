// E-portfolio (11 Nov, Samyak: "distill, clarify, polish… what features are missing… compare it with what we show in
// Progress and see what students would like to show"). A credential page for someone who has never heard of OnCall:
// a programme director, a preceptor, a residency committee. It answers, in order: who is this, what have they earned
// (certificates, checkable by ID, and where they're on call), how strong are their skills (six against the target,
// and how far they've come), what they practised (rotations), and, only if they choose, how steadily they practise.
// Never patient names, diagnoses or single visits. 18 Nov: its page id is `eportfolio`; `portfolio` is the Portfolio tab
// (screens/MyPortfolio.tsx), where the learner makes it public or private.
import { useApp, useView } from '../state/app'
import { Button, Icon, Segmented, Tag, Toggle } from '../components/basics'
import { Radar } from '../components/Radar'
import { COMPETENCIES, ROTATIONS, TARGET, combinedScores, doneCount, lastVisitIn, rotation, rotationScores } from '../data/catalog'
import { Certificate, certDate, certId } from '../components/Certificate'
import { RotationIcon } from '../components/RotationIcon'
import { lookOf, rotationVars } from '../data/rotationLook'
import { certificateFor } from '../data/content'
import { activityIndex, dailyHours, fmtHours, habitWord, historyHours, weeklyTarget } from '../data/activity'
import { Bare } from '../components/Shell'
import u from '../components/ui.module.css'
import ep from './portfolio.module.css'

const MONTH = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })

export function Portfolio() {
  const { learner: l, setLearner, go } = useApp()
  const [viewAs, setViewAs] = useView<'owner' | 'visitor'>('epView', 'owner')
  const owner = viewAs === 'owner'
  const visitorOff = !owner && !l.portfolioPublic
  const showProgress = l.portfolioInProgress !== false
  const showHabits = !!l.habitsOnCertificates

  const scores = combinedScores(l, 'all')
  const scored = scores.filter((s) => s.score != null)
  const atTarget = scores.filter((s) => s.score != null && s.score >= TARGET).length
  const seenRots = ROTATIONS.filter((r) => r.patients.some((x) => l.attempts[x]?.length))
  const firsts = seenRots.map((r) => l.attempts[r.patients[0]]?.[0]?.scores).filter(Boolean) as (number | null)[][]
  const start = firsts.length ? COMPETENCIES.map((_, i) => { const v = firsts.map((f) => f[i]).filter((x): x is number => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null }) : null
  const patients = Object.keys(l.attempts).length
  const visits = Object.values(l.attempts).reduce((a, b) => a + b.length, 0)
  const dates = Object.values(l.attempts).flat().map((a) => a.date).sort()
  const since = dates[0] ? MONTH(dates[0]) : null
  const hours = Math.round(historyHours(l).reduce((a, d) => a + (d.hours ?? 0), 0))
  const habit = activityIndex(dailyHours(l), weeklyTarget(l))
  const daysPractised = historyHours(l).filter((d) => (d.hours ?? 0) > 0).length
  const certs = l.certificates
  const onCall = l.certificates
  const rotRows = seenRots.filter((r) => certs.includes(r.id) || showProgress)
  const share = (patch: Partial<typeof l>) => setLearner((x) => ({ ...x, ...patch }))

  return (
    <Bare top={<div className={ep.top}>
      <Segmented small label="Preview as" value={viewAs} onChange={setViewAs} options={[{ id: 'owner', label: 'You' }, { id: 'visitor', label: 'Visitor' }]} />
      <Button variant="link" onClick={() => go('portfolio')}><span className={ep.long}>Back to Portfolio</span><span className={ep.short}>Portfolio</span></Button>
    </div>}>
      <div className={ep.page}>
        {owner && (
          <section className={ep.share} aria-label="Sharing">
            <div className={ep.shareMain}>
              <Toggle checked={l.portfolioPublic} label="Share my e-portfolio" onChange={(v) => share({ portfolioPublic: v })} />
              <div className={ep.shareText}>
                <p className={ep.shareState}>{l.portfolioPublic ? 'Shared: anyone with the link can see this page' : 'Private: only you can see this page'}</p>
                <p className={u.cap}>Patient names, diagnoses and single visits are never shown.</p>
              </div>
              <div className={ep.shareBtns}>
                {l.portfolioPublic && <Button variant="secondary" size="sm"><Icon name="link" size={16} />Copy link</Button>}
                {l.portfolioPublic && <Button variant="secondary" size="sm">Add to LinkedIn</Button>}
                <Button variant="secondary" size="sm"><Icon name="download" size={16} />Download PDF</Button>
              </div>
            </div>
            <div className={ep.shareAlso} role="group" aria-label="Also show">
              <span className={u.cap}>Also show</span>
              <label className={ep.opt}><Toggle checked={showProgress} label="Rotations in progress" onChange={(v) => share({ portfolioInProgress: v })} /><span>Rotations in progress</span></label>
              <label className={ep.opt}><Toggle checked={showHabits} label="Clinical habits" onChange={(v) => share({ habitsOnCertificates: v })} /><span>Clinical habits</span></label>
            </div>
          </section>
        )}

        {visitorOff ? (
          <section className={ep.off}>
            <span className={ep.offIcon} aria-hidden="true"><Icon name="lock" size={22} /></span>
            <h1 className={u.h2}>This e-portfolio is private</h1>
            <p className={u.small}>Its owner hasn’t shared it, or has turned the link off. Ask them for a new link.</p>
          </section>
        ) : (
          <article className={ep.doc} aria-labelledby="ep-name">
            <header className={ep.head}>
              <div className={ep.who}>
                <h1 id="ep-name" className={ep.name}>{l.nameOnCertificate}</h1>
                <p className={ep.role}>{l.career}{since ? ` · practising on OnCall since ${since}` : ''}</p>
              </div>
              <dl className={ep.facts}>
                <div><dt>Certificates</dt><dd>{certs.length}</dd></div>
                <div><dt>On call in</dt><dd>{onCall.length} {onCall.length === 1 ? 'rotation' : 'rotations'}</dd></div>
                <div><dt>Patients seen</dt><dd>{patients}</dd></div>
                <div><dt>Hours with patients</dt><dd>{hours} h</dd></div>
              </dl>
              <p className={ep.about}>OnCall is a clinical simulation by CyberPatient. Each visit with a virtual patient is marked on six clinical skills, with {TARGET}% as the target. A rotation’s certificate needs all six of its patients seen and every skill at {TARGET}% or more, and it puts the learner on call for that rotation.</p>
            </header>

            <section className={ep.sec} aria-labelledby="ep-certs">
              <div className={ep.secHead}><h2 id="ep-certs" className={ep.secTitle}>Certificates</h2>{certs.length > 0 && <span className={u.cap}>Each can be checked with its verification ID</span>}</div>
              {certs.length ? (
                <ul className={ep.certs}>{certs.map((c, i) => (
                  <li key={c} className={ep.cert} style={rotationVars(c)}>
                    <Certificate rotationName={rotation(c).name} wording={certificateFor(rotation(c))} icon={lookOf(c).image} name={l.nameOnCertificate} date={certDate(i, lastVisitIn(l, c))} verifyId={certId(c)} target={TARGET} habits={showHabits ? `${habit.index} · ${habitWord(habit.index)}` : undefined} onCall={onCall.includes(c)} />
                    <div className={ep.certMeta}>
                      <span className={ep.certName}>{rotation(c).name}{onCall.includes(c) && <Tag tone="perform"><Icon name="check" size={12} stroke={2.5} />On call</Tag>}</span>
                      <span className={u.cap}>Issued {certDate(i, lastVisitIn(l, c))}</span>
                      <span className={ep.verify}>Verification ID <code>{certId(c)}</code></span>
                    </div>
                  </li>
                ))}</ul>
              ) : (
                <p className={ep.none}>No certificates yet.{seenRots[0] ? ` Working towards ${seenRots[0].name}: ${doneCount(l, seenRots[0])} of 6 patients seen.` : ''}</p>
              )}
            </section>

            <section className={ep.sec} aria-labelledby="ep-skills">
              <div className={ep.secHead}><h2 id="ep-skills" className={ep.secTitle}>Clinical skills</h2><span className={u.cap}>Every patient combined, best visit each</span></div>
              {scored.length ? (
                <div className={ep.skills}>
                  <div className={ep.map}><Radar scores={scores} start={start} startLabel="First visits" maxWidth={320} caption={`${l.nameOnCertificate}: six clinical skills, ${atTarget} of 6 at the ${TARGET}% target.`} /></div>
                  <div className={ep.skillSide}>
                    <p className={ep.skillLead}><strong>{atTarget} of 6</strong> skills at the {TARGET}% target</p>
                    <ul className={ep.skillList}>
                      {scores.map((s, i) => {
                        const at = s.score != null && s.score >= TARGET
                        const grew = start && s.score != null && start[i] != null ? s.score - (start[i] as number) : null
                        return (
                          <li key={i} className={ep.skill}>
                            <span className={ep.skillName}>{COMPETENCIES[i].name}</span>
                            <span className={ep.skillBar} aria-hidden="true"><span style={{ width: `${s.score ?? 0}%` }} /><i style={{ left: `${TARGET}%` }} /></span>
                            <span className={ep.skillPct}>{s.score == null ? '–' : `${s.score}%`}</span>
                            <span className={ep.skillGrew}>{grew != null && grew > 0 ? `+${grew}` : ''}</span>
                            <span className={ep.skillMark}>{at && <Icon name="check" size={16} stroke={2.5} />}<span className="sr-only">{at ? 'at target' : 'below target'}</span></span>
                          </li>
                        )
                      })}
                    </ul>
                    {start && <p className={u.cap}>+ points since the first visit in each rotation.</p>}
                  </div>
                </div>
              ) : <p className={ep.none}>Skills appear after the first patient visit.</p>}
            </section>

            {rotRows.length > 0 && (
              <section className={ep.sec} aria-labelledby="ep-rots">
                <div className={ep.secHead}><h2 id="ep-rots" className={ep.secTitle}>Rotations</h2><span className={u.cap}>Six patients each, from baseline to independent</span></div>
                <ul className={ep.rots}>
                  {rotRows.map((r) => {
                    const rs = rotationScores(l, r)
                    const n = rs.filter((s) => s.score != null && s.score >= TARGET).length
                    const done = certs.includes(r.id)
                    return (
                      <li key={r.id} className={ep.rot} style={rotationVars(r.id)}>
                        <RotationIcon src={lookOf(r.id).image} name={r.name} size={32} />
                        <span className={ep.rotName}>{r.name}</span>
                        <span className={ep.rotFig}><strong>{doneCount(l, r)} of 6</strong> patients</span>
                        <span className={ep.rotFig}><strong>{n} of 6</strong> skills at {TARGET}%</span>
                        <span className={ep.rotState}>{onCall.includes(r.id) ? <Tag tone="perform">Certificate · On call</Tag> : done ? <Tag tone="learn">Certificate</Tag> : <span className={u.cap}>In progress</span>}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            {showHabits && visits > 0 && (
              <section className={ep.sec} aria-labelledby="ep-habits">
                <div className={ep.secHead}><h2 id="ep-habits" className={ep.secTitle}>Clinical habits</h2><span className={u.cap}>Shared by {l.nameOnCertificate.split(' ')[0]}</span></div>
                <dl className={ep.habits}>
                  <div><dt>Habit</dt><dd>{habitWord(habit.index)}<span>activity index {habit.index} of 100</span></dd></div>
                  <div><dt>Days practised</dt><dd>{daysPractised}<span>since {since}</span></dd></div>
                  <div><dt>This week</dt><dd>{fmtHours(habit.hours ?? 0)}<span>goal {fmtHours(weeklyTarget(l))} a week</span></dd></div>
                </dl>
              </section>
            )}
          </article>
        )}
        <footer className={ep.foot}>Built on OnCall by CyberPatient · <button type="button" className={u.link} onClick={() => go('landing')}>Start your own</button></footer>
      </div>
    </Bare>
  )
}
