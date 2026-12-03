// "Copy for your AI" (rules §15, D24; built 11 Nov, Samyak): a prompt the learner pastes into an AI chat they trust
// for more detailed help. Only the learner's own skills and scores: no name, no patient names, no diagnoses.
import type { Learner } from '../types'
import type { CompScore } from '../components/Radar'
import { ADMIN_AI_PROMPT, COMPETENCIES, PATIENTS, ROTATIONS, TARGET, best, phaseOf, rotation, rotationIndex } from './catalog'
import { debriefFor } from './content'

/** "oncall-coach v1" (11_Backend_Handoff §11, 11 Nov): an allowlisted, plain-English shape built field by field. Never
 *  an ID, a name, a diagnosis, the rubric or a timestamp. In production the server builds this; here the browser does. */
const key = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '')
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function coachExport(l: Learner, scores: CompScore[], start: (number | null)[] | null, show = 'all') {
  // Follows the map's Patients filter: all · rotations · shifts · one rotation.
  const keep = (id: string) => show === 'all' || (show === 'shifts' ? PATIENTS[id].role === 'pool' : show === 'rotations' ? PATIENTS[id].role !== 'pool' : PATIENTS[id].rotation === show && PATIENTS[id].role !== 'pool')
  // Finished visits only, most recent patient first, up to 20 patients; letters in that order, new each export.
  const ids = Object.keys(l.attempts).filter((id) => PATIENTS[id] && l.attempts[id].length && keep(id))
    .sort((a, b) => (best(l.attempts[b])?.date ?? '').localeCompare(best(l.attempts[a])?.date ?? '')).slice(0, 20)
  const visits = ids.map((id, n) => {
    const p = PATIENTS[id]
    const a = best(l.attempts[id])!
    const d = debriefFor(p)
    // The debrief text as is (Samyak, 11 Nov), with the patient's name taken out.
    const first = p.name.split(' ')[0]
    const anon = (t: string) => t.split(p.name).join('the patient').split(first).join('the patient')
    const shift = p.role === 'pool'
    return {
      patient: `Patient ${LETTERS[n] ?? n + 1}`,
      rotation: rotation(p.rotation).name,
      phase: shift ? 'Shift' : phaseOf(rotationIndex(p)),
      ...(p.setting ? { setting: p.setting } : {}),
      complaint: p.presentation ?? p.complaint,
      visits: l.attempts[id].length,
      month: a.date.slice(0, 7),
      best_scores: Object.fromEntries(COMPETENCIES.map((c, i) => [key(c.name), a.scores[i]]).filter(([, v]) => v != null)),
      missed: d.didnt.map((m) => ({ you_chose: anon(m.chose), why: anon(m.why), next_time: anon(m.should) })),
    }
  })
  return {
    format: 'oncall-coach v1',
    learner: { training_stage: l.career, rotations: ROTATIONS.filter((r) => r.patients.some((x) => l.attempts[x]?.length)).map((r) => r.name), patients_seen: Object.keys(l.attempts).length },
    target: TARGET,
    skills: Object.fromEntries(scores.map((s, i) => [key(COMPETENCIES[i].name), { score: s.score, since_start: s.score != null && start?.[i] != null ? s.score - (start[i] as number) : null }])),
    visits,
  }
}

