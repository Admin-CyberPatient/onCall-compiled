// The professor's feedback (13 Nov, debrief Direction D). What a professor who watched the visit would say afterwards,
// never a list of items: that's the Breakdown's job. Two parts:
// - The whole visit (free on every plan): how it went, how one gap carried across skills, one thing for the next patient.
// - Each skill (Premium), in three numbered points from PEARLS, the standard simulation debriefing model: keep doing,
//   the moment that mattered (you · why it matters · what I'd do), next time.
// Every point names what it's about in the Breakdown (`refs`), so pointing at it lights those rows up.
// Refs are breakdown item texts (either list), 'skill:<key>' for a Whole visit row, or for Documentation
// 'item:<id>' (one of the 10 Documentation items in data/documentation.ts, e.g. fdx) and 'note:<field>' (a patient-chart field id, e.g. pn1).
// Donna Williams' feedback is written; every other patient's is built from their breakdown and debrief, so every
// patient gets the same page. The real thing is written by AI from the scoring checks (11 Backend handoff).
import type { BComp, BItem } from './breakdowns'
// Donna's own chart is the Average band's (data/bandNotes.ts), so her Documentation feedback is that band's.
import { donnaNoteProfessor } from './bandNotes'
import { PROFESSOR } from './professorLook'

// 16 Nov (Samyak): no Discharge and follow-up skill any more; its items sit in Treatment and Management.
export type SkillKey = 'hx' | 'ex' | 'dm' | 'mg' | 'tx' | 'doc'
/** The skills scored from the breakdown, in order (Documentation, the sixth, is scored from the note). */
export const SKILL_KEYS: SkillKey[] = ['hx', 'ex', 'dm', 'mg', 'tx']

/** The professor's feedback on one skill. 16 Nov (Samyak: "make a consistent format that we can use across every case
 *  without it feeling awkward for some cases and good for other cases"): the same four parts for every skill, every
 *  patient and every score, in the order a professor gives feedback after watching a case (the One-Minute Preceptor:
 *  reinforce what was done right, correct the mistake, teach the general rule).
 *  `At` is what each item points to: breakdown refs (strings, see above) for the scored skills, question numbers for a
 *  history taken in conversation. The content rules are in 01 Current rules and 09 (the professor's feedback). */
export interface Feedback<At> {
  /** His overall read of the skill: one or two sentences. Always there. */
  read: string
  /** 16 Nov (21 §3 rule 6): the sentence his read ends on, how far he'd trust the learner with this part next time.
   *  Set by `prepareSkill`, never stored, never a status. Behind SHOW_TRUST_LINE. */
  trust?: string
  /** "What you did well": 0 to 2. A habit worth repeating and why it mattered for this patient. Never a bare correct
   *  answer: the Breakdown already shows those. Left empty when there's nothing like that to say. */
  well: { text: string; at: At[]; activity?: Activity }[]
  /** "What I'd change": 0 to 3, most important first. What happened (you-voice, one sentence), why it matters, what he'd
   *  do. Empty when nothing needs changing; `next` then says how to go further.
   *  16 Nov (EPAs, 21 §3-4): `activity` names the professional activity in plain words; `level` is needs correction
   *  (always raised, first) or developing; `unscored` marks a point the score didn't mark down ("Didn't affect your
   *  score"). */
  /** 17 Nov: `areas`, History only, for a point about something never asked (`at` empty): the key-point areas it is
   *  about (the History `key` items' `area`, e.g. 'Medicines'), so it points at that area's "Not asked" line. */
  /** 17 Nov (Samyak: "what id change makes me think of something i did that i need to change, if its something i need to
   *  add or ask, it should be in its own category"): `add` marks a point about something left out (not asked, not done,
   *  not chosen, not written). It sits under "What I'd ask next time" (History) or "What I'd add next time", apart from
   *  the points about something done that should be different. */
  change: { text: string; why: string; do: string; at: At[]; activity?: Activity; level?: Level; unscored?: boolean; areas?: string[]; add?: boolean }[]
  /** "For your next patient": one rule that carries over to other patients. Always there. */
  next: string
}

