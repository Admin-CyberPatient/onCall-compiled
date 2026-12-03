// Small Admin building blocks shared by every page: status, check results, field labels.
import type { ReactNode } from 'react'
import { Icon } from '../components/basics'
import { COMPETENCIES } from '../data/catalog'
import { countLevels, type Problem } from './rules'
import type { Status } from './store'
import a from './admin.module.css'

const STATUS_LABEL: Record<Status, string> = { draft: 'Not on the site', review: 'In review', published: 'On the site', retired: 'Unpublished' }

export function StatusTag({ status }: { status: Status }) {
  return <span className={[a.status, a['st_' + status]].join(' ')}>{status === 'published' && <Icon name="check" size={14} />}{STATUS_LABEL[status]}</span>
}

/** "2 to fix · 1 warning", or "All clear". */
export function Checks({ ps }: { ps: Problem[] }) {
  const c = countLevels(ps)
  if (!c.block && !c.warn) return <span className={a.ok}><Icon name="check" size={14} />All clear</span>
  return (
    <span className={a.checks}>
      {c.block > 0 && <span className={a.blockText}>{c.block} to fix</span>}
      {c.warn > 0 && <span className={a.warnText}>{c.warn} {c.warn === 1 ? 'warning' : 'warnings'}</span>}
    </span>
  )
}

export function ProblemList({ ps, compact }: { ps: Problem[]; compact?: boolean }) {
  if (!ps.length) return null
  return (
    <ul className={compact ? a.fieldProblems : a.problemList}>
      {ps.map((p, k) => (
        <li key={k} className={p.level === 'block' ? a.pBlock : a.pWarn}>
          <span className={a.pLevel}>{p.level === 'block' ? 'To fix' : 'Warning'}</span>
          <span>{p.text}</span>
          {!compact && <span className={a.pRule}>Rule {p.rule}</span>}
        </li>
      ))}
    </ul>
  )
}

/** Marks a field whose text learners will read: the learner rules apply (no diagnosis, no "case", no time). */
export function LearnerSees() {
  return <span className={a.learnerSees}><Icon name="user" size={12} />Learners see this</span>
}

/** Faculty-only information (diagnosis, case id). Never sent to the learner site. */
export function FacultyOnly({ children, label = 'Diagnosis' }: { children: ReactNode; label?: string }) {
  return (
    <span className={a.faculty}>
      <Icon name="lock" size={12} />
      <span className="sr-only">Faculty only. </span>
      <span className={a.facultyText}>{label && <span className={a.facultyLabel}>{label} </span>}{children}</span>
    </span>
  )
}

export function Field({ label, id, hint, learner, problems, children }: { label: string; id: string; hint?: string; learner?: boolean; problems?: Problem[]; children: ReactNode }) {
  return (
    <div className={a.field}>
      <div className={a.fieldHead}>
        <label htmlFor={id} className={a.label}>{label}</label>
        {learner && <LearnerSees />}
      </div>
      {hint && <p className={a.hint} id={id + '-hint'}>{hint}</p>}
      {children}
      {problems && <ProblemList ps={problems} compact />}
    </div>
  )
}

/** The competencies a reading helps. The debrief's "How to score higher" plan picks readings by them (09 §6). */
export function SkillTags({ value, onChange, label, className }: { value?: string[]; onChange: (v: string[]) => void; label: string; className?: string }) {
  const on = new Set(value ?? [])
  return (
    <div className={[a.skillTags, className].filter(Boolean).join(' ')} role="group" aria-label={`Skills ${label} helps`}>
      <span className={a.skillTagsL}>Helps with</span>
      {COMPETENCIES.map((c) => (
        <button key={c.name} type="button" className={a.skillTag} aria-pressed={on.has(c.name)}
          onClick={() => onChange(COMPETENCIES.map((x) => x.name).filter((n) => (n === c.name ? !on.has(n) : on.has(n))))}>
          {on.has(c.name) && <Icon name="check" size={12} />}{c.name}
        </button>
      ))}
    </div>
  )
}

/** Shown on the team section when the viewer isn't an Admin. */
export function AdminOnly({ what }: { what: string }) {
  return <div className={a.banner} role="note"><div><strong>Read only.</strong> <span className={a.muted}>Only an Admin can change {what}. Switch “Viewing as” to Admin to try it.</span></div></div>
}
