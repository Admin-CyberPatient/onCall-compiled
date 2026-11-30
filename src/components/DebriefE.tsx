// Debrief, Direction E: the simple one.
// 16 Nov, first pass (Samyak: "there's so much going on that it can be confusing for a user… try a different version
// with the same idea of the professor's feedback… make it much more simpler"; he chose "Evidence under each point").
// 16 Nov, second pass (Samyak: "The feedback is still very hard to read… there is no information hierarchy… The left
// side is only being used, the right is not being used… add a lot more information hierarchy and guide the user's eye
// where it's supposed to go"). Each skill now reads in four steps, each a clear size down from the one before:
//   1. The verdict: the skill, its score against target, and the professor's one-line read beside it.
//   2. What mattered most: the one large card. His point on the left (why it matters, what he'd do); on the right, what
//      happened in your visit (the Breakdown rows it's about). Point → evidence reads left to right, the same idea D
//      drew with hover and numbers, without either.
//   3. Keep doing: the same shape, quieter.
//   4. Next time: one sentence on a tinted band, the thing to carry to the next patient.
// Then the whole Breakdown behind "See every item". Overview uses both columns too: how the visit went on the left,
// what to take to the next patient on the right. Free plan: the verdict is the skill's takeaway, one Premium card stands
// in for the points, and the whole Breakdown is open.
// Direction D (DebriefD.tsx) stays for comparison: the demo bar's "Debrief: Simple / Current" switch.
import { useEffect, useRef, type ReactNode } from 'react'
import type { BComp } from '../data/breakdowns'
import type { Coach, HistoryReview, Turn } from '../data/historyReview'
import { docFacts, statusWord, type DocReview } from '../data/documentation'
import { SECTION, SKILL_KEYS, plainTakeaway, type ProfSkill, type Professor, type SkillKey } from '../data/professor'
import { historyOf, isQuestions, listsOf } from './Breakdown'
import { QuestionLists, coachFromKey } from './HistoryReview'
import { HearProfessor } from './AskProfessor'
import type { Voice } from './speech'
import { Button, Icon } from './basics'
import x from './debriefE.module.css'
import { HowMade } from './HowMade'
import { PROFESSOR } from '../data/professorLook'

export type DebriefSel = 'all' | SkillKey

const NAME: Record<SkillKey, string> = { hx: 'History taking', ex: 'Physical exam', dm: 'Decision making', mg: 'Management', tx: 'Treatment', doc: 'Documentation' }
const SHORT: Record<SkillKey, string> = { hx: 'History', ex: 'Physical exam', dm: 'Decisions', mg: 'Management', tx: 'Treatment', doc: 'Documentation' }

interface Props {
  first: string
  happened: string
  comps: BComp[]
  scores: (number | null)[]
  target: number
  overall: number
  review: HistoryReview | null
  historyFix?: number
  doc: DocReview | null
  docScore: { total: number; toFix: number } | null
  prof: Professor
  free: boolean
  voice?: Voice
  sel: DebriefSel
  onSel: (s: DebriefSel) => void
  onUnlock: () => void
  onChart: () => void
}

