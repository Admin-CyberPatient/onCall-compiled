// AI prompt (Samyak, 12 Nov: "the ability to change the prompt for the AI thing in the progress"). The wording learners
// copy from Progress → "Go deeper with your own AI". The learner's own numbers go into {{placeholders}}; the rest is
// this text, word for word. Learner-facing, so edits go through review. Rule 30.
import { useRef, useState } from 'react'
import { Icon } from '../components/basics'
import { AI_PROMPT_FIELDS, DEFAULT_AI_PROMPT, fillAiPrompt } from '../data/aiPrompt'
import { useAdmin } from './store'
import { LearnerSees, ProblemList } from './parts'
import a from './admin.module.css'

/** A made-up learner, so the preview reads like the real thing. */
const SAMPLE: Record<string, string> = {
  training_stage: 'Medical student',
  rotations: 'Gastroenterology, Cardiology',
  patients_seen: '9',
  visits: '14',
  target: '80',
  scores: [
    '- History taking: 84% (at target), up 12 since I started. (Asking the right questions, in a sensible order, and hearing what matters.)',
    '- Physical exam: 71%, up 6 since I started. (Choosing the right examination and reading the findings correctly.)',
    '- Decision making: 66%, up 3 since I started. (Building a differential and choosing the tests that narrow it.)',
    '- …and the other four skills',
  ].join('\n'),
  focus: 'Furthest from target: Decision making and Physical exam.',
  focus_skills: 'Decision making and Physical exam',
  data: '```json\n{ "format": "oncall-coach v1", "visits": [ … ] }\n```',
}

export function AiPromptPage() {
  const { content, problems, setAiPrompt, sendForReview } = useAdmin()
  const t = content.aiPrompt
  const ps = problems.filter((p) => p.field === 'aiPrompt')
  const ch = content.changes.find((c) => c.area === 'AI prompt')
  const box = useRef<HTMLTextAreaElement>(null)
  const [preview, setPreview] = useState(false)

  /** Puts a placeholder where the cursor is. */
  function insert(key: string) {
    const el = box.current
    const tag = `{{${key}}}`
    if (!el) { setAiPrompt(t + tag); return }
    const at = el.selectionStart ?? t.length, to = el.selectionEnd ?? at
    setAiPrompt(t.slice(0, at) + tag + t.slice(to))
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(at + tag.length, at + tag.length) })
  }

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>AI prompt</h1>
          <p className={a.sub}>What learners copy from Progress → “Go deeper with your own AI” and paste into an AI chat. Their own scores fill the placeholders.</p>
        </div>
        {ch && (ch.status === 'draft' || ch.status === 'returned') && <button type="button" className={a.secondary} onClick={() => sendForReview(ch.id)}>Send for review</button>}
        {ch && ch.status !== 'draft' && ch.status !== 'returned' && <span className={a.edited}>{ch.status === 'review' ? 'In review' : 'Approved, not published'}</span>}
      </div>
      <ProblemList ps={ps} />

      <div className={a.split}>
        <div className={a.formCardWide}>
          <div className={a.fieldHead}>
            <label htmlFor="ai-text" className={a.label}>The prompt</label>
            <LearnerSees />
          </div>
          <p className={a.hint}>Only the learner’s own skills and scores go in: never their name, a patient’s name or a diagnosis.</p>
          <textarea id="ai-text" ref={box} className={[a.textarea, a.promptBox].join(' ')} rows={24} value={t} spellCheck onChange={(e) => setAiPrompt(e.target.value)} />
          <div className={a.row}>
            <button type="button" className={a.secondary} onClick={() => setPreview((x) => !x)}><Icon name="doc" size={16} />{preview ? 'Hide the preview' : 'Preview with a sample learner'}</button>
            {t !== DEFAULT_AI_PROMPT && <button type="button" className={a.linkBtn} onClick={() => setAiPrompt(DEFAULT_AI_PROMPT)}>Go back to the original wording</button>}
          </div>
          {preview && (
            <figure className={a.promptPreview}>
              <figcaption className={a.labelSm}>What a learner would copy (sample numbers)</figcaption>
              <pre>{fillAiPrompt(t, SAMPLE)}</pre>
            </figure>
          )}
        </div>

        <aside className={a.sideCard} aria-labelledby="ai-fields-h">
          <h2 id="ai-fields-h" className={a.h2}>Placeholders</h2>
          <p className={a.hint}>Click one to put it where the cursor is.</p>
          <ul className={a.promptFields}>
            {AI_PROMPT_FIELDS.map((f) => (
              <li key={f.key}>
                <button type="button" className={a.promptTag} onClick={() => insert(f.key)}>{`{{${f.key}}}`}</button>
                <span className={a.muted}>{f.means}</span>
              </li>
            ))}
          </ul>
          <h2 className={a.h3}>Checks</h2>
          {ps.length ? <ProblemList ps={ps} compact /> : <p className={a.ok}><Icon name="check" size={14} />The prompt passes.</p>}
        </aside>
      </div>
    </div>
  )
}
