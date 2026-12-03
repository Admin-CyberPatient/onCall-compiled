// Foundations (Samyak, 30 Nov): the doctor-approved basics of working as a clinician, nine sections (Treatment, 3 Dec), one for each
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
import { ADMIN_KEY } from '../data/catalog'
import { packsOf, slideKey, visitPatient, type BriefingEdits, type Motion, type SceneSpec, type SlideMedia } from './briefingEdits'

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
export type Slide = {
  title: string; blocks: FBlock[]; say: string; lines: Line[]
  /** From a briefing pack (Admin → Briefings, 3 Dec): the slide's key (briefingEdits.ts), how it comes in, its own CSS, a picture. */
  key?: string; motion?: Motion; css?: string; image?: SlideMedia | null
  /** 3 Dec: CSS for phones and tablets only (briefingEdits.ts DEVICES; slideCss puts them in media queries). */
  phone?: string; tablet?: string
  /** 3 Dec: a Stage Show scene that opens the slide (briefingEdits.ts SceneSpec, lectureScenes.tsx). */
  scene?: SceneSpec
}
/** `documentation` (3 Dec, Samyak: "you do history taking basics, then… you talk about the chart"): one small slide on
 *  what to write for this step, after the part's other slides. From a briefing pack (doc 41); none in the doctor's files yet. */
export type Foundation = { n: number; title: string; supports: string; core: string; blocks: FBlock[]; lecture: Slide[]; documentation?: Slide }

/** The doctor's words as built from doc 30 (before any Admin edits). Admin → Briefings shows these beside its edits. */
export const ORIGINAL = structuredClone(data) as unknown as { sections: Foundation[]; rotations: { name: string; parts: RotationPart[] }[] }
const live = structuredClone(ORIGINAL)
export const FOUNDATIONS = live.sections
/** Each point on a slide, in the order a script line's `hl` numbers them (lecture.tsx lights them in this order). */
export const pointsOf = (blocks: FBlock[]): string[] => blocks.flatMap((b) =>
  b.t === 'ul' || b.t === 'ol' ? b.items : b.t === 'table' ? b.rows.map((r) => r[0]) : b.t === 'flow' ? b.steps : b.t === 'p' || b.t === 'quote' || b.t === 'formula' ? [b.text] : [])

/* Briefings (Samyak, 30 Nov). Each section's briefing is the basics (doc 32, the same in every rotation) and then a
   short part for the rotation the learner is on (doc 33; Endocrinology so far). The first time, the learner gets both;
   in a later rotation they've seen the basics, so the briefing is the rotation's part alone, with the basics a button
   away. He opens the rotation's part with a different line each way: a segue after the basics, or a reminder that the
   basics came in a previous rotation. */
/** A slide of a rotation's part (`rot`). `chapter`: the title slide that opens a part (2 Dec), which he talks over. */
export type DeckSlide = Slide & { rot?: boolean; chapter?: 'basics' | 'rot'; doc?: boolean }
export type RotationPart = { n: number; after: Line[]; alone: Line[]; slides: Slide[]; documentation?: Slide }
/** A part's slides with its documentation slide last (Admin and the deck number them in this order). */
export const withDoc = (slides: Slide[], doc?: Slide): DeckSlide[] => doc ? [...slides, { ...doc, doc: true }] : slides
export const ROTATION_BRIEFINGS = live.rotations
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
/** `part`: the rotation's part to use (Admin → Briefings' preview passes its own, with packs it's previewing). */
export function deckOf(f: Foundation, rot: string | null, mode: DeckMode, part: RotationPart | null = rotationPart(rot, f.n)): DeckSlide[] {
  if (!part || !rot) return withDoc(f.lecture, f.documentation)
  const basics: DeckSlide[] = [{ title: 'The basics', blocks: [], say: '', chapter: 'basics', lines: mode === 'rot' ? refresherLines : chapterLines(rot) }, ...withDoc(f.lecture, f.documentation)]
  const own: DeckSlide[] = [{ title: rot, blocks: [], say: '', chapter: 'rot', rot: true, lines: mode === 'rot' ? part.alone : part.after }, ...withDoc(part.slides, part.documentation).map((x) => ({ ...x, rot: true }))]
  return mode === 'rot' ? [...own, ...basics] : [...basics, ...own]
}