export function DebriefE(p: Props) {
  const keys: SkillKey[] = p.doc ? [...SKILL_KEYS, 'doc'] : SKILL_KEYS
  const scoreOf = (k: SkillKey) => (k === 'doc' ? p.docScore?.total ?? p.scores[5] ?? null : p.scores[SKILL_KEYS.indexOf(k)])
  const sel: DebriefSel = p.sel !== 'all' && !keys.includes(p.sel) ? 'all' : p.sel
  // On a phone the tabs scroll sideways: keep the chosen one in view (the tab row only, never the page).
  const tabsRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const ul = tabsRef.current
    const on = ul?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!ul || !on || ul.scrollWidth <= ul.clientWidth) return
    ul.scrollTo({ left: Math.max(0, on.offsetLeft - (ul.clientWidth - on.offsetWidth) / 2), behavior: 'auto' })
  }, [sel])
  const tab = (id: DebriefSel, label: string, score: number | null) => {
    const under = score != null && score < p.target
    return (
      <li key={id}>
        <button type="button" className={x.tab} aria-current={sel === id ? 'page' : undefined} onClick={() => p.onSel(id)}>
          <span>{label}</span>
          {score != null && <span className={[x.tabScore, under ? x.tabUnder : ''].join(' ')}>{score}%{under && <span className={x.sr}>, under target</span>}</span>}
        </button>
      </li>
    )
  }
  return (
    <div className={x.wrap}>
      <nav className={x.tabsBar} aria-label="Debrief">
        <ul ref={tabsRef} className={x.tabs}>
          {tab('all', 'Overview', null)}
          {keys.map((k) => tab(k, SHORT[k], scoreOf(k)))}
        </ul>
      </nav>
      <div key={sel} className={x.body}>
        {sel === 'all' ? <Overview {...p} scoreOf={scoreOf} /> : <Skill {...p} k={sel} score={scoreOf(sel)} />}
      </div>
      <div className={x.source}><HowMade /></div>
    </div>
  )
}

/* ---------- 1. The verdict ---------- */

function Status({ score, target }: { score: number; target: number }) {
  const gap = target - score
  return <span className={[x.status, gap > 0 ? x.statusUnder : x.statusOk].join(' ')}>{gap > 0 ? `${gap} below target` : 'At target'}</span>
}

/** The skill and its score on the left; the professor's read (or, on the free plan, the takeaway) on the right. */
function Verdict({ title, score, target, read, listen, voice, plain, children }: {
  title: string; score: number | null; target: number; onChart: () => void
  read: string; listen?: string; voice?: Voice; plain?: boolean; children?: ReactNode
}) {
  return (
    <header className={x.verdict}>
      <div className={x.vLeft}>
        <h2 className={x.h2}>{title}</h2>
        {score != null && (
          <p className={x.vScore}><strong>{score}%</strong><span className={x.vMeta}><Status score={score} target={target} /><span>Target {target}%</span></span></p>
        )}
      </div>
      <div className={x.vRight}>
        {plain ? <p className={x.plainRead}>{read}</p> : (
          <figure className={x.says}>
            <blockquote className={x.voice}><p>{read}</p></blockquote>
            <figcaption className={x.by}>
              <span className={x.ava} aria-hidden="true"><Icon name="user" size={14} /></span>{PROFESSOR.name}
              {voice && <span className={x.hear}><HearProfessor text={listen ?? read} voice={voice} /></span>}
            </figcaption>
          </figure>
        )}
        {children}
      </div>
    </header>
  )
}

/* ---------- 2–3. The points ---------- */

/** One of the professor's points: what he says on the left, what happened in your visit on the right. */
function Card({ tone, label, text, why, expert, evidence, evidenceLabel = 'In your visit' }: {
  tone: 'main' | 'keep' | 'also'; label: string; text: string; why?: string; expert?: string; evidence?: ReactNode; evidenceLabel?: string
}) {
  return (
    <section className={[x.card, x['c_' + tone]].join(' ')} aria-label={label}>
      <div className={x.cardMain}>
        <p className={x.cardLabel}><Icon name={tone === 'keep' ? 'check' : 'info'} size={16} stroke={2.4} />{label}</p>
        <h3 className={x.cardTitle}>{text}</h3>
        {(why || expert) && (
          <dl className={x.explain}>
            {why && <div><dt>Why it matters</dt><dd>{why}</dd></div>}
            {expert && <div><dt>What I’d do</dt><dd>{expert}</dd></div>}
          </dl>
        )}
      </div>
      {evidence && (
        <div className={x.cardEv}>
          <p className={x.evLabel}>{evidenceLabel}</p>
          {evidence}
        </div>
      )}
    </section>
  )
}

