// What's inside the ⓘ beside every Competency map (16 Nov, Samyak: "just a wall of text and not readable at all… I just
// want it not to be a wall of text"). One line on what the six skills are, then two labelled rows: how a score is made,
// and what it's measured against. The EPA numbers themselves are on the radar, so they aren't repeated here.
import t from './infotip.module.css'

export function MapInfo({ score, target }: { score: string; target: string }) {
  return (
    <span className={t.mapInfo}>
      <span className={t.lead}>Each skill is an EPA: a task a new doctor is trusted to do on day one of residency (AAMC, AFMC).</span>
      <span className={t.rows}>
        <span className={t.row}><span className={t.key}>Score</span><span>{score}</span></span>
        <span className={t.row}><span className={t.key}>Target</span><span>{target}</span></span>
      </span>
    </span>
  )
}
