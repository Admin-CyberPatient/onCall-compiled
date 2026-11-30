// The professor's guidance on one competency, in the competency side panel (Samyak's comment, 9 Nov). Never labelled AI.
// Distilled and typeset 11 Nov (Samyak, /impeccable: "very hard to read right now"): three parts, each with one job.
// 1. Where you stand: the average, large, and one short line (patients, target, the pattern if there is one).
// 2. The habit to build: the one thing to do differently, set as the professor's advice, the panel's main point.
// 3. Where the points went: one entry per patient: what kind of slip and who, then the item, then why.
// "Who to see again" sits above it in the panel, so the guidance doesn't repeat who to visit.
import type { SkillGuidance as G } from '../data/skillGuidance'
import g from './skillGuidance.module.css'

const TONE: Record<string, string> = { Missed: g.missed, 'Wrong choice': g.wrong, 'Not needed': g.missed }

export function SkillGuidance({ g: x }: { g: G }) {
  const TARGET = x.target
  const gap = TARGET - x.avg
  const stand = `${x.count === 1 ? '1 patient' : `across ${x.count} patients`} · ${gap > 0 ? `${gap} under the ${TARGET}% target` : `at the ${TARGET}% target`}`
  return (
    <div className={g.wrap}>
      <p className={g.stand}><span className={g.avg}>{x.avg}%</span><span className={g.standLine}>{stand}</span></p>
      {x.pattern && <p className={g.pattern}>{x.pattern}</p>}

      <div className={g.habit}>
        <h4 className={g.label}>The habit to build</h4>
        <p className={g.habitText}>{x.habit}</p>
      </div>

      {x.steps.length > 0 && (
        <div className={g.points}>
          <h4 className={g.label}>Where the points went</h4>
          <ul className={g.list}>
            {x.steps.map((st) => (
              <li key={st.patient + st.text} className={g.item}>
                <span className={g.meta}><span className={TONE[st.kind] ?? ''}>{st.kind}</span> · {st.patient}</span>
                <span className={g.what}>{st.text}</span>
                {st.note && <span className={g.why}>{st.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