/* ---------- 4. Next time ---------- */

function NextTime({ text, label = 'Next time' }: { text: string; label?: string }) {
  return (
    <section className={x.next} aria-label={label}>
      <p className={x.nextLabel}><Icon name="arrow" size={16} stroke={2.4} />{label}</p>
      <p className={x.nextText}>{text}</p>
    </section>
  )
}

function More({ label, open, children }: { label: string; open?: boolean; children: ReactNode }) {
  return (
    <details className={x.more} open={open}>
      <summary><Icon name="chevron" size={16} stroke={2.25} />{label}</summary>
      <div className={x.moreBody}>{children}</div>
    </details>
  )
}

function Upsell({ onUnlock }: { onUnlock: () => void }) {
  return (
    <section className={x.upsell} aria-label="Your professor's feedback">
      <div>
        <p className={x.upsellH}>See what your professor says about this skill</p>
        <p className={x.upsellT}>What to change, why it matters and what to do with your next patient, beside your answers. Your breakdown below stays free.</p>
      </div>
      <Button variant="learn" onClick={onUnlock}>Unlock with Premium</Button>
    </section>
  )
}

/* ---------- Breakdown rows ---------- */

type Row = { id: string; text: string; tone: 'ok' | 'bad' | 'warn'; word: string }
/** Every item of a skill, once: what you chose (right or not), then what the key expected and you left out. */
function rowsOf(c: BComp): { title: string; rows: Row[] }[] {
  return c.groups.map((g) => {
    const l = listsOf(g)
    const yours: Row[] = l.yours.map((q) => ({ id: q.id, text: q.text, tone: q.ok ? 'ok' : q.tone === 'wrong' ? 'bad' : 'warn', word: q.ok ? (q.word ? 'Accepted alternative' : 'Done') : q.unsafe ? 'Your choice, unsafe' : q.tone === 'wrong' ? 'Your choice, incorrect' : 'Your choice, not needed' }))
    const missed: Row[] = l.key.filter((q) => !q.ok).map((q) => ({ id: q.id, text: q.text, tone: q.unsafe ? 'bad' : 'warn', word: q.unsafe ? 'Missed, unsafe to miss' : 'Missed' }))
    const rows = [...yours, ...missed]
    return { title: g.title.replace(/ · .*$/, ''), rows: [...rows.filter((r) => r.tone !== 'ok'), ...rows.filter((r) => r.tone === 'ok')] }
  })
}
const ICON = { ok: 'check', bad: 'close', warn: 'info' } as const
function Rows({ rows, label }: { rows: Row[]; label?: string }) {
  if (!rows.length) return null
  return (
    <ul className={x.rows} aria-label={label}>
      {rows.map((r) => (
        <li key={r.id} className={[x.row, x['t_' + r.tone]].join(' ')}>
          <Icon name={ICON[r.tone]} size={15} stroke={2.5} className={x.rowIcon} />
          <span className={x.rowText}>{r.text}</span>
          <span className={x.rowWord}>{r.word}</span>
        </li>
      ))}
    </ul>
  )
}
const fixWord = (n: number) => (n ? `${n} to fix` : 'Nothing to fix')

/* ---------- Overview ---------- */

