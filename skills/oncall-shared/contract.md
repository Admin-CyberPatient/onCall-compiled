# The data contract

Every skill reads and writes these shapes, as JSON. They match the prototype's types (`src/data/`), so what a skill returns is what the debrief already renders. TypeScript notation; `?` means optional.

## Inputs

### CasePack (made once per patient by `oncall-case-pack`)
```ts
interface CasePack {
  patientId: string                 // 'peter-white'
  caseId: string                    // the export's _id
  version: number                   // bump on every approved edit; every review stores the version it used
  status: 'draft' | 'in_review' | 'published'
  approvedBy?: string               // the reviewing doctor, never a learner
  approvedOn?: string               // ISO date
  patient: { name: string; first: string; age: number; sex: 'female' | 'male'; setting: 'inpatient' | 'outpatient' }
  diagnosis: string
  /** Short facts the professor may rest a "why" on. Each one traceable to the export. */
  facts: { id: string; text: string; source: string }[]
  history: {
    /** The case's Required questions, one key point each, in Bates' order. */
    items: { id: string; area: Area; text: string; ask: string; answer: string; questionIds: string[] }[]
    /** Every question in the case's bank, for tagging the conversation. */
    bank: { id: string; text: string; answer: string; category: string; relevance: 'Required' | 'Relevant' | 'Irrelevant' }[]
    /** Serious causes a good history rules out here (check `redflag`). 1–4. */
    redFlags: { text: string; ask: string }[]
  }
  /** The answer key, one row per option, in the fixed part order (PART_ORDER below). */
  answerKey: { skill: 'ex' | 'dm' | 'mg' | 'tx'; part: Part; rows: { id: string; text: string; verdict: 'correct' | 'incorrect' | 'notNeeded'; detail?: string; why?: string }[] }[]
  documentation: {
    fields: { k: FieldKey; tab: ChartTab; name: string; model: string }[]
    items: { id: ItemId; name: string; fields: FieldKey[]; kind: 'coverage' | 'reasons'; elements: { text: string; field: FieldKey }[] }[]
  }
  reading: { lead: string; picks: { kind: 'Guide' | 'Reading' | 'Video'; title: string; source: string; url: string; why: string; say: string }[] }  // seed picks only (20 Nov)
  /** Who wrote and peer reviewed the case (the Reading tab's Credits). `lead`: shown before et al., at most three. */
  credits: { people: { name: string; credentials?: string; org: string; role: 'Authored' | 'Peer reviewed'; date: string; lead?: boolean }[] }
}

type Area = 'Presenting complaint' | 'The current illness' | 'Past history' | 'Medicines' | 'Social history' | 'Warning signs'
type Part = 'Base exams' | 'Special exams' | 'Emergent care' | 'Differential diagnosis' | 'Lab tests' | 'Working diagnosis'
  | 'Consultations' | 'Management plan' | 'Hospital or office management' | 'Hospital setting' | 'General orders' | 'Inputs'
  | 'Recommendations' | 'Follow-up' | 'Medications' | 'Surgery plan' | 'Surgery' | 'Complications' | 'Home orders'
type ChartTab = 'History Taking' | 'Physical Exam' | 'Provisional Diagnosis' | 'Decisions' | 'Management Decisions'
  | 'Lab Tests' | 'Final Diagnosis' | 'Progress Notes' | 'Send Home' | 'Discharge Notes'
type FieldKey = 'cc' | 'sum' | 'hyp' | 'pes' | 'pe' | 'ddx' | 'dec' | 'mgmt' | 'lab' | 'fdx' | `pn${number}` | 'sh' | 'dis'
type ItemId = 'cc' | 'bg' | 'hyp' | 'exam' | 'ddx' | 'lab' | 'fdx' | 'mgmt' | 'tx' | 'dis'
```

Mapping the export's history categories to areas: Chief Complaint and Patient Information → Presenting complaint · History of Present Illness → The current illness · Past Medical History, Past Surgical History, Family History → Past history · Medications, Allergies → Medicines · Social History → Social history · Review of Systems → Warning signs when it rules out a serious cause, otherwise The current illness.

### Attempt (from the simulation, per visit)
```ts
interface Attempt {
  patientId: string
  casePackVersion: number
  phase: 'Guided' | 'Supervised' | 'Independent'
  /** The conversation, numbered from 1 in the order asked. Speech-to-text as recorded. */
  conversation: { n: number; q: string; a: string }[]
  /** The learner's selections, matched to answer-key rows by the simulation. */
  selections: { skill: 'ex' | 'dm' | 'mg' | 'tx'; part: Part; text: string; rowId?: string; verdict: 'right' | 'fair' | 'wrong' | 'notNeeded' | 'unsafe'; detail?: string }[]
  /** Answer-key rows the learner didn't choose. */
  missed: { skill: 'ex' | 'dm' | 'mg' | 'tx'; part: Part; rowId: string; text: string }[]
  /** Scores the simulation gives (0–100). */
  simScores: { ex: number; dm: number; mg: number; tx: number }
  /** What they wrote, by field. Empty string for an empty box. */
  chart: Partial<Record<FieldKey, string>>
  /** What was actually done, for Accuracy: exams with findings, tests with results, orders. */
  done: { exams: { name: string; finding: string }[]; tests: { name: string; result: string }[]; orders: string[] }
}
```

