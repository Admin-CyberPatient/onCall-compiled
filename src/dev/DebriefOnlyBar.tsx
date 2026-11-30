// The debrief-only build (17 Nov, Samyak: "a different version of this where only the debrief is active and the
// prototype control only has the control to change between patients… for a user with limited computer savvyness to be
// able to read the debrief, switch between cases and be able to look through how feedback is done").
// Built with `npm run build:debrief` (or opened in dev with ?debrief-only). The only control is which patient's debrief
// is showing; every way out of the debrief is switched off in state/app.tsx.
import { useState } from 'react'
import { useApp } from '../state/app'
import { PATIENTS, overall } from '../data/catalog'
import { studentAttemptFor } from '../data/studentAttempts'
import { scoreHistory } from '../data/historyReview'
import { scoreDocumentation } from '../data/documentation'
import { donnaNote } from '../data/bandNotes'
import { donnaHistory, hasBandCase, nearestBand } from '../data/bands'
import type { Learner } from '../types'
import { DEBRIEF_PATIENTS } from '../state/prototypeFlags'
import d from './demo.module.css'

/** Each patient's diagnosis, as the case names it (17 Nov, Samyak: "instead of presentation, show their diagnosis").
 *  This preview only shows debriefs, where the diagnosis is named anyway. */
const DX: Record<string, string> = {
  'adha-hunt': 'Crohn’s disease', 'peter-white': 'Cluster headache', 'melissa-moore': 'Migraine',
  'muhanad-kattan': 'Strep throat', 'emiliano-paris': 'Sinusitis', 'shadi-maha': 'Medication-related constipation',
  'donna-williams': 'Spontaneous bacterial peritonitis',
}

/** The overall score the debrief shows (same sum as screens/Debrief.tsx): a written attempt's six scores, History and
 *  Documentation from their checklists; Donna's from the band of her visit. */
function overallFor(id: string, l: Learner): number | null {
  const sa = studentAttemptFor(id)
  if (sa) return overall([scoreHistory(sa.review).total, sa.scores.ex, sa.scores.dm, sa.scores.mg, sa.scores.tx, scoreDocumentation(sa.doc).total])
  const list = l.attempts[id] ?? []
  // No visit yet: the debrief shows its sample, one Average visit.
  const at = list[list.length - 1] ?? (hasBandCase(id) ? { date: '', scores: [], band: 'average' as const } : undefined)
  if (!at || !hasBandCase(id)) return at ? overall(at.scores) : null
  const band = at.band ?? nearestBand(overall(at.scores))
  return overall([scoreHistory(donnaHistory(band)).total, ...at.scores.slice(1, 5), scoreDocumentation(donnaNote(band)).total])
}

export function DebriefOnlyBar() {
  const { route, view, load, learner } = useApp()
  const id = route.page === 'debrief' ? route.id ?? '' : ''
  // 17 Nov (Samyak: "the bar shold be on top and and not push the whole ui down"): the full-width bar is fixed over the top of the page
  // instead of taking a row of its own. 17 Nov (Samyak: "the top bar should be hidable right now it pushes everything down"): Hide folds it into one small
  // button in the corner that sits over the page; remembered in this browser.
  const [hidden, setHiddenState] = useState(() => { try { return localStorage.getItem('oncall-preview-bar') === 'hidden' } catch { return false } })
  const setHidden = (v: boolean) => { setHiddenState(v); try { localStorage.setItem('oncall-preview-bar', v ? 'hidden' : 'shown') } catch { /* private mode */ } }
  const open = (pid: string) => {
    if (!pid || pid === id) return
    load(learner, { page: 'debrief', id: pid }, { tipsSeen: view.tipsSeen })
  }
  if (hidden) return (
    <button type="button" className={d.peek} onClick={() => setHidden(false)}>Change patient</button>
  )
  return (
    <div className={[d.bar, d.float].join(' ')} role="region" aria-label="Choose a patient">
      {/* Hide first, at the left edge, where the "Change patient" button appears once it's hidden. */}
      <button type="button" className={d.copy} onClick={() => setHidden(true)}>Hide</button>
      <span className={d.title}>OnCall debrief preview</span>
      <label className={d.field}>
        <span>Patient</span>
        <select className={d.pick} value={id} onChange={(e) => open(e.target.value)}>
          {DEBRIEF_PATIENTS.map((pid) => {
            const p = PATIENTS[pid]
            const sc = overallFor(pid, learner)
            return <option key={pid} value={pid}>{p ? [p.name, DX[pid], sc == null ? '' : `${sc}%`].filter(Boolean).join(' · ') : pid}</option>
          })}
        </select>
      </label>
    </div>
  )
}
