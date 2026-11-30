// Composes the app frame with the learner's data, the nurse layer and the shared overlays.
import type { ReactNode } from 'react'
import { useApp } from '../state/app'
import { Shell, type ShellProps } from '../components/Shell'
import { NurseBar, NurseLayer } from './Nurse'
import { Overlays } from './Overlays'
import { rotationVars } from '../data/rotationLook'
import u from '../components/ui.module.css'

/** rotationId: set only on pages inside a rotation; its colour replaces the learning colour. Everything else uses the one app colour. */
type FrameProps = Omit<ShellProps, 'onNav' | 'week' | 'me' | 'active'> & { page: string; nav?: string; oncallMode?: boolean; rotationId?: string | null }

export function Frame({ page, nav, oncallMode, rotationId, children, ...rest }: FrameProps & { children: ReactNode }) {
  const { learner: l, go, setView } = useApp()
  const note = l.plan === 'trial'
    ? <p className={u.cap}>Premium trial · ends {l.trialEnds}</p>
    : l.plan === 'free'
      ? <p className={u.cap}>Free plan · <button type="button" className={u.link} style={{ minHeight: 0, fontSize: 'inherit' }} onClick={() => go('plans')}>See plans</button></p>
      : null
  // 18 Nov (Samyak: "for all the versions, remove the charge nurse from there. The charge nurse will be replaced by the
  // professor"): the debrief has no charge nurse, in the header or floating. Where the professor goes instead is open.
  const nurse = page !== 'debrief'
  return (
    <div style={{ display: 'contents', ...rotationVars(rotationId ?? null) }}>
      <Shell {...rest} active={nav ?? page} onNav={(id) => go(id)} note={note}
        nurse={nurse ? <NurseBar page={page} oncallMode={oncallMode} /> : undefined}
        week={{ visits: l.weekVisits, goal: l.goal, days: l.days }}
        me={{ initial: l.initial, name: l.name, sub: 'Week ' + l.week }}
        onSignOut={() => setView({ modal: 'signout' })}>
        {children}
      </Shell>
      {nurse && <NurseLayer page={page} oncallMode={oncallMode} />}
      <Overlays />
    </div>
  )
}

const FROM_LABEL: Record<string, string> = { home: 'Home', oncall: 'Shifts', report: 'Shift report', progress: 'Progress', library: 'Library' }

/** The first breadcrumb on a patient page or debrief: back to the page the patient was opened from (Home, Shifts,
 *  Progress…), or the rotation / Shifts by default (10 Nov, Samyak). Also says which nav item to light. */
export function useBackCrumb(fallback: { label: string; page: string }) {
  const { view, go } = useApp()
  const f = view.from as { page: string; id?: string } | undefined
  if (!f || f.page === fallback.page || !FROM_LABEL[f.page]) return { crumb: { label: fallback.label, onClick: () => go(fallback.page) }, nav: fallback.page }
  return { crumb: { label: FROM_LABEL[f.page], onClick: () => go(f.page, f.id) }, nav: f.page === 'report' ? 'oncall' : f.page }
}