## Outputs

### HistoryReview (from `oncall-score-history`; `coach` is added by `oncall-debrief-feedback`)
```ts
interface HistoryReview {
  turns: { n: number; q: string; a: string; tags: TurnTag[] }[]
  key: { id: string; area: Area; text: string; got: 'got' | 'unclear' | 'missed'; turns: number[]; note: string }[]
  checks: { id: CheckId; met: boolean; na?: true; turns: number[]; note: string }[]
  takeaway: string
}
type TurnTag = 'required' | 'relevant' | 'notNeeded' | 'repeat' | 'good' | 'leading' | 'jargon' | 'several' | 'unanswered'
type CheckId = 'introduce' | 'consent' | 'open' | 'cone' | 'one' | 'plain' | 'neutral' | 'empathy' | 'ice' | 'signpost'
  | 'summary' | 'closing' | 'followup' | 'order' | 'redflag'
```

### DocJudgement (from `oncall-score-documentation`)
```ts
interface DocJudgement {
  empty: boolean
  items: { id: ItemId; status: 'met' | 'partly' | 'missing'; elements: { text: string; found: boolean; quote: string }[]; note: string }[]
  /** Things written that weren't done or contradict the record (Accuracy). */
  flags: { field: FieldKey; quote: string; note: string }[]
  /** The 9 PDQI-9 checks, by their names in QUALITY below. */
  quality: { text: Quality; met: boolean; note: string }[]
  takeaway: string
}
type Quality = 'Up to date' | 'Accurate' | 'Thorough' | 'Useful to the next doctor' | 'Organised' | 'Easy to understand'
  | 'Succinct' | 'Pulls the findings together' | 'Consistent with itself'
```

### Debrief (from `oncall-debrief-feedback`)
```ts
interface Debrief {
  visit: { opening: string; chainKind: 'chain' | 'gaps'; chain: { skill: SkillKey; text: string }[]; oneThing: string; strength?: SkillKey }
  skills: Partial<Record<SkillKey, Feedback>>
}
type SkillKey = 'hx' | 'ex' | 'dm' | 'mg' | 'tx' | 'doc'
interface Feedback {
  read: string
  well: { text: string; at: Ref[] }[]                  // 0–2
  change: Point[]                                      // 0–3
  next: string                                         // My recommendation
}
interface Point {
  id: string                                           // 'ex.1'; the script keys its lines by it
  text: string; why: string; do: string
  at: Ref[]                                            // what it lights in the Breakdown
  add?: true                                           // about something left out
  areas?: Area[]                                       // History: a key point never asked (at is empty)
  level?: 'correction' | 'developing'
  unscored?: true                                      // the score didn't mark it down
  activity: Activity
  src: string                                          // team only: the check, row or item it comes from
  flag?: string                                        // team only: a clinical claim with no case fact behind it
}
/** History: question numbers. Scored skills: a row's text, or 'Part › Row text' when two parts share the text.
 *  Documentation: 'item:<ItemId>' or 'note:<FieldKey>'. */
type Ref = number | string
type Activity = 'Taking a history' | 'Examining the patient' | 'Recognising urgency' | 'Building a differential'
  | 'Choosing and reading tests' | 'Ordering and prescribing' | 'Planning discharge and follow-up' | 'Charting'
```

### Readings (from `oncall-debrief-feedback`, per visit, 20 Nov)
```ts
interface Readings {
  lead: string                                         // his one line, first person
  picks: { kind: string; title: string; source: string; url: string; why: string; say: string }[]   // 1–3, trusted sites only
}
```
The rotation's library materials and their line are added by code.

### Script (from `oncall-walkthrough-script`)
```ts
interface Script {
  lines: { step: Step; say: string }[]
}
/** In walkthrough order. Template lines (preamble, map, each skill's score lead from SCORE_LEADS, the readings, the takeaway, the
 *  sign-off) are added by code; the skill writes only these. `.next` is My recommendation as one sentence that starts
 *  with its skill's lead from NEXT_LEADS in scoring.mjs (20 Nov; one lead per skill since 24 Nov). */
type Step = 'visit.opening' | `${SkillKey}.read` | `${SkillKey}.${number}` | `${SkillKey}.next`
```

## Fixed lists (the same for every patient)
- Part order: Base exams, Special exams, Emergent care, Differential diagnosis, Lab tests, Working diagnosis, Consultations, Management plan, Hospital or office management, Hospital setting, General orders, Inputs, Recommendations, Follow-up, Medications, Surgery plan, Surgery, Complications, Home orders.
- Chart tabs, in the chart's order: History Taking, Physical Exam, Provisional Diagnosis, Decisions, Management Decisions, Lab Tests, Final Diagnosis, Progress Notes, Send Home, Discharge Notes.
- Skill names: History taking, Physical exam, Decision making, Management, Treatment, Documentation. Target 80% each.