export function aiPrompt(l: Learner, scores: CompScore[], start: (number | null)[] | null, show = 'all'): string {
  const rots = ROTATIONS.filter((r) => r.patients.some((x) => l.attempts[x]?.length)).map((r) => r.name)
  const seen = Object.keys(l.attempts).length
  const visits = Object.values(l.attempts).reduce((a, b) => a + b.length, 0)
  const lines = scores.map((s, i) => {
    const c = COMPETENCIES[i]
    if (s.score == null) return `- ${c.name}: not scored yet. (${c.meaning})`
    const d = start?.[i] != null ? s.score - (start[i] as number) : null
    const change = d == null ? '' : d > 0 ? `, up ${d} since I started` : d < 0 ? `, down ${-d} since I started` : ', same as when I started'
    return `- ${c.name}: ${s.score}%${s.score >= TARGET ? ' (at target)' : ''}${change}. (${c.meaning})`
  })
  const scored = scores.map((s, i) => ({ s: s.score, i })).filter((x): x is { s: number; i: number } => x.s != null).sort((a, b) => a.s - b.s)
  const focus = scored.filter((x) => x.s < TARGET).slice(0, 2).map((x) => COMPETENCIES[x.i].name)

  const skills = focus.length ? focus.join(' and ') : 'my two lowest skills'
  // 11 Nov (Samyak): no quiz (OnCall can't track it). The AI explains how I'm doing and what I'm missing, points to
  // reading online, and sends me back to OnCall to practise it. 12 Nov: the wording is a template the Admin can edit
  // (Admin → AI prompt); the learner's own numbers go into its {{placeholders}}.
  const fill: Record<string, string> = {
    target: String(TARGET),
    training_stage: l.career,
    rotations: rots.join(', ') || 'none yet',
    patients_seen: String(seen),
    visits: String(visits),
    scores: lines.join('\n'),
    focus: focus.length ? `Furthest from target: ${focus.join(' and ')}.` : 'Every scored skill is at target.',
    focus_skills: skills,
    data: '```json\n' + JSON.stringify(coachExport(l, scores, start, show), null, 2) + '\n```',
  }
  return fillAiPrompt(ADMIN_AI_PROMPT ?? DEFAULT_AI_PROMPT, fill)
}

/** The placeholders an AI prompt template can use, and what each becomes (Admin → AI prompt lists these). */
export const AI_PROMPT_FIELDS: { key: string; means: string }[] = [
  { key: 'training_stage', means: 'What the learner said describes them, e.g. Medical student' },
  { key: 'rotations', means: 'The rotations they’ve practised' },
  { key: 'patients_seen', means: 'How many patients they’ve seen' },
  { key: 'visits', means: 'How many visits in all' },
  { key: 'target', means: 'The target score, e.g. 80' },
  { key: 'scores', means: 'One line per competency: score, and change since they started' },
  { key: 'focus', means: 'The one or two skills furthest from target, as a sentence' },
  { key: 'focus_skills', means: 'The same skills, names only' },
  { key: 'data', means: 'Their visit-by-visit data as JSON (no names, no diagnoses). Keep it last' },
]
export const fillAiPrompt = (t: string, fill: Record<string, string>) => t.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, k: string) => fill[k] ?? m)

/** The wording learners copy, as written on 11 Nov. */
export const DEFAULT_AI_PROMPT = `I'm a medical learner practising on OnCall by CyberPatient, a virtual hospital where I see simulated patients. Every visit scores me from 0 to 100% on six clinical competencies. The target is {{target}}%. Please be my study coach.

How OnCall works
- Each rotation has six patients: one Baseline (no medical help, to see what the learner already knows), one Guided, two Supervised, two Independent.
- I can see a patient again, and only my best visit with each patient counts.
- After every visit I get a debrief: what I missed and how to score higher.

About me
- Training stage: {{training_stage}}
- Rotations I've practised: {{rotations}}
- Patients seen: {{patients_seen}}. Visits: {{visits}}.

My scores (my best visit with each patient, all combined)
{{scores}}

{{focus}}

My visit-by-visit data is in the JSON at the end: each patient I've finished, my best scores with them, and what I missed, in my debrief's own words. Use it to make your advice specific to my mistakes.

What I'd like from you
1. How I'm doing: in two or three sentences, what these scores say about how I work with patients, including what I do well.
2. What I'm missing: for {{focus_skills}}, what doing it well looks like and the gaps that usually hold a score like mine back.
3. What to learn: for each of those skills, the key concepts to read up on, with two or three links to trusted free sources online (guidelines, university or medical-school pages, well-known references). Only give links you're confident are real; otherwise name the source so I can search for it.
4. How to practise it on OnCall: a short plan for my next OnCall sessions. What to focus on during each visit, which skill to practise first, when to see a patient again, and how to use the debrief to check I've improved.

Keep it practical and at my training level. Use only my data here and don't guess at anything else. If something is unclear, ask me first. Finish by reminding me to come back to OnCall and practise what I've learnt. This is for learning, not for real patient care.

My OnCall data (JSON)
{{data}}`