/* Which page shows which briefing (Samyak, 1 Dec: "The only confusion right now we have is what to show for different
   pages"). Eight briefings, each with one page of its own, where it plays (by itself, in the learner's Guided case of
   a rotation). Every other page points to the briefing that covers it, with one line from the professor and a button.
   By the step's title as the case names it, never a patient's step id, so any patient of the rotation can be the
   Guided one. (Briefings 9 and 10 and the step notes, 1 Dec morning, were dropped: 06, "One guide on every step".) */
/** The page where each briefing plays. Section 8 plays on the first page of Send Home. */
/* 3 Dec (Samyak: the Treatment basics are the doctor's treatment-plan and monitoring slides, moved out of 7): a ninth
   briefing, Treatment, plays on the first visit's Medication page; Inputs, and a hospital day's Inputs and Medication,
   point to it (doc 40). Send Home's Medication stays with Discharge (8). */
const HOME: Record<string, number> = {
  'History Taking': 1, 'Physical Exam': 2, 'Emergent Care': 3, 'Differential Diagnosis': 4,
  'Laboratory Tests': 5, 'Working Diagnosis': 6, 'Management Plan': 7, 'Home Orders': 8, Medication: 9,
}
/** The pages that only point to a briefing, first visit. Anything else in the visit (and on a hospital day, anything
 *  not below) is patient management (7). */
const POINTS: Record<string, number> = { 'Final Diagnosis': 6, Inputs: 9 }
const DAY: Record<string, number> = { Inquiry: 1, 'Physical Exam': 2, 'Laboratory Tests': 5, Inputs: 9, Medication: 9 }
const dayOf = (step: Step) => /^POD/.test(step.section)
/** Which briefing covers a step. */
export function foundationFor(step: Step): Foundation | null {
  const n = step.section === 'Send Home' ? 8
    : dayOf(step) ? DAY[step.title] ?? 7
    : HOME[step.title] ?? POINTS[step.title] ?? 7
  return FOUNDATIONS.find((f) => f.n === n) ?? null
}
/** This is the briefing's own page: it plays here. Elsewhere, the professor points to it. */
export const playsHere = (step: Step) => !dayOf(step) && HOME[step.title] !== undefined && foundationFor(step)?.n === HOME[step.title]
/** A step as the professor names it ("General order", "Physical exam, hospital day 2"). */
export function stepLabel(step: Step): string {
  const t = step.title.charAt(0) + step.title.slice(1).toLowerCase()
  const d = /^POD(\d)/.exec(step.section)
  return d ? `${t}, hospital day ${d[1]}` : t
}

/** the Baseline patient is the baseline (01 §7): no guide of any kind. */
export const foundationsOn = (phase: Phase) => phase !== 'base'

