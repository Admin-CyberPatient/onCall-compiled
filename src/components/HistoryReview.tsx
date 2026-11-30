// Breakdown › History taking (12 Nov). Led by the professor's feedback (Samyak: "if a professor was sitting next to you
// observing how you were conducting history taking… how would they… give you feedback… that is exactly how I want
// history taking to be organized… so much scrolling, so much reading"): one sentence on how it went, what to keep
// doing, the moments that mattered (your words, the patient's answer, why it matters, what to say instead) and one
// thing to take away. The evidence sits folded underneath, in one of two forms:
// 1. HistoryLists: from the case's answer key, as on CyberPatient's live feedback page. Your questions (All · Required
//    · Relevant · Not needed) beside the case's required questions, each marked Asked or Not asked.
// 2. HistoryReviewView: from a recorded conversation with the AI patient. The conversation sits beside the
//    professor's feedback (Samyak, 12 Nov: "while they're reading the professor's feedback, they can also look at their
//    conversation"). Pointing at a point lights up the questions it's about and scrolls the conversation to them;
//    clicking a question number pins it. Narrower screens fold the conversation below; a question number opens it there.
import { useEffect, useRef, useState } from 'react'
import type { Coach, HistoryReview, Turn } from '../data/historyReview'
import { SECTION } from '../data/professor'
import { HearProfessor } from './AskProfessor'
import type { Voice } from './speech'
import { Icon, Segmented } from './basics'
import h from './historyReview.module.css'
import { PROFESSOR } from '../data/professorLook'

/* ---------- The professor's feedback ---------- */

const say = (t: string) => `“${t.replace(/^“|”$/g, '')}”`

/** Ties the feedback to the conversation beside it: which point is active, and what pointing at or choosing one does. */
export interface TalkLink { active: string | null; hover: (id: string | null) => void; pick: (id: string, n: number) => void }

