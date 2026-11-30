// "How to score higher": the professor's plan from this visit's debrief (Samyak's comment on the published prototype, 9 Nov).
// For each skill under target in this visit: what to change, the steps that cost points, a reading for it, and a way to
// ask the professor. Presented as the professor, never as an "AI" feature (no sparkle icons).
// Prototype: built from the case's breakdown and debrief text. Production: the professor (an AI model, the dev team's
// call) answers from the case's structured answer key, coaching notes and tagged readings (11_Backend_Handoff.md §21).
import { AskProfessor } from './AskProfessor'
import { Icon } from './basics'
import type { Voice } from './speech'
import s from './scorePlan.module.css'

export interface PlanStep { kind: string; text: string; note?: string }
/** `coach`: the case's coaching note for this skill, written by faculty (09 §6). */
export interface PlanSkill { name: string; score: number; target: number; takeaway: string; steps: PlanStep[]; reading?: { title: string; note?: string }; coach?: string }

export function ScorePlan({ skills, patient, voice, onRead, more, locked, onUnlock, hints }: {
  skills: PlanSkill[]; patient: string; voice: Voice; onRead: () => void
  /** Reading left over after each skill has its own. */
  more?: { title: string; note?: string }[]
  /** Free plan: the first skill only, then an upgrade line. */
  locked?: boolean; onUnlock?: () => void
  /** Hints only (set per case): where points went, not the answers. */
  hints?: boolean
}) {
  if (!skills.length) {
    return <p className={s.none}>Every skill was at target in this visit. To score higher still, see this patient again and aim to have nothing to fix in the Breakdown.</p>
  }
  const shown = locked ? skills.slice(0, 1) : skills
  return (
    <div className={s.wrap}>
      {hints && <p className={s.hintsLine}>For this patient your professor gives hints, not answers, so the next visit is still yours to work out.</p>}
      <ol className={s.list}>
        {shown.map((k, n) => {
          const head = (
            <div className={s.head}>
              <span className={s.name}>{k.name}</span>
              <span className={s.score}>{k.score}%</span>
              <span className={s.gap}>{k.target - k.score} points to target</span>
            </div>
          )
          // Distilled 11 Nov (Samyak: "a div inside of a div inside of a div"): no grey box, no tip box, no boxed links.
          // Each skill reads top to bottom: what happened, what you missed, the tip, read, ask. The step note is dropped
          // when the tip says the same thing.
          const body = (<>
            <p className={s.take}>{k.takeaway}</p>
            {k.steps.length > 0 && (
              <ul className={s.steps}>
                {k.steps.map((st) => <li key={st.text}><span className={s.kind}>{st.kind}:</span> {st.text}{st.note && !k.coach ? <span className={s.stepNote}>{st.note}</span> : null}</li>)}
              </ul>
            )}
            {k.coach && <p className={s.coach}><span className={s.kind}>Professor’s tip:</span> {k.coach}</p>}
            {k.reading && (
              <button type="button" className={s.read} onClick={onRead}>
                <Icon name="book" size={16} /><span><span className={s.readT}>Read: {k.reading.title}</span></span>
              </button>
            )}
            <AskProfessor patient={patient} voice={voice} label="Ask your professor"
              explain={`To lift ${k.name.toLowerCase()} from ${k.score}% to ${k.target}%: ${k.takeaway} ${k.coach ? k.coach + ' ' : ''}${k.steps.map((st) => `${st.kind}: ${st.text}.`).join(' ')}`}
              mistake={{ chose: k.steps[0]?.text ?? k.takeaway, why: k.steps[0]?.note ?? k.takeaway, should: k.takeaway }}
              opener={`Ask me how to score higher in ${k.name.toLowerCase()} with ${patient}: what to do first, why it matters, how to remember it.`} />
          </>)
          // Critique 10 Nov: the lowest skill open, the others folded to one line each.
          return n === 0
            ? <li key={k.name} className={s.skill}>{head}{body}</li>
            : <li key={k.name} className={s.skill}><details className={s.fold}><summary>{head}<Icon name="chevron" size={16} /></summary>{body}</details></li>
        })}
      </ol>
      {locked && skills.length > 1 && (
        <p className={s.lock}><Icon name="lock" size={14} /> {skills.length - 1} more {skills.length - 1 === 1 ? 'skill' : 'skills'} in your plan with Premium. <button type="button" className={s.link} onClick={onUnlock}>See what Premium adds</button></p>
      )}
      {more && more.length > 0 && (
        <div className={s.more}>
          <p className={s.moreH}>More reading</p>
          <ul className={s.moreList}>
            {more.map((m) => <li key={m.title}><button type="button" className={s.read} onClick={onRead}><Icon name="book" size={16} /><span><span className={s.readT}>{m.title}</span>{m.note ? <span className={s.readNote}>{m.note}</span> : null}</span></button></li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