/* ---------- The EPA standard (16 Nov; docs/current/21_EPA_Feedback_and_AI_Scoring_Criteria.md) ----------
   The professor's points follow the AAMC Core EPAs for Entering Residency and the AFMC EPAs for the Transition to
   Residency. Each point names the activity in plain words (21 §3 rule 3, E5 assumed), never "EPA", never
   "entrustable". The ids below are for production (11 Backend handoff), never shown. */
export type Activity = 'Taking a history' | 'Examining the patient' | 'Recognising urgency' | 'Building a differential'
  | 'Choosing and reading tests' | 'Ordering and prescribing' | 'Planning discharge and follow-up' | 'Documentation'
/** AAMC / AFMC EPA numbers per activity (21 §4 crosswalk). */
export const EPA_IDS: Record<Activity, { aamc: number | null; afmc: number[] }> = {
  'Taking a history': { aamc: 1, afmc: [1] },
  'Examining the patient': { aamc: 1, afmc: [1] },
  'Recognising urgency': { aamc: 10, afmc: [8] },
  'Building a differential': { aamc: 2, afmc: [2] },
  'Choosing and reading tests': { aamc: 3, afmc: [3, 4] },
  'Ordering and prescribing': { aamc: 4, afmc: [5] },
  'Planning discharge and follow-up': { aamc: null, afmc: [12] },
  'Documentation': { aamc: 5, afmc: [6] },
}
/** needs correction: a wrong dose, a missed need for emergent care, anything documented that wasn't done, disrespect
 *  (21 §4). Always raised, always first. developing: everything else he raises. */
export type Level = 'correction' | 'developing'
/** 21 §3 rule 6 / E2: the trust line can be switched off here. */
export const SHOW_TRUST_LINE = true
const TRUST_THING: Record<SkillKey, string> = {
  hx: 'your history', ex: 'your examination', dm: 'your tests and diagnosis', mg: 'your orders', tx: 'your prescriptions', doc: 'your notes',
}
/** The activity a skill's points are about when nothing more specific is known. */
export const ACTIVITY: Record<SkillKey, Activity> = {
  hx: 'Taking a history', ex: 'Examining the patient', dm: 'Building a differential', mg: 'Ordering and prescribing', tx: 'Ordering and prescribing', doc: 'Documentation',
}
/** The activity for a Breakdown group (and item), so a point names the right one. */
export function activityFor(key: SkillKey, group: string, item = ''): Activity {
  if (/emergent/i.test(item)) return 'Recognising urgency'
  if (/^going home/i.test(group)) return 'Planning discharge and follow-up'
  if (key === 'dm') return /test/i.test(group) ? 'Choosing and reading tests' : 'Building a differential'
  return ACTIVITY[key]
}
/** The plain line under a point the score didn't mark down (21 §3 rule 5). */
export const UNSCORED_LINE = 'The score didn’t mark this down, but I would.'
export const UNSCORED_TAG = 'Didn’t affect your score'

/** "How this feedback was made", on every debrief (components/HowMade.tsx). The one place the product names the
 *  Entrustable Professional Activities (01 §10). 16 Nov, Samyak: 21 §8's paragraph was "too text heavy… too much to
 *  read", so it's now a line (always shown) and three rows (on opening); `text` keeps 21 §8's wording for the record. */
