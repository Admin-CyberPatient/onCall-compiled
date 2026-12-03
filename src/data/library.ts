// The Library's content (20 Nov): CyberPatient's educational resources, from the staging export.
// library.json is written by scripts/build-library.mjs (collections, articles, section titles, and each article's body
// up to a size cap; sections past the cap are marked `cut`). Prototype only: in production the site reads the
// educational-resources API (docs/current/11_Backend_Handoff.md, "Library").
// Rules (01 §13): collections are the source's own categories, learner-first; "Introduction to Simulation" is left
// out; nursing, midwifery, physiotherapy and interprofessional collections sit under "Other professions". No reading
// minutes anywhere (visits are the only measure; never mention time): an article says Video or Reading and how many
// videos or sections it has.
import raw from './library.json'
// 2 Dec: CyberPatient's specialty articles for OnCall (eyes, skin, ear, nose and throat), from a Word document, written
// by scripts/library-docx.py. The export had none on these. They come tagged with a rotation and skills.
import specialty from './librarySpecialty.json'
import type { RotationId } from '../types'

export interface LibCollection {
  slug: string; name: string; parent: string | null; order: number; group: 'main' | 'other'; count: number
  /** A picture for the collection (public/library/): its own cover, or a picture from an article inside it. */
  cover?: string
  /** A top collection with no cover of its own: covers of the collections inside it, up to three. */
  covers?: string[]
}
export type LibBlock =
  | { t: 'html'; html: string }
  | { t: 'video'; src: string; label?: string }
  /** src '': the image was lost on the old site, or is stored where the prototype can't reach. */
  | { t: 'img'; src: string; alt?: string; cap?: string }
export interface LibSection { id: string; title: string; blocks?: LibBlock[]; cut?: boolean }
export interface LibArticle { slug: string; title: string; cats: string[]; videos: number; images: number; about: string; sections: LibSection[]; /** Its first clean picture, when it has one (public/library/thumbs/). */ thumb?: string
  /** The skills it helps with (specialty articles only; the export has no tags). */ skills?: string[] }
export type LibKind = 'Video' | 'Reading'

type LibData = { collections: LibCollection[]; articles: LibArticle[] }
const data = raw as unknown as LibData
const extra = specialty as unknown as LibData
export const COLLECTIONS = [...extra.collections, ...data.collections]
export const ARTICLES = [...extra.articles, ...data.articles]

const byOrder = (a: LibCollection, b: LibCollection) => a.order - b.order
export const collection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug)
export const article = (slug: string) => ARTICLES.find((a) => a.slug === slug)
export const topCollections = (group: 'main' | 'other') => COLLECTIONS.filter((c) => !c.parent && c.group === group).sort(byOrder)
export const childrenOf = (slug: string) => COLLECTIONS.filter((c) => c.parent === slug).sort(byOrder)
/** Articles filed directly in a collection, in the source's order. */
export const articlesIn = (slug: string) => ARTICLES.filter((a) => a.cats.includes(slug))
/** A collection's ancestors, outermost first, then itself. */
export function trail(slug: string): LibCollection[] {
  const out: LibCollection[] = []
  for (let c = collection(slug); c; c = c.parent ? collection(c.parent) : undefined) out.unshift(c)
  return out
}
/** The collection an article is read in: the one it was opened from if it's filed there, else its first. */
export const homeOf = (a: LibArticle, from?: string) => collection(from && a.cats.includes(from) ? from : a.cats[0])

