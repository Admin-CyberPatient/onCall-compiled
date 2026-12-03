// Patient cards (Home top card, rotation tiles, shift cards) and the phase path.
import type { ReactNode } from 'react'
import { Icon, Portrait } from './basics'
import { InfoTip } from './InfoTip'
import p from './patient.module.css'

export interface CardPatient { name: string; age: number | string; sex: string; complaint: string; portrait: string | null; setting?: string | null }

/** The large card from OptC's rotation lane: portrait left, name, meta, opening words, status line, actions. */
/** `arrive` (12 Nov, Home): the card lands, the portrait rises into its frame, then the lines come in one after another
 *  and the complaint pops in as if the patient has just said it (same feel as the shift cards and Your path). */
/** `badge` sits on the portrait's corner; `extra` goes under `line` (12 Nov: a corner label and an extra line). */
/** `flat` (12 Nov): on phones the hero becomes the bottom of the card it sits in (full bleed), not a box inside it. */
export function HeroPatient({ pt, title, meta, line, actions, tone = 'learn', arrive, badge, extra, flat }: { pt: CardPatient; title: ReactNode; meta: ReactNode; line?: ReactNode; actions: ReactNode; tone?: 'learn' | 'perform' | 'neutral'; arrive?: boolean; badge?: ReactNode; extra?: ReactNode; flat?: boolean }) {
  return (
    <article className={[p.hero, tone === 'perform' ? p.heroPerform : tone === 'neutral' ? p.heroNeutral : '', arrive ? p.heroArrive : '', flat ? p.heroFlat : ''].join(' ')} aria-label={pt.name} data-tour="patient">
      <span className={p.heroImg}><Portrait src={pt.portrait} name={pt.name} position="center 20%" />{badge && <span className={p.heroBadge}>{badge}</span>}</span>
      <div className={p.heroBody}>
        <h3 className={p.heroH3}>{title}</h3>
        <p className={p.meta}>{meta}</p>
        <blockquote className={p.quote}>“{pt.complaint}”</blockquote>
        {line && <p className={p.line}>{line}</p>}
        {extra}
        {actions != null && <div className={p.actions}>{actions}</div>}
      </div>
    </article>
  )
}

export type TileState = 'new' | 'paused' | 'seen' | 'locked' | 'premium'
/** A rotation patient tile. The competency map for a patient lives on the patient page, not here. */
/** `index` (12 Nov): pass it to have the tile arrive in turn, like the shift cards (Your path on Rotations). */
export function PatientTile({ pt, state, statusText, onOpen, phaseLabel, compact, index }: { pt: CardPatient; state: TileState; statusText: string; onOpen: () => void; phaseLabel?: string; compact?: boolean; index?: number }) {
  const locked = state === 'locked' || state === 'premium'
  return (
    <li className={[p.tile, compact ? p.compact : '', locked ? p.tileLocked : '', state === 'paused' ? p.tilePaused : '', index != null ? p.tileArrive : ''].join(' ')} style={index != null ? { ['--i' as string]: index } : undefined}>
      <button type="button" className={p.tileBtn} onClick={onOpen} disabled={state === 'locked'} aria-label={`${pt.name}, ${pt.age}. ${statusText}.${state === 'locked' ? '' : ' Open patient page.'}`}>
        <span className={p.tileImgWrap}>
          <Portrait src={pt.portrait} name={pt.name} className={p.tileImg} />
          {locked && <span className={p.lockBadge} aria-hidden={compact}><Icon name="lock" size={compact ? 12 : 14} />{compact ? '' : state === 'premium' ? 'Premium' : 'Locked'}</span>}
        </span>
        <span className={p.tileBody}>
          {phaseLabel && <span className={p.phase}>{phaseLabel}</span>}
          <span className={p.tileName}>{compact ? pt.name : `${pt.name}, ${pt.age}`}</span>
          {pt.setting && <span className={p.tilePlace}><Icon name="pin" size={12} stroke={2} />{pt.setting}</span>}
          {!compact && <span className={p.tileQuote}>“{pt.complaint}”</span>}
          <span className={[p.status, state === 'seen' ? p.statusSeen : state === 'paused' ? p.statusPaused : ''].join(' ')}>
            {state === 'seen' && <Icon name="check" size={14} stroke={2.5} />}{statusText}
          </span>
        </span>
      </button>
    </li>
  )
}

/** OptC's shift card: portrait, setting, name, opening words, See patient. Never the rotation or body system. */
export function ShiftCard({ pt, action, badge, done }: { pt: CardPatient; action: ReactNode; badge?: ReactNode; done?: ReactNode }) {
  return (
    <li className={[p.shift, done ? p.shiftDone : ''].join(' ')}>
      <span className={p.shiftImg}><span className={p.shiftSq}><Portrait src={pt.portrait} name={pt.name} className={p.shiftPic} position="center 12%" /></span></span>
      <div className={p.shiftBody}>
        <p className={p.room}><Icon name="pin" size={12} stroke={2} />{pt.setting}{badge}</p>
        <h2 className={p.shiftName}>{pt.name}, {pt.age}</h2>
        <p className={p.shiftQuote}>“{pt.complaint}”</p>
        {done}
        <div className={p.shiftAction}>{action}</div>
      </div>
    </li>
  )
}

export interface PhaseStep { label: string; state: 'done' | 'now' | 'next'; filled: number; locked?: boolean; total?: number; base?: boolean; /** 3 Dec: what the phase means, in an "i" after its label. */ info?: { name: string; text: string } }
/** `arrive` (12 Nov): each filled segment draws in left to right, in step with the tile under it. */
/** `slim` (12 Nov): on phones, bars only; the labels stay for screen readers, and the caller shows the count. */
/** 3 Dec: phases have different sizes (Baseline 1 · Guided 1 · Supervised 2 · Independent 2), so each step is as wide as
 *  its patients (`total`, default 2) and every segment is the same width. `base` marks the Baseline step: its segment is
 *  hatched rather than solid, so it never reads as a first Guided patient. */
export function PhasePath({ steps, summary, arrive, slim }: { steps: PhaseStep[]; summary: string; arrive?: boolean; slim?: boolean }) {
  let seg = 0
  return (
    <ol className={[p.path, arrive ? p.pathArrive : '', slim ? p.pathSlim : ''].join(' ')} aria-label={summary} data-tour="path" style={{ gridTemplateColumns: steps.map((st) => `minmax(0, ${st.total ?? 2}fr)`).join(' ') }}>
      {steps.map((st, si) => {
        const n = st.total ?? 2
        return (
          <li key={st.label} data-tour-group={`phase-${si}`} aria-current={st.state === 'now' ? 'step' : undefined} className={[p.step, st.state === 'now' ? p.stepNow : st.state === 'next' ? p.stepNext : p.stepDone, st.base ? p.stepBase : ''].join(' ')}>
            <span className={p.segs} aria-hidden="true" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              {Array.from({ length: n }, (_, i) => <span key={i} className={[p.seg, i < st.filled ? p.segOn : st.state === 'now' ? p.segNow : ''].join(' ')} style={arrive ? { ['--i' as string]: seg++ } : undefined} />)}
            </span>
            <span className={p.stepLabel}>{st.label.endsWith(' · now') ? <>{st.label.slice(0, -6)}<span className={p.nowWord}> · now</span></> : st.label}{st.locked && <Icon name="lock" size={12} />}{st.info && <InfoTip label={st.info.name}>{st.info.text}</InfoTip>}</span>
          </li>
        )
      })}
    </ol>
  )
}