export const HOW_MADE = {
  title: 'How this feedback was made',
  line: 'Based on the AAMC and AFMC standards',
  // 17 Nov (Samyak: "clarify distill and polish it"): each row says what it is measured against, and the last names
  // its four skills instead of "Every other skill".
  rows: [
    { what: 'Your professor’s feedback', from: 'Measured against what a new doctor is trusted to do on day one of residency.' },
    { what: 'History taking and Documentation', from: 'Scored against Bates’ Guide, the Calgary–Cambridge Guide, the Kalamazoo statement and PDQI-9.' },
    { what: 'Physical exam, Decision making, Management and Treatment', from: 'Scored against the simulation’s answer key.' },
    // 20 Nov (moved from the Reading tab's Credits): who the professor is, said once.
    { what: `${PROFESSOR.name}`, from: 'A fictional teacher created for OnCall. His feedback is written with AI from your visit, and his voice is made with ElevenLabs.' },
  ],
  refs: 'AAMC, Core Entrustable Professional Activities for Entering Residency (2017). AFMC, Entrustable Professional Activities for the Transition from Medical School to Residency (2016).',
  text: 'Your professor’s feedback follows the activities a new doctor is trusted to carry out on day one of residency, as set out by the Association of American Medical Colleges (Core Entrustable Professional Activities for Entering Residency) and the Association of Faculties of Medicine of Canada (Entrustable Professional Activities for the Transition from Medical School to Residency). History taking and Documentation are scored against published guides (Bates’ Guide, the Calgary–Cambridge Guide, the Kalamazoo Consensus Statement, PDQI-9). Scores for the other skills come from the simulation’s answer key.',
} as const

/** Ready a skill's feedback to show (21 §3 rules 3, 6 and 8): every point gets its activity and level, needs
 *  correction comes first, and his read gets its trust line: any needs correction → he'd do it with you; two or more
 *  developing points → he'd check that part; otherwise → only the key points. */
export function prepareSkill<At>(key: SkillKey, f: Feedback<At>, isCorrection: (c: Feedback<At>['change'][number]) => boolean): Feedback<At> {
  const change = f.change
    .map((c) => ({ ...c, activity: c.activity ?? ACTIVITY[key], level: c.level ?? (isCorrection(c) ? 'correction' as const : 'developing' as const) }))
    .map((c, i) => ({ c, i }))
    .sort((a, b) => Number(b.c.level === 'correction') - Number(a.c.level === 'correction') || a.i - b.i)
    .map(({ c }) => c)
  const well = f.well.map((w) => ({ ...w, activity: w.activity ?? ACTIVITY[key] }))
  const trust = !SHOW_TRUST_LINE ? undefined
    : change.some((c) => c.level === 'correction') ? 'Next time I’d do this part with you.'
    : change.length >= 2 ? `Next time you’d go ahead and I’d check ${TRUST_THING[key]}.`
    : 'Next time you’d go ahead and I’d only check the key points.'
  return { ...f, well, change, trust }
}
export type ProfSkill = Feedback<string>
/** 17 Nov: a point's `at` usually names a Breakdown row by its text. When two parts hold a row with the same text (the
 *  differential and the working diagnosis), `rowRef(part, text)` names only the one in that part. */
export const rowRef = (part: string, text: string) => `${part} › ${text}`
/** The section names, everywhere the professor speaks. */
export const SECTION = { well: 'What you did well', change: 'What I’d change', add: 'What I’d also add', ask: 'What I’d also ask', next: 'My recommendation' } as const
// 19 Nov (Samyak: "wherever we say next time… the wording should be in the lines of like, my recommendation for you in
// the future would be"): his rule for the next patient is his recommendation, and no heading says "next time".
/** Every numbered item in order (what you did well, then what he'd change): the numbers the Breakdown shows. */
export function numbered<At>(f: Feedback<At>) {
  return [
    ...f.well.map((w) => ({ kind: 'well' as const, text: w.text, at: w.at })),
    ...f.change.map((c) => ({ kind: 'change' as const, text: c.text, at: c.at })),
  ]
}
export interface ProfVisit {
  opening: string
  /** 'chain': one gap carried through the visit. 'gaps': where the points went (built feedback). */
  chainKind: 'chain' | 'gaps'
  chain: { skill: SkillKey; text: string }[]
  oneThing: string
  strength?: string
}
export interface Professor { visit: ProfVisit; skills: Partial<Record<SkillKey, ProfSkill>> }