export function ProfessorFeedback({ coach, turns = [], patient, voice, link }: { coach: Coach; turns?: Turn[]; patient: string; voice?: Voice; link?: TalkLink }) {
  const turn = (n: number) => turns.find((t) => t.n === n)
  const spoken = [coach.read, ...coach.change.map((w, i) => `${i + 1}. ${w.text} ${w.why} ${w.do}`), coach.next].join(' ')
  // A point's hover area, when it's linked to the conversation.
  const hov = (id: string) => link ? { onMouseEnter: () => link.hover(id), onMouseLeave: () => link.hover(null) } : {}
  const on = (id: string) => link?.active === id ? h.lit : ''
  // A question number: a button when linked, plain text otherwise.
  const Q = ({ id, n, children }: { id: string; n: number; children: React.ReactNode }) => link
    ? <button type="button" className={h.qRef} onClick={() => link.pick(id, n)} onFocus={() => link.hover(id)} onBlur={() => link.hover(null)} aria-label={`Show question ${n} in your conversation`}>{children}</button>
    : <>{children}</>
  return (
    <section className={h.prof} aria-labelledby="prof-h">
      <div className={h.profHead}>
        <h4 id="prof-h" className={h.profTitle}>{PROFESSOR.name}’s feedback</h4>
        {voice && <HearProfessor text={spoken} voice={voice} />}
      </div>
      <p className={h.opening}>{coach.read}</p>

      {coach.well.length > 0 && (
        <div className={h.block}>
          <h5 className={h.bHead}>{SECTION.well}</h5>
          <ul className={h.keep}>
            {coach.well.map((k, i) => (
              <li key={k.text} className={[h.kItem, on('k' + i)].join(' ')} data-lit={link?.active === 'k' + i || undefined} {...hov('k' + i)}>
                <span className={h.kMark} aria-hidden="true"><Icon name="check" size={12} stroke={2.75} /></span>
                <span>{k.text}{k.at.length > 0 && <> <span className={h.ref}>{k.at.length === 1 ? 'Question' : 'Questions'} {k.at.map((n, j) => <span key={n}>{j > 0 && ' and '}<Q id={'k' + i} n={n}>{n}</Q></span>)}</span></>}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {coach.change.length > 0 && (
        <div className={h.block}>
          <h5 className={h.bHead}>{SECTION.change}</h5>
          <ol className={h.work}>
            {coach.change.map((w, i) => {
              const ts = w.at.map(turn).filter((t): t is Turn => !!t)
              const id = 'w' + i
              return (
                <li key={w.text} className={[h.wItem, on(id)].join(' ')} data-lit={link?.active === id || undefined} {...hov(id)}>
                  <span className={h.wNum} aria-hidden="true">{i + 1}</span>
                  <div className={h.wBody}>
                    <h6 className={h.wTitle}>{w.text}</h6>
                    {ts.length > 0 && ts.length <= 2 && (
                      <div className={h.moment}>
                        {ts.map((t) => (
                          <p key={t.n}><span className={h.mWho}>You, <Q id={id} n={t.n}>question {t.n}</Q>:</span>{say(t.q)}<br /><span className={h.mWho}>{patient}:</span>{say(t.a)}</p>
                        ))}
                      </div>
                    )}
                    {ts.length > 2 && (
                      <div className={h.moment}>
                        <p><span className={h.mWho}>You, <Q id={id} n={ts[0].n}>questions {ts[0].n} to {ts[ts.length - 1].n}</Q>:</span>{ts.map((t) => say(t.q)).join(' ')}</p>
                      </div>
                    )}
                    <p className={h.why}>{w.why}</p>
                    <p className={h.try}><span className={h.tryWord}>What I’d do</span>{w.do}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      )}

      <p className={h.takeaway}><span className={h.tryWord}>{SECTION.next}</span>{coach.next}</p>
    </section>
  )
}

/** The professor's feedback for a history taken from the case key (no recording): built from the key itself. */
export function coachFromKey(qs: HQ[], req: HReq[], opening: string): Coach {
  const missed = req.filter((r) => r.status !== 'asked')
  const extra = qs.filter((q) => q.tag === 'irrelevant')
  // 16 Nov: the same four parts as every skill (data/professor.ts). Nothing in "What you did well": a count of
  // questions asked isn't a habit, and the key alone can't say how they were asked.
  const change: Coach['change'] = missed.slice(0, extra.length ? 2 : 3).map((r) => ({
    text: r.status === 'unclear' ? `You didn’t get a clear answer to ${say(r.text)}` : `You didn’t ask ${say(r.text)}`,
    why: r.note ?? 'With this patient you need the answer, because it changes what happens next.',
    do: `Ask it in plain words: ${say(r.text)}, and follow up the answer.`,
    at: [],
  }))
  if (extra.length) change.push({ text: `${extra.length === 1 ? 'One question' : `${extra.length} questions`} didn’t help with this patient.`, why: `${extra.map((q) => say(q.q)).join(' ')} didn’t change what happened next, and every question costs time.`, do: 'Before you ask, think: will the answer change what I do next?', at: [] })
  return {
    read: opening,
    well: [],
    change,
    next: missed.length ? 'Before you finish, run through the required questions for this complaint and ask the ones you haven’t.' : 'Keep the same order with a sicker patient, and ask about their worries early.',
  }
}

/* ---------- 1. From the case key ---------- */

export interface HQ { q: string; tag: 'required' | 'relevant' | 'irrelevant'; issues: string[]; note?: string }
export interface HReq { text: string; status: 'asked' | 'unclear' | 'missed'; turns: number[]; note?: string }
const QTAG = { required: 'Required', relevant: 'Relevant', irrelevant: 'Not needed' } as const

export function HistoryLists({ qs, req, opening, patient }: { qs: HQ[]; req: HReq[]; opening: string; patient: string }) {
  return (
    <div className={h.wrap}>
      <ProfessorFeedback coach={coachFromKey(qs, req, opening)} patient={patient} />
      <details className={h.more}>
        <summary>See every question you asked</summary>
        <QuestionLists qs={qs} req={req} />
      </details>
    </div>
  )
}

export function QuestionLists({ qs, req }: { qs: HQ[]; req: HReq[] }) {
  const [f, setF] = useState<'all' | HQ['tag']>('all')
  const n = (t: HQ['tag']) => qs.filter((q) => q.tag === t).length
  const shown = qs.filter((q) => f === 'all' || q.tag === f)
  const missed = req.filter((r) => r.status !== 'asked')
  const asked = req.length - missed.length
  return (
    <div className={h.wrap}>
      <div className={h.switch}><Segmented small label="Show your questions" value={f} onChange={setF} options={[
        { id: 'all', label: `All (${qs.length})` }, { id: 'required', label: `Required (${n('required')})` },
        { id: 'relevant', label: `Relevant (${n('relevant')})` }, { id: 'irrelevant', label: `Not needed (${n('irrelevant')})` },
      ]} /></div>
      <div className={h.lists}>
        <section className={h.col} aria-label="Your questions">
          <h4 className={h.cHead}>You asked {qs.length} {qs.length === 1 ? 'question' : 'questions'}</h4>
          <ul className={h.qList} aria-live="polite">
            {shown.map((q, i) => (
              <li key={q.q + i} className={[h.qRow, q.tag === 'irrelevant' ? h.qBad : ''].join(' ')}>
                <span className={h.qText}>{q.q}</span>
                <span className={h.qTag}>{QTAG[q.tag]}</span>
                {q.note && <span className={h.qNote}>{q.note}</span>}
              </li>
            ))}
          </ul>
        </section>
        {/* As on the live page: only the required questions not asked, with how many were. */}
        <section className={[h.col, h.colReq].join(' ')} aria-label="Required questions not asked">
          <h4 className={h.cHead}>Required questions not asked ({missed.length})</h4>
          <p className={h.cSub}>This case requires {req.length}. You asked {asked}.</p>
          {missed.length ? (
            <ul className={h.points}>
              {missed.map((r) => (
                <li key={r.text} className={[h.point, h.fix].join(' ')}>
                  <div className={h.pRow}>
                    <span className={h.mark} aria-hidden="true"><Icon name="info" size={12} stroke={2.75} /></span>
                    <span className={h.pBody}>
                      <span className={h.pText}>{r.text}</span>
                      {r.note && <span className={h.pNote}>{r.note}</span>}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className={h.cSub}>None. You asked every required question.</p>}
        </section>
      </div>
    </div>
  )
}

/* ---------- 2. From a recorded conversation ---------- */
// 12 Nov (Samyak: "remove the checklist thing… the students don't need to see this… I want the users to be able to
// see their full conversation, but… take it out of the checklist"): the professor's feedback, then the conversation
// on its own, folded, as it was said. The checklist and its score parts still drive the score and the feedback behind
// the scenes (data/historyReview.ts); learners don't see them.

export function HistoryReviewView({ r, patient, voice }: { r: HistoryReview; patient: string; voice?: Voice }) {
  const still = () => document.documentElement.dataset.motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches
  const [hover, setHover] = useState<string | null>(null)
  const [pin, setPin] = useState<string | null>(null)
  // Open beside the feedback on wide screens; folded below it on narrower ones.
  const [open, setOpen] = useState(() => matchMedia('(min-width: 1101px)').matches)
  // Beside the feedback the conversation is always open; keep it so when the window widens.
  useEffect(() => {
    const mq = matchMedia('(min-width: 1101px)')
    const on = () => { if (mq.matches) setOpen(true) }
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  const box = useRef<HTMLOListElement>(null)
  const [jump, setJump] = useState<number | null>(null)
  // Once the folded conversation has opened, bring the chosen question into view.
  useEffect(() => {
    if (jump == null || !open) return
    document.getElementById(`turn-${jump}`)?.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' })
    setJump(null)
  }, [jump, open]) // eslint-disable-line react-hooks/exhaustive-deps
  const turnsOf = (id: string | null): number[] => {
    if (!id) return []
    const i = Number(id.slice(1))
    return (id[0] === 'k' ? r.coach.well[i]?.at : r.coach.change[i]?.at) ?? []
  }
  const active = hover ?? pin
  const lit = new Set(turnsOf(active))
  const side = () => matchMedia('(min-width: 1101px)').matches

  // Wide screens: scroll the conversation panel (not the page) to the first question of the active point.
  useEffect(() => {
    const el = box.current
    const first = turnsOf(active)[0]
    if (!el || first == null || !side()) return
    const t = el.querySelector<HTMLElement>(`[data-n="${first}"]`)
    if (t) el.scrollTo({ top: t.offsetTop - 8, behavior: still() ? 'auto' : 'smooth' })
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps

  const link: TalkLink = {
    active,
    hover: setHover,
    pick: (id, n) => {
      setPin(pin === id ? null : id)
      if (side()) return
      // Narrower screens: open the conversation below and bring that question into view.
      setOpen(true)
      setJump(n)
    },
  }

  return (
    <div className={h.split}>
      <ProfessorFeedback coach={r.coach} turns={r.turns} patient={patient} voice={voice} link={link} />
      <details className={h.convo} open={open || undefined} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
        <summary className={h.convoSum} onClick={(e) => { if (side()) e.preventDefault() }}>
          <span className={h.convoTitle}>Your conversation</span>
          <span className={h.convoHint}>{active ? (lit.size ? 'The questions this point is about' : 'You didn’t ask about this') : `${r.turns.length} questions · point at the feedback to find them here`}</span>
        </summary>
        <ol ref={box} className={h.talk} aria-label="Your conversation">
          {r.turns.map((t) => (
            <li key={t.n} id={`turn-${t.n}`} data-n={t.n} className={[h.turn, lit.has(t.n) ? h.turnOn : '', active && !lit.has(t.n) ? h.turnDim : ''].join(' ')}>
              <span className={h.n}>{t.n}</span>
              <div className={h.tBody}>
                <p className={h.you}>{t.q}</p>
                <p className={h.them}><span className={h.who}>{patient}</span>{t.a}</p>
              </div>
            </li>
          ))}
        </ol>
      </details>
    </div>
  )
}