function Overview(p: Props & { scoreOf: (k: SkillKey) => number | null }) {
  const v = p.prof.visit
  return (
    <>
      <Verdict title="How the visit went" score={p.overall} target={p.target} onChart={p.onChart} read={v.opening}
        listen={[v.opening, ...v.chain.map((c) => c.text), v.oneThing].join(' ')} voice={p.voice} />
      <div className={x.ovGrid}>
        {v.chain.length > 0 && (
          <section className={x.ovMain} aria-labelledby="chain-h">
            <h3 id="chain-h" className={x.sectionH}>Skill by skill</h3>
            <ol className={x.chain}>
              {v.chain.map((c, i) => {
                const s = p.scoreOf(c.skill)
                return (
                  <li key={i} className={x.step}>
                    <span className={x.stepDot} aria-hidden="true" />
                    <button type="button" className={x.stepSkill} onClick={() => p.onSel(c.skill)}>
                      {NAME[c.skill]}{s != null && <span className={s < p.target ? x.tabUnder : ''}>{s}%</span>}<Icon name="chevron" size={16} stroke={2.25} />
                    </button>
                    <p className={x.stepText}>{c.text}</p>
                  </li>
                )
              })}
            </ol>
          </section>
        )}
        <aside className={x.ovSide}>
          <NextTime label="Next time" text={v.oneThing} />
          {v.strength && <p className={x.strength}><Icon name="check" size={16} stroke={2.4} />{v.strength}</p>}
          <section className={x.caseBox} aria-labelledby="case-h">
            <h3 id="case-h" className={x.sectionH}>The case</h3>
            <p>{p.happened}</p>
          </section>
        </aside>
      </div>
    </>
  )
}

/* ---------- One skill ---------- */

function Skill(p: Props & { k: SkillKey; score: number | null }) {
  const { k } = p
  if (k === 'doc' && p.doc) return <Doc {...p} d={p.doc} />
  if (k === 'hx' && p.review) return <History {...p} coach={p.review.coach} turns={p.review.turns} takeaway={p.review.takeaway} />
  const c = p.comps[SKILL_KEYS.indexOf(k)]
  if (!c || p.score == null) return <Verdict title={NAME[k]} score={null} target={p.target} onChart={p.onChart} read="Not tested with this patient." plain />
  if (k === 'hx' && isQuestions(c)) {
    const h = historyOf(c)
    const coach = coachFromKey(h.qs, h.req, plainTakeaway(c.takeaway))
    return <History {...p} coach={coach} takeaway={plainTakeaway(c.takeaway)} all={<QuestionLists qs={h.qs} req={h.req} />} allLabel={`See every question (${h.qs.length})`} />
  }
  const groups = rowsOf(c)
  const all = groups.flatMap((g) => g.rows)
  const byText = new Map(all.map((r) => [r.text, r]))
  const ev = (refs: string[]) => <Rows rows={refs.map((t) => byText.get(t)).filter((r): r is Row => !!r)} label="In your visit" />
  const skill: ProfSkill | undefined = p.prof.skills[k]
  const fix = all.filter((r) => r.tone !== 'ok').length
  const locked = p.free || !skill
  return (
    <>
      {locked
        ? <Verdict title={NAME[k]} score={p.score} target={p.target} onChart={p.onChart} read={`${plainTakeaway(c.takeaway)}`} plain />
        : <Points title={NAME[k]} score={p.score} target={p.target} onChart={p.onChart} skill={skill} evFor={ev} voice={p.voice} />}
      {p.free && <Upsell onUnlock={p.onUnlock} />}
      <More label={`See every item (${all.length}) · ${fixWord(fix)}`} open={locked}>
        {groups.map((g) => (
          <div key={g.title} className={x.group}>
            {groups.length > 1 && <h4 className={x.groupH}>{g.title}</h4>}
            <Rows rows={g.rows} label={g.title} />
          </div>
        ))}
      </More>
    </>
  )
}

/** The verdict, then the professor's points: the one that mattered most, what to keep, and next time. */
function Points({ title, score, target, onChart, skill, evFor, voice, evidenceLabel }: {
  title: string; score: number | null; target: number; onChart: () => void
  skill: ProfSkill; evFor: (refs: string[]) => ReactNode; voice?: Voice; evidenceLabel?: string
}) {
  // The same four parts as the Current debrief (data/professor.ts, Feedback): the first change leads, then what you did well.
  const moment = skill.change[0], keep = skill.well[0]
  const spoken = [skill.read, ...skill.change.map((c) => `${c.text} ${c.why} ${c.do}`), ...skill.well.map((w) => w.text), skill.next].join(' ')
  return (
    <>
      <Verdict title={title} score={score} target={target} onChart={onChart} read={skill.read} listen={spoken} voice={voice} />
      {moment && <Card tone="main" label={SECTION.change} text={moment.text} why={moment.why} expert={moment.do} evidence={evFor(moment.at)} evidenceLabel={evidenceLabel} />}
      {keep && <Card tone="keep" label={SECTION.well} text={keep.text} evidence={evFor(keep.at)} evidenceLabel={evidenceLabel} />}
      <NextTime label={SECTION.next} text={skill.next} />
    </>
  )
}