/* ---------- Donna Williams (written) ---------- */
const FUROSEMIDE = 'Furosemide 40 mg IV'
const NO_DIURETIC = 'No diuretic until the infection settles'
const ALBUMIN = 'Albumin 20%: 1.5 g/kg on day 1, 1 g/kg on day 3'

const DONNA: Professor = {
  visit: {
    opening: 'You made the diagnosis and started the right treatment. The main gap was that you did not take a medication history, and it carried through the visit.',
    chainKind: 'chain',
    chain: [
      { skill: 'hx', text: 'No medication history was taken.' },
      { skill: 'mg', text: 'As a result, her diuretic and beta-blocker were continued.' },
      { skill: 'tx', text: 'IV furosemide was added while the infection was already affecting her renal function.' },
      { skill: 'doc', text: 'Her rising creatinine is not documented, so the next clinician would not anticipate it.' },
    ],
    oneThing: 'In cirrhosis, take the medication history before you order treatment, because several common drugs are unsafe.',
    strength: 'Your examination was well done, and you confirmed ascites before the tap.',
  },
  skills: {
    // 16 Nov (EPAs, 21 §3): each read starts from Donna, each point names its activity.
    ex: { read: 'Your abdominal examination identified the ascites and the tenderness. Two further checks would have told you more about her liver disease.',
      well: [{ text: 'You checked for shifting dullness, so you knew there was fluid before you put a needle in.', at: ['Shifting dullness: present'], activity: 'Examining the patient' }],
      change: [
        { text: 'You didn’t look for a flapping tremor.', why: 'Infection is the commonest trigger of hepatic encephalopathy, and the flap often shows before she seems confused.', do: 'Arms out, wrists back, for 30 seconds: on admission and every day after.', at: ['Flapping tremor (asterixis)'] },
        { text: 'You didn’t look for the signs of chronic liver disease.', why: 'Spider naevi and red palms tell you the liver disease is long-standing, and they take seconds to check.', do: 'Look at her face, chest and hands before you examine her abdomen.', at: ['Signs of chronic liver disease: spider naevi, palmar erythema'] },
      ],
      next: 'In every patient with cirrhosis, look for the flap and the signs of chronic liver disease.' },
    dm: { read: 'You went straight to the test that answers Donna’s question, the tap.',
      well: [{ text: 'You tapped the fluid before starting the antibiotic, so the culture could still grow what’s causing it.', at: ['Diagnostic paracentesis: cell count, Gram stain and culture'], activity: 'Choosing and reading tests' }],
      change: [
        { activity: 'Choosing and reading tests', text: 'Wanting to rule out a perforation was sound. A CT wasn’t the way, and blood cultures were missing.', why: 'The fluid count had already answered the question. The CT changed nothing and delays antibiotics; blood cultures are positive in about half of these patients.', do: 'Tap, blood cultures, then antibiotics within the hour. CT only if the fluid points to a perforation.', at: ['CT of the abdomen', 'Blood cultures, before antibiotics'] },
      ],
      next: 'Before each test, name the result that would change your plan.' },
    mg: { read: 'Donna was admitted to the right setting with the right team, but her home medicines were continued unchanged.',
      well: [{ text: 'You admitted her and brought in hepatology early, so the liver team shaped her plan from the first day.', at: ['Admit to the medical ward', 'Ask hepatology to review'], activity: 'Ordering and prescribing' }],
      change: [
        { text: 'Her diuretic and beta-blocker kept going.', why: 'In SBP both push her towards low blood pressure and kidney failure.', do: 'On admission, go through every home medicine and decide: continue, hold or stop. Write it in the plan.', at: ['Hold her diuretic and beta-blocker while she’s infected'] },
      ],
      next: 'Every admission: continue, hold or stop, for every medicine.' },
    tx: { read: 'The antibiotic and dose were correct. Two of the other choices put her kidneys at risk.',
      well: [{ text: 'You started cefotaxime as soon as the fluid was sent, and in SBP every hour without an antibiotic counts.', at: ['Cefotaxime 2 g IV every 8 hours'], activity: 'Ordering and prescribing' }],
      change: [
        { text: 'You gave IV furosemide for the swelling, and no albumin.', why: 'About a third of patients with SBP go into kidney failure. Diuretics make it likelier, and albumin prevents it.', do: 'Albumin 1.5 g/kg on day 1 and 1 g/kg on day 3. No diuretics until the infection settles.', at: [FUROSEMIDE, NO_DIURETIC, ALBUMIN] },
      ],
      next: 'In SBP, protect the kidneys: give albumin and hold the diuretics.' },
    doc: donnaNoteProfessor('average'),
  },
}