export const kindOf = (a: LibArticle): LibKind => (a.videos > 0 ? 'Video' : 'Reading')
const n = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`
/** "3 videos · 4 sections". Never a reading time. */
export function sizeOf(a: LibArticle): string {
  const named = a.sections.filter((s) => s.title).length
  return [a.videos ? n(a.videos, 'video') : '', named > 1 ? n(named, 'section') : ''].filter(Boolean).join(' · ')
}
export const countLabel = (count: number) => n(count, 'article')

/** Search titles, section titles and collection names. Every word must match; title matches come first.
 *  Prototype: production searches the whole text (the export's `searchText`). */
export function searchLibrary(q: string): LibArticle[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored: { a: LibArticle; score: number }[] = []
  for (const a of ARTICLES) {
    const title = a.title.toLowerCase()
    const rest = (a.sections.map((s) => s.title).join(' ') + ' ' + a.cats.map((c) => collection(c)?.name ?? '').join(' ') + ' ' + a.about).toLowerCase()
    if (!words.every((w) => title.includes(w) || rest.includes(w))) continue
    scored.push({ a, score: words.filter((w) => title.includes(w)).length * 2 + (title.startsWith(words[0]) ? 1 : 0) })
  }
  return scored.sort((x, y) => y.score - x.score).map((x) => x.a)
}

/** The article before and after this one in its collection. */
export function neighbours(a: LibArticle, inCollection: string): { prev?: LibArticle; next?: LibArticle } {
  const list = articlesIn(inCollection)
  const i = list.findIndex((x) => x.slug === a.slug)
  return i < 0 ? {} : { prev: list[i - 1], next: list[i + 1] }
}

/** Library articles for a rotation, each with the skill it helps with. By skill or presentation, never a diagnosis
 *  (01: no diagnosis outside the debrief). Stand-in tagging, written by hand here: the export has no rotation or
 *  skill tags, so production needs them authored (11 Backend handoff, "Library"). */
export interface LibPick { article: LibArticle; skill: string }
const HISTORY = ['introduction-to-history-taking-skills', 'history-taking-competencies-for-medical-students-dfcc0846']
const EXAM: Partial<Record<string, string[]>> = {
  cardio: ['examination-of-the-heart', 'how-to-take-blood-pressure-reading'],
  resp: ['examination-of-the-thorax-and-lungs', 'physical-examination-of-the-airway'],
  gastro: ['examination-of-the-abdomen', 'examination-of-the-rectum'],
  surgery: ['examination-of-the-abdomen', 'examination-of-the-rectum'],
  uro: ['examination-of-the-abdomen', 'examination-of-the-rectum'],
  obgyn: ['examination-of-the-pelvis', 'examination-of-the-abdomen'],
  peds: ['taking-a-temperature', 'examination-of-the-thorax-and-lungs'],
}
const EXAM_DEFAULT = ['taking-a-temperature', 'how-to-take-blood-pressure-reading']
/** Specialty articles (2 Dec): the rotation's own exam article, then the presentations its patients come with,
 *  in place of the general exam picks. Titles name a presentation, never a diagnosis. */
const SPECIALTY: Partial<Record<string, { exam: string; seen: string[] }>> = {
  eyes: { exam: 'focused-eye-examination', seen: ['red-eye', 'sudden-vision-loss'] },
  derm: { exam: 'examining-the-skin-and-describing-a-rash', seen: ['painful-red-or-swollen-skin', 'new-blisters'] },
}
export function picksFor(rotationId: RotationId): LibPick[] {
  const pick = (slug: string, skill: string): LibPick[] => { const a = article(slug); return a ? [{ article: a, skill }] : [] }
  const sp = SPECIALTY[rotationId]
  if (sp) return [...HISTORY.slice(0, 1).flatMap((s) => pick(s, 'History taking')), ...pick(sp.exam, 'Physical exam'), ...sp.seen.flatMap((s) => pick(s, 'Decision making'))]
  return [...HISTORY.flatMap((s) => pick(s, 'History taking')), ...(EXAM[rotationId] ?? EXAM_DEFAULT).flatMap((s) => pick(s, 'Physical exam'))]
}

/** Route ids: "c.<collection slug>" and "a.<article slug>" (#library-c.radiology, #library-a.venipuncture). */
export const libraryId = { collection: (slug: string) => 'c.' + slug, article: (slug: string) => 'a.' + slug }
export function parseLibraryId(id: string | undefined): { collection?: LibCollection; article?: LibArticle; missing?: boolean } {
  if (!id) return {}
  const slug = id.slice(2)
  if (id.startsWith('c.')) { const c = collection(slug); return c ? { collection: c } : { missing: true } }
  if (id.startsWith('a.')) { const a = article(slug); return a ? { article: a } : { missing: true } }
  return { missing: true }
}