/* ---------- History taking ---------- */

function Bubbles({ turns, first }: { turns: Turn[]; first: string }) {
  return (
    <ol className={x.chat}>
      {turns.map((t) => (
        <li key={t.n} className={x.msg}>
          <p className={x.q}><span className={x.sr}>You, question {t.n}: </span>{t.q}</p>
          <p className={x.a}><span className={x.sr}>{first}: </span>{t.a}</p>
        </li>
      ))}
    </ol>
  )
}

function History(p: Props & { score: number | null; coach: Coach; turns?: Turn[]; takeaway: string; all?: ReactNode; allLabel?: string }) {
  const { coach } = p
  const turns = p.turns ?? []
  const at = (ns: number[]) => turns.filter((t) => ns.includes(t.n))
  const ev = (w: Coach['change'][number]) => w.at.length
    ? <Bubbles turns={at(w.at)} first={p.first} />
    : <p className={x.gap}><Icon name="info" size={15} stroke={2.5} /><span>Not in your conversation</span></p>
  const fix = p.historyFix ?? coach.change.length
  return (
    <>
      {p.free
        ? <Verdict title={NAME.hx} score={p.score} target={p.target} onChart={p.onChart} read={p.takeaway} plain />
        : <Verdict title={NAME.hx} score={p.score} target={p.target} onChart={p.onChart} read={coach.read} voice={p.voice}
            listen={[coach.read, ...coach.change.map((w) => `${w.text} ${w.why} ${w.do}`), coach.next].join(' ')} />}
      {p.free ? <Upsell onUnlock={p.onUnlock} /> : (
        <>
          {coach.change.slice(0, 1).map((w) => (
            <Card key={w.text} tone="main" label={SECTION.change} text={w.text} why={w.why} expert={w.do} evidence={ev(w)} evidenceLabel="In your conversation" />
          ))}
          {/* The rest in one quieter list, each opening on click, so only one card carries the weight. */}
          {coach.change.length > 1 && (
            <section className={[x.card, x.c_also, x.alsoCard].join(' ')} aria-labelledby="also-h">
              <p id="also-h" className={x.cardLabel}><Icon name="info" size={16} stroke={2.4} />Also work on</p>
              <ul className={x.also}>
                {coach.change.slice(1).map((w) => (
                  <li key={w.text}>
                    <details className={x.alsoItem}>
                      <summary><span>{w.text}</span><Icon name="chevron" size={16} stroke={2.25} /></summary>
                      <div className={x.alsoBody}>
                        <dl className={x.explain}>
                          <div><dt>Why it matters</dt><dd>{w.why}</dd></div>
                          <div><dt>What I’d do</dt><dd>{w.do}</dd></div>
                        </dl>
                        <div className={x.cardEv}><p className={x.evLabel}>In your conversation</p>{ev(w)}</div>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {coach.well.length > 0 && (
            <Card tone="keep" label={SECTION.well} text={coach.well[0].text}
              evidence={coach.well.length > 1 ? <ul className={x.keepList}>{coach.well.slice(1).map((kp) => <li key={kp.text}><Icon name="check" size={15} stroke={2.5} />{kp.text}</li>)}</ul> : undefined}
              evidenceLabel="Also good" />
          )}
          <NextTime label={SECTION.next} text={coach.next} />
        </>
      )}
      {p.turns
        ? <More label={`Read the whole conversation (${turns.length} questions) · ${fixWord(fix)}`} open={p.free}><Bubbles turns={turns} first={p.first} /></More>
        : p.all ? <More label={p.allLabel ?? 'See every question'} open={p.free}>{p.all}</More> : null}
    </>
  )
}

/* ---------- Documentation ---------- */

function Doc(p: Props & { score: number | null; d: DocReview }) {
  const { d } = p
  const skill = p.prof.skills.doc
  const field = (k: string) => d.fields.find((f) => f.k === k)
  const item = (id: string) => d.items.find((it) => it.id === id)
  const tone = (it: DocReview['items'][number]): Row['tone'] => (it.status === 'met' ? 'ok' : 'warn')
  // 16 Nov: a point's refs name one of the 10 items (item:id) or one field's note (note:k), as in the Current debrief.
  const evFor = (refs: string[]) => {
    const its = refs.filter((r) => r.startsWith('item:')).map((r) => item(r.slice(5))).filter((it): it is DocReview['items'][number] => !!it)
    const keys = [...new Set([...refs.filter((r) => r.startsWith('note:')).map((r) => r.slice(5)), ...its.flatMap((it) => it.fields)])]
    return (
      <div className={x.evStack}>
        {keys.map(field).map((f) => f && (
          <div key={f.k} className={x.noteQuote}>
            <span className={x.noteLabel}>{f.tab}: {f.name}</span>
            <p>{f.yours || 'Not written.'}</p>
            {f.flag && <p className={x.flag}><Icon name="info" size={15} stroke={2.5} /><span><strong>Written, not done.</strong> {f.flag}</span></p>}
          </div>
        ))}
        <Rows rows={its.map((it) => ({ id: it.id, text: it.name, tone: tone(it), word: statusWord(it, d.fields) }))} label="In your chart" />
      </div>
    )
  }
  const parts = <p className={x.parts}>{d.parts.map((pt) => <span key={pt.label}>{pt.label} <strong>{pt.got}</strong>/{pt.of}</span>)}</p>
  const met = d.quality.filter((q) => q.met).map((q) => q.text.toLowerCase())
  const unmet = d.quality.filter((q) => !q.met).map((q) => q.text.toLowerCase())
  return (
    <>
      {p.free || !skill
        ? <Verdict title={NAME.doc} score={p.score} target={p.target} onChart={p.onChart} read={p.free ? docFacts(d) : d.takeaway} plain>{!p.free && parts}</Verdict>
        : <Points title={NAME.doc} score={p.score} target={p.target} onChart={p.onChart} skill={skill} evFor={evFor} voice={p.voice} evidenceLabel="In your chart" />}
      {p.free && <Upsell onUnlock={p.onUnlock} />}
      <More label="See your whole chart beside the model answers" open={p.free}>
        {!p.free && parts}
        <p className={x.groupH}>{d.day}</p>
        {d.items.map((it) => (
          <div key={it.id} className={x.soap}>
            <h4 className={x.groupH}>{it.name} <span className={x.noteLabel}>{statusWord(it, d.fields)}</span></h4>
            {it.fields.map(field).map((f) => f && (
              <div key={f.k} className={x.notes}>
                <div><span className={x.noteLabel}>{f.tab}: {f.name} · You wrote</span><p className={x.note}>{f.yours || 'Not written.'}</p></div>
                <div><span className={x.noteLabel}>Model answer</span><p className={[x.note, x.noteModel].join(' ')}>{f.model}</p></div>
              </div>
            ))}
          </div>
        ))}
        {!p.free && <><h4 className={x.groupH}>How it reads</h4>
        {met.length > 0 && <p className={x.note}>Reads well: {met.join(', ')}.</p>}
        {unmet.length > 0 && <p className={x.note}>Not yet: {unmet.join(', ')}.</p>}</>}
      </More>
    </>
  )
}