/* ---------- Everyone else (built) ---------- */
const NEXT: Record<SkillKey, string> = {
  hx: 'Before you finish, run through the required questions for this complaint and ask the ones you haven’t.',
  ex: 'Decide what you’re looking for before you examine, then examine for it.',
  dm: 'Before each test, name the result that would change your plan.',
  mg: 'Say where the patient should be cared for, and why, before you decide.',
  tx: 'Check the dose and the patient’s kidneys before you prescribe.',
  doc: 'Write only what you found, in a form the next doctor can act on.',
}
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
const stop = (t: string) => t.replace(/\.$/, '')
/** The takeaway without what the score line already says. */
export const plainTakeaway = (t: string) => {
  const w = t.replace(/^\d+%: /, '').replace(/^at target\. /i, '').replace(/^(one|two|three|four|five|\d+) things? to fix\. /i, '').replace(/^Missed: /, 'To fix: ')
  return w.charAt(0).toUpperCase() + w.slice(1)
}

/** When nothing needs changing, "For your next patient" says how to go further instead. */
const FURTHER: Record<SkillKey, string> = {
  hx: 'Keep the same order with a sicker patient, and ask about their worries early.',
  ex: 'Keep examining with a question in mind: before each step, say what you expect to find.',
  dm: 'Keep naming the result that would change your plan before each test.',
  mg: 'Keep writing each day’s plan fresh: where, what goes in, what comes out.',
  tx: 'Keep checking the dose against the kidneys before you prescribe.',
  doc: 'Keep every line to what you found and what the next doctor should do.',
}

/** How the professor says it, per skill, so built feedback sounds like the written kind (16 Nov). */
const VERB: Record<SkillKey, { did: string; didnt: string; do: (x: string) => string }> = {
  hx: { did: 'You asked about', didnt: 'You didn’t ask about', do: (x) => `Ask about ${x}.` },
  ex: { did: 'You checked', didnt: 'You didn’t check', do: (x) => `Add ${x} to your exam.` },
  dm: { did: 'You ordered', didnt: 'You didn’t order', do: (x) => `Add ${x} to your orders.` },
  mg: { did: 'You chose', didnt: 'Your plan left out', do: (x) => `Add ${x} to the plan.` },
  tx: { did: 'You gave', didnt: 'You didn’t give', do: (x) => `Add ${x}, or write in the chart why not.` },
  doc: { did: 'You wrote', didnt: 'Your notes left out', do: (x) => `Add ${x} to the note.` },
}
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

