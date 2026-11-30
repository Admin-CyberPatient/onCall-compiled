// "How this feedback was made" (16 Nov). 21 §8 asked for one paragraph on every debrief; Samyak, the same day: "too text
// heavy… taking up a lot of height… too much to read". Now one line that keeps the claim in view (the AAMC and AFMC
// standards), and a disclosure with three short rows: what each part of the debrief rests on. The full document titles
// and years sit at the bottom of the open state, which 22 allows ("if the note has a more state").
import { Icon } from './basics'
import { HOW_MADE } from '../data/professor'
import s from './howMade.module.css'

/** `inline`: shown open as a quiet block, for the space under the Whole visit table (17 Nov, Samyak: "we have this
 *  empty space here, can you add the how this feedback was made there?"). Elsewhere it stays a one-line disclosure. */
export function HowMade({ inline = false }: { inline?: boolean }) {
  if (inline) return (
    <section className={s.inline} aria-labelledby="how-made-h">
      <h4 id="how-made-h" className={s.inH}><span className={s.ico} aria-hidden="true"><Icon name="info" size={15} /></span>{HOW_MADE.title}</h4>
      <p className={s.inLine}>{HOW_MADE.line}.</p>
      <dl className={s.inRows}>
        {HOW_MADE.rows.map((r) => (
          <div key={r.what} className={s.inRow}>
            <dt className={s.what}>{r.what}</dt>
            <dd className={s.from}>{r.from}</dd>
          </div>
        ))}
      </dl>
      <p className={s.inRefs}>{HOW_MADE.refs}</p>
    </section>
  )
  return (
    <details className={s.wrap}>
      <summary className={s.sum}>
        <span className={s.ico} aria-hidden="true"><Icon name="info" size={16} /></span>
        <span className={s.sumText}>
          <span className={s.title}>{HOW_MADE.title}</span>
          <span className={s.line}>{HOW_MADE.line}</span>
        </span>
        <span className={s.chev} aria-hidden="true"><Icon name="down" size={16} /></span>
      </summary>
      <dl className={s.rows}>
        {HOW_MADE.rows.map((r) => (
          <div key={r.what} className={s.row}>
            <dt className={s.what}>{r.what}</dt>
            <dd className={s.from}>{r.from}</dd>
          </div>
        ))}
      </dl>
      <p className={s.refs}>{HOW_MADE.refs}</p>
    </details>
  )
}
