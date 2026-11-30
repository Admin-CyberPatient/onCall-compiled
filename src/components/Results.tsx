// Competency results: one headline number and sentence, the radar, and a breakdown list that drives it.
// Pattern from results screens on Mobbin (v0 UXBooster, Plane, Fiverr): chart and list side by side,
// each row with a bar and a target marker, and one clear "focus next".
import { useState } from 'react'
import { Icon, Tag } from './basics'
import { Radar, type CompScore } from './Radar'
import x from './results.module.css'

const NAMES = ['History taking', 'Physical exam', 'Decision making', 'Management', 'Treatment', 'Documentation']
const TARGET = 80

/** `stacked` puts the radar above the list, for narrow columns (Home). */
export function CompetencyResults({ scores, onPick, ink = 'var(--learn)', caption, stacked = false }: { scores: CompScore[]; onPick?: (i: number) => void; ink?: string; caption: string; stacked?: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const scored = scores.map((c, i) => ({ ...c, i })).filter((c) => c.score != null) as { score: number; n: number; i: number }[]
  const overall = scored.length ? Math.round(scored.reduce((a, c) => a + c.score, 0) / scored.length) : null
  const atTarget = scored.filter((c) => c.score >= TARGET).length
  const focus = scored.filter((c) => c.score < TARGET).sort((a, b) => a.score - b.score)[0]

  return (
    <div className={[x.wrap, stacked ? x.stacked : ''].join(' ')}>
      <div className={x.summary}>
        <p className={x.big}>{overall ?? '–'}<span>%</span></p>
        <div className={x.sumText}>
          <p className={x.sumLine}>Overall · target {TARGET}%</p>
          <p className={x.sumSub}>
            {atTarget === NAMES.length ? 'Every skill is at target.' : `${atTarget} of ${NAMES.length} skills at target.`}
            {focus && <> Focus next: <strong>{NAMES[focus.i]}</strong>.</>}
          </p>
        </div>
      </div>
      <div className={x.body}>
        <div className={x.chart}>
          <Radar scores={scores} simple ink={ink} maxWidth={300} active={active} noLegend caption={caption} />
          <ul className={x.key} aria-hidden="true">
            <li><span className={x.keyNow} style={{ background: ink }} />You</li>
            <li><span className={x.keyTarget} />Target {TARGET}%</li>
          </ul>
        </div>
        <ul className={x.list}>
          {scores.map((c, i) => {
            const s = c.score
            const met = s != null && s >= TARGET
            const Row = onPick ? 'button' : 'div'
            return (
              <li key={i}>
                <Row type={onPick ? 'button' : undefined} className={[x.row, onPick ? x.rowBtn : ''].join(' ')}
                  onClick={onPick ? () => onPick(i) : undefined}
                  onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                  aria-label={`${NAMES[i]}: ${s == null ? 'not scored yet' : `${s}%, ${met ? 'at target' : `${TARGET - s} points to target`}`}${onPick ? '. See who to see again.' : ''}`}>
                  <span className={x.name}>
                    {NAMES[i]}
                    {focus?.i === i && <Tag tone="learn">Focus next</Tag>}
                  </span>
                  <span className={x.score}>
                    {s == null ? <span className={x.none}>Not yet</span> : <>{met && <Icon name="check" size={14} stroke={2.5} />}{s}%</>}
                  </span>
                  <span className={x.track} aria-hidden="true">
                    {s != null && <span className={x.fill} style={{ width: s + '%', background: met ? ink : 'color-mix(in srgb, ' + ink + ' 55%, var(--hair))' }} />}
                    <span className={x.tick} style={{ left: TARGET + '%' }} />
                  </span>
                  {onPick && <span className={x.chev} aria-hidden="true"><Icon name="chevron" size={16} /></span>}
                </Row>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
