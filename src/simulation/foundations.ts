// Foundations (Samyak, 30 Nov): the doctor-approved basics of working as a clinician, eight sections, one for each
// kind of step in the visit (docs/current/30_Foundations_Content_Student.md, handoff in 31). They're how the professor
// teaches in the Guided patient: on a step that has a section, his guide is that section in place of his own notes, and
// he reads its core idea aloud; the rest is there to read and come back to. From then on (Guided replay, Supervised,
// Independent) the same sections open from Guide, never by themselves. the Baseline patient stays the baseline: no guide.
// 1 Dec: every page belongs to one of the eight; see "Which page shows which briefing" below.
//
// The words are the doctor's: they come from doc 30 through `npm run foundations:build` (scripts/build-foundations.mjs)
// into foundations.json. Never edit the JSON or shorten a sentence here; change doc 30 and have the doctor check it.
// The photos in doc 30 are third-party placeholders: they show as "Picture to come" boxes (11_Backend_Handoff).
import data from './foundations.json'
import type { Step } from './data'
import type { Phase } from './profHelp'

export type FBlock =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'ul' | 'ol'; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'flow'; steps: string[] }
  | { t: 'formula'; text: string }
  | { t: 'quote'; text: string }
  | { t: 'img'; alt: string; source?: string; count?: number }
  | { t: 'example'; title: string; blocks: FBlock[] }
  | { t: 'avoid' | 'remember'; blocks: FBlock[] }
/** A sentence he says, and the slide's points it's about (indexes into pointsOf(blocks)); 'all': he runs through them. */
export type Line = { text: string; hl: number[] | 'all' }
export type Slide = { title: string; blocks: FBlock[]; say: string; lines: Line[] }
export type Foundation = { n: number; title: string; supports: string; core: string; blocks: FBlock[]; lecture: Slide[] }

export const FOUNDATIONS = (data as unknown as { sections: Foundation[] }).sections

/* Briefings (Samyak, 30 Nov). Each section's briefing is the basics (doc 32, the same in every rotation) and then a
   short part for the rotation the learner is on (doc 33; Endocrinology so far). The first time, the learner gets both;
   in a later rotation they've seen the basics, so the briefing is the rotation's part alone, with the basics a button
   away. He opens the rotation's part with a different line each way: a segue after the basics, or a reminder that the
   basics came in a previous rotation. */
/** A slide of a rotation's part (`rot`). `chapter`: the title slide that opens a part (2 Dec), which he talks over. */
export type DeckSlide = Slide & { rot?: boolean; chapter?: 'basics' | 'rot' }
export type RotationPart = { n: number; after: Line[]; alone: Line[]; slides: Slide[] }
export const ROTATION_BRIEFINGS = (data as unknown as { rotations: { name: string; parts: RotationPart[] }[] }).rotations
export const rotationPart = (rot: string | null, n: number): RotationPart | null =>
  ROTATION_BRIEFINGS.find((r) => r.name === rot)?.parts.find((p) => p.n === n) ?? null
/** 'full': the basics, then the rotation's part (if it has one). 'rot': the rotation's part on its own. */
export type DeckMode = 'full' | 'rot'
/* 2 Dec (Samyak: "visually we need to differentiate between the basics and the specifics… both by what the professor
   is saying and visually"; in a later rotation "the ability for them to go and see the basics… and then come back to
   the specifics"). Where a briefing has a rotation part, the deck is always both parts, each opened by a title slide
   he talks over: the basics' says the briefing has two parts; the rotation's is his segue ('full', after the basics)
   or his reminder that the basics came in an earlier rotation ('rot').
   2 Dec, later (Samyak: "if it's set as a later rotation, then the specifics should come before, and then the basics
   go at the end"; "we don't want to overwhelm them"): in 'rot' the rotation's part comes first and the basics follow
   as an optional refresher. The player stops at the end of the rotation's part and offers them (lecture.tsx). */
const refresherLines: Line[] = [
  { text: 'Here are the basics again, the same in every rotation.', hl: [] },
  { text: 'Skip ahead to whatever you want to brush up on.', hl: [] },
]
const chapterLines = (rot: string): Line[] => [
  { text: 'This briefing has two parts.', hl: [] },
  { text: 'First, the basics: how to approach this in every rotation.', hl: [] },
  { text: `Then what's specific to ${rot}.`, hl: [] },
]
export function deckOf(f: Foundation, rot: string | null, mode: DeckMode): DeckSlide[] {
  const part = rotationPart(rot, f.n)
  if (!part || !rot) return f.lecture
  const basics: DeckSlide[] = [{ title: 'The basics', blocks: [], say: '', chapter: 'basics', lines: mode === 'rot' ? refresherLines : chapterLines(rot) }, ...f.lecture]
  const own: DeckSlide[] = [{ title: rot, blocks: [], say: '', chapter: 'rot', rot: true, lines: mode === 'rot' ? part.alone : part.after }, ...part.slides.map((x) => ({ ...x, rot: true }))]
  return mode === 'rot' ? [...own, ...basics] : [...basics, ...own]
}

/* Which page shows which briefing (Samyak, 1 Dec: "The only confusion right now we have is what to show for different
   pages"). Eight briefings, each with one page of its own, where it plays (by itself, in the learner's Guided case of
   a rotation). Every other page points to the briefing that covers it, with one line from the professor and a button.
   By the step's title as the case names it, never a patient's step id, so any patient of the rotation can be the
   Guided one. (Briefings 9 and 10 and the step notes, 1 Dec morning, were dropped: 06, "One guide on every step".) */
/** The page where each briefing plays. Section 8 plays on the first page of Send Home. */
const HOME: Record<string, number> = {
  'History Taking': 1, 'Physical Exam': 2, 'Emergent Care': 3, 'Differential Diagnosis': 4,
  'Laboratory Tests': 5, 'Working Diagnosis': 6, 'Management Plan': 7, 'Home Orders': 8,
}
/** The pages that only point to a briefing, first visit. Anything else in the visit (and on a hospital day, anything
 *  not below) is patient management (7). */
const POINTS: Record<string, number> = { 'Final Diagnosis': 6 }
const DAY: Record<string, number> = { Inquiry: 1, 'Physical Exam': 2, 'Laboratory Tests': 5 }
const dayOf = (step: Step) => /^POD/.test(step.section)
/** Which briefing covers a step. */
export function foundationFor(step: Step): Foundation | null {
  const n = step.section === 'Send Home' ? 8
    : dayOf(step) ? DAY[step.title] ?? 7
    : HOME[step.title] ?? POINTS[step.title] ?? 7
  return FOUNDATIONS.find((f) => f.n === n) ?? null
}
/** This is the briefing's own page: it plays here. Elsewhere, the professor points to it. */
export const playsHere = (step: Step) => !dayOf(step) && HOME[step.title] !== undefined
/** A step as the professor names it ("General order", "Physical exam, hospital day 2"). */
export function stepLabel(step: Step): string {
  const t = step.title.charAt(0) + step.title.slice(1).toLowerCase()
  const d = /^POD(\d)/.exec(step.section)
  return d ? `${t}, hospital day ${d[1]}` : t
}

/** the Baseline patient is the baseline (01 §7): no guide of any kind. */
export const foundationsOn = (phase: Phase) => phase !== 'base'