/** A skill's feedback built from its breakdown, for patients without written feedback. Same four parts, same rules. */
export function builtSkill(key: SkillKey, c: BComp, didnt: { chose: string; why: string; should: string }[]): ProfSkill {
  const items = c.groups.flatMap((g) => g.items)
  const groupOf = (x: BItem) => c.groups.find((g) => g.items.includes(x))?.title ?? ''
  const q = (s: string) => `“${stop(s)}”`
  // What you did well: only a right answer the answer key explains (its note says why it mattered). A bare correct
  // answer isn't feedback; the Breakdown already ticks it.
  const good = items.find((x) => x.mark === 'done' && x.note?.trim())
  const well = good ? [{ text: `${VERB[key].did} ${q(good.text)}. ${cap(stop(good.note!.trim()))}.`, at: [good.text], activity: activityFor(key, groupOf(good), good.text) }] : []
  // What I'd change: the two that cost most, wrong before missed before not needed.
  // Ones the answer key explains come first, so "Why it matters" is about this patient, not a stock line.
  const bad = (['wrong', 'missed', 'extra'] as const)
    .flatMap((m) => items.filter((x) => x.mark === m).sort((a, b) => Number(!a.note) - Number(!b.note))).slice(0, 2)
  const change = bad.map((x: BItem) => {
    const match = didnt.find((m) => stop(m.chose).toLowerCase().includes(stop(x.text).toLowerCase().slice(0, 24)))
    const text = x.mark === 'wrong' ? `You chose ${q(x.text)}.` : x.mark === 'extra' ? `You chose ${q(x.text)}, which this patient didn’t need.` : `${VERB[key].didnt} ${q(x.text)}.`
    const why = x.note ?? match?.why ?? (x.mark === 'extra' ? 'It didn’t change what happened next, and it cost time.' : 'This patient needed it, because it changes what happens next.')
    const doIt = x.should ? `Choose ${q(x.should)} instead.` : match?.should ?? (x.mark === 'extra' ? 'Leave it out unless something in the history or examination points to it.' : VERB[key].do(q(x.text)))
    return { text, why, do: doIt, at: [x.text, ...(x.should ? [x.should] : [])], activity: activityFor(key, groupOf(x), x.text),
      ...(x.unsafe ? { level: 'correction' as const } : {}), ...(x.unscored ? { unscored: true } : {}), ...(x.mark === 'missed' ? { add: true } : {}) }
  })
  return { read: plainTakeaway(c.takeaway), well, change, next: change.length ? NEXT[key] : FURTHER[key] }
}

const NAMES: Record<SkillKey, string> = { hx: 'History taking', ex: 'Physical exam', dm: 'Decision making', mg: 'Management', tx: 'Treatment', doc: 'Documentation' }

function builtVisit(comps: BComp[], scores: (number | null)[], target: number, d: { worked: string[]; didnt: { should: string }[]; better: string[] }): ProfVisit {
  const scored = SKILL_KEYS.map((k, i) => ({ k, i, s: scores[i] })).filter((x): x is { k: SkillKey; i: number; s: number } => x.s != null)
  const under = scored.filter((x) => x.s < target).sort((a, b) => a.s - b.s).slice(0, 4)
  const best = [...scored].sort((a, b) => b.s - a.s)[0]
  const opening = under.length
    ? `${d.worked[0] ? stop(d.worked[0]) + '. ' : ''}Most of your points went in ${under.slice(0, 2).map((x) => lower(NAMES[x.k])).join(' and ')}.`
    : `${d.worked[0] ? stop(d.worked[0]) + '. ' : ''}Every skill is at target. Now make it faster and tidier.`
  return {
    opening,
    chainKind: 'gaps',
    chain: under.map((x) => ({ skill: x.k, text: plainTakeaway(comps[x.i].takeaway) })),
    oneThing: d.didnt[0]?.should ?? d.better[0] ?? 'Keep the same order next time.',
    strength: best ? `Your strongest skill was ${lower(NAMES[best.k])}, at ${best.s}%.` : undefined,
  }
}

export function professorFor(id: string, comps: BComp[], scores: (number | null)[], target: number, d: { worked: string[]; didnt: { chose: string; why: string; should: string }[]; better: string[] }): Professor {
  if (id === 'donna-williams') return DONNA
  const skills: Partial<Record<SkillKey, ProfSkill>> = {}
  SKILL_KEYS.forEach((k, i) => { if (comps[i] && scores[i] != null) skills[k] = builtSkill(k, comps[i], d.didnt) })
  return { visit: builtVisit(comps, scores, target, d), skills }
}

/** Donna's written feedback, for the score bands in data/bands.ts (they reuse her Documentation points). */
export const DONNA_PROFESSOR = DONNA