/* ---------- Admin → Briefings (3 Dec) ---------- */
/** The opening lines a new rotation part gets when an uploaded deck makes one. */
const partLines = (rot: string) => ({
  after: [{ text: `Now, what's specific to ${rot}.`, hl: [] as number[] }],
  alone: [{ text: `You've had the basics in an earlier rotation. Here's what's specific to ${rot}.`, hl: [] as number[] }],
})
/** Lay the Admin's briefing packs (and Remake audio's record) over a copy of the doctor's briefings. Used here at load, and by Admin → Briefings' preview. */
export function applyBriefingEdits(base: { sections: Foundation[]; rotations: { name: string; parts: RotationPart[] }[] }, e: BriefingEdits | null | undefined, patient: string | null) {
  const out = structuredClone(base)
  /** The basics (a section) or a rotation's part, made if asked. */
  const holder = (n: number, rot: string | null, make: boolean): { slides: Slide[]; documentation?: Slide; part?: RotationPart } | null => {
    if (!rot) { const f = out.sections.find((x) => x.n === n); return f ? { slides: f.lecture, documentation: f.documentation } : null }
    let r = out.rotations.find((x) => x.name === rot)
    if (!r && make) out.rotations.push(r = { name: rot, parts: [] })
    let part = r?.parts.find((p) => p.n === n)
    if (r && !part && make) r.parts.push(part = { n, ...partLines(rot), slides: [] })
    return part ? { slides: part.slides, documentation: part.documentation, part } : null
  }
  const slidesOf = (n: number, rot: string | null, make: boolean): Slide[] | null => holder(n, rot, make)?.slides ?? null
  /** Every slide of the part, the documentation slide last (keys and Remake audio count it as the next slide). */
  const allOf = (n: number, rot: string | null): Slide[] => { const h = holder(n, rot, false); return h ? [...h.slides, ...(h.documentation ? [h.documentation] : [])] : [] }
  const setDoc = (n: number, rot: string | null, doc: Slide) => {
    if (!rot) { const f = out.sections.find((x) => x.n === n); if (f) f.documentation = doc; return }
    const h = holder(n, rot, true); if (h?.part) h.part.documentation = doc
  }
  const packs = packsOf(e).filter((p) => p.on)
  const parts = packs.flatMap((p) => p.parts).filter((x) => !x.patient || x.patient === patient)
  // Slides first (a later pack wins), then the per-slide edits, then each part's CSS on top.
  for (const x of parts) {
    if (x.slides?.length) {
      const list = slidesOf(x.n, x.rotation, true)
      if (list) list.splice(0, list.length, ...structuredClone(x.slides))
    }
    if (x.documentation) setDoc(x.n, x.rotation, structuredClone(x.documentation))
    if (x.rotation && (x.after?.length || x.alone?.length)) {
      const part = holder(x.n, x.rotation, true)?.part
      if (part && x.after?.length) part.after = structuredClone(x.after)
      if (part && x.alone?.length) part.alone = structuredClone(x.alone)
    }
  }
  // Scenes added by title, over whatever slides the part has now (3 Dec).
  for (const x of parts) if (x.scenes) for (const sl of allOf(x.n, x.rotation)) { const sc = x.scenes[sl.title]; if (sc) sl.scene = structuredClone(sc) }
  const keyed = (n: number, rot: string | null) => allOf(n, rot).forEach((sl, i) => { sl.key = slideKey(n, rot, i) })
  for (const f of out.sections) { keyed(f.n, null); for (const r of out.rotations) keyed(f.n, r.name) }
  for (const [key, ed] of Object.entries(e?.slides ?? {})) {
    const [n, rot, i] = key.split('|')
    const sl = allOf(Number(n), rot === 'basics' ? null : rot)[Number(i)]
    if (!sl) continue
    if (ed.title != null) sl.title = ed.title
    if (ed.blocks) sl.blocks = ed.blocks
    if (ed.lines) { sl.lines = ed.lines; sl.say = ed.lines.map((l) => l.text).join(' ') }
    if (ed.motion) sl.motion = ed.motion
    if (ed.css) sl.css = ed.css
    if (ed.image !== undefined) sl.image = ed.image
  }
  const join = (a?: string, b?: string) => [a, b].filter(Boolean).join('\n') || undefined
  for (const x of parts) if (x.css || x.phone || x.tablet) {
    for (const sl of allOf(x.n, x.rotation)) { sl.css = join(x.css, sl.css); sl.phone = join(x.phone, sl.phone); sl.tablet = join(x.tablet, sl.tablet) }
  }
  return out
}
/** Prototype only: the Admin's briefing edits, read once when the simulation loads (data/catalog.ts reads the rest). */
function adminBriefings(): BriefingEdits | null {
  try { return (JSON.parse(localStorage.getItem(ADMIN_KEY) ?? 'null') as { briefings?: BriefingEdits } | null)?.briefings ?? null } catch { return null }
}
{
  const edited = applyBriefingEdits(ORIGINAL, adminBriefings(), visitPatient())
  FOUNDATIONS.splice(0, FOUNDATIONS.length, ...edited.sections)
  ROTATION_BRIEFINGS.splice(0, ROTATION_BRIEFINGS.length, ...edited.rotations)
}
