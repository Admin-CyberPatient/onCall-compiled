// The professor's briefings (Samyak, 30 Nov; "briefing", not "lecture", in everything the learner sees): which one is
// open, whether it's minimised or playing, where the learner stopped in each, and what they've already been shown.
// One briefing per Foundations section (foundations.ts): the basics (doc 32), then a part for the learner's rotation
// (doc 33).
//
// The rule: the first time a learner reaches a step of a section in a rotation's Guided case (the Guided patient, patient 2), that
// section's briefing opens by itself, once per rotation. The very first time, it's the basics and then the rotation's
// part ('full'); in any later rotation the basics have been seen, so it's the rotation's part first ('rot'), stopping
// there, with the basics after it as a refresher. A later rotation with no part written yet opens nothing. After that, it's
// theirs to open from Guide. Where they stopped is kept per briefing and way of watching it, so it reopens on the same
// slide and sentence, in this visit or a later one.
//
// Prototype: kept in this browser (localStorage `oc-briefings`); the prototype bar's "Reset briefings" clears it and
// "As a later rotation" marks the basics seen. The rotation is the case's (every patient plays Daniel Carter's,
// Endocrinology). Production: on the learner's record (11_Backend_Handoff, "Briefings"). All the rules:
// docs/simulation/12-briefings.md.
import { useSyncExternalStore } from 'react'
import { CASE } from './data'
import { FOUNDATIONS, rotationPart, type DeckMode } from './foundations'

export type Pos = { s: number; k: number } // slide, sentence
type Saved = { v?: number; seen: string[]; basics: number[]; done: string[]; started: string[]; pos: Record<string, Pos>; where: Record<string, string>; /** 3 Dec: the way it first opened here, so a repeat try shows the same deck. */ modeAt?: Record<string, DeckMode> }
const KEY = 'oc-briefings'
const empty = (): Saved => ({ v: 2, seen: [], basics: [], done: [], started: [], pos: {}, where: {} })
const load = (): Saved => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '') as Saved
    // v2 (2 Dec): a rotation's deck holds both parts with their title slides, so places saved before point elsewhere.
    if (v && Array.isArray(v.seen) && Array.isArray(v.basics)) return v.v === 2 ? { ...empty(), ...v } : { ...empty(), ...v, v: 2, pos: {} }
  } catch { /* first time */ }
  return empty()
}
const saved = load()
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)) } catch { /* private window */ } }

/** The rotation the learner is in. */
export const ROTATION = CASE.rotation.name
const has = (n: number) => !!rotationPart(ROTATION, n)

const st = {
  /** The open briefing's section number, or 0. */
  open: 0,
  /** How it's being watched: the basics and the rotation's part, or the rotation's part alone. */
  mode: 'full' as DeckMode,
  min: false,
  playing: false,
  /** Bumped when a briefing is (re)opened, so the player starts fresh from the saved place. */
  n: 0,
  /** It opened by itself (the first time), so the player says how to put it away. */
  auto: false,
  /** Bumped by the prototype bar's Reset briefings / As a later rotation, so the page you're on applies it at once. */
  resetN: 0,
}

let version = 0
const subs = new Set<() => void>()
const emit = () => { version++; subs.forEach((f) => f()) }

export function useLecture() {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => version)
  return st
}

/** Where a briefing's place is kept: by section, way of watching, and rotation. */
export const deckId = (n: number, mode: DeckMode) => `${n}|${mode}|${ROTATION}`

/** Briefings already opened in this visit (3 Dec). */
const visitShown = new Set<number>()

export const lecture = {
  /** Open a briefing, expanded, and play it from where the learner stopped (from the start once it was finished). */
  open(n: number, play = true, mode: DeckMode = lecture.modeFor(n)) {
    if (st.open !== n || st.mode !== mode) st.n++
    st.open = n; st.mode = mode; st.min = false; st.playing = play; st.auto = false; emit()
  },
  /** The basics seen in an earlier rotation and this rotation has its own part: just that part. */
  modeFor: (n: number): DeckMode => (saved.basics.includes(n) && has(n) ? 'rot' : 'full'),
  /** The first time a learner reaches this briefing's own page in a rotation's Guided case. Once per rotation. `where`:
   *  the page it opened on. */
  autoOpen(n: number, where = '') {
    const key = `${n}|${ROTATION}`
    if (saved.seen.includes(key)) return false
    saved.seen.push(key)
    if (where) saved.where[key] = where
    const basics = saved.basics.includes(n)
    if (!basics) saved.basics.push(n)
    save()
    if (basics && !has(n)) return false
    saved.modeAt = { ...saved.modeAt, [key]: basics ? 'rot' : 'full' }; save()
    lecture.open(n, true, basics ? 'rot' : 'full'); st.auto = true; emit()
    return true
  },
  /** 3 Dec (Samyak: "when I click on Yes, take me through it, the slide deck should open up by itself"): after Yes, the
   *  briefing on each briefing page opens by itself in this visit, even when it already opened in an earlier try of this
   *  rotation (autoOpen alone opens it once per rotation, so a second try opened nothing). Once per page per visit. */
  openForVisit(n: number, where = '') {
    if (visitShown.has(n)) return
    visitShown.add(n)
    if (lecture.autoOpen(n, where)) return
    if (saved.basics.includes(n) && !has(n)) return // a later rotation with no part of its own here
    lecture.open(n, true, saved.modeAt?.[`${n}|${ROTATION}`] ?? lecture.modeFor(n)); st.auto = true; emit()
  },
  shownThisVisit: (n: number) => visitShown.has(n),
  /** A visit starts (Start on the patient page): every briefing may open again after Yes. */
  newVisit() { visitShown.clear() },
  /** Put away. Where they were is already saved (setPos), so it reopens on that slide and sentence. */
  close() { st.open = 0; st.min = false; st.playing = false; window.speechSynthesis?.cancel(); emit() },
  /** 3 Dec: there's no mini player any more; minimising closes (the place is kept). */
  minimise(m: boolean) { if (m) { lecture.close(); return } st.min = false; emit() },
  setPlaying(p: boolean) { if (st.playing !== p) { st.playing = p; emit() } },
  /** From Guide. Minimised: bring it back as it was. Otherwise open it where they stopped, quiet (Samyak, 30 Nov: "don't
   *  immediately start talking when I open back the guide"); only a briefing never heard yet starts by itself. */
  toggle(n: number) {
    if (st.open === n && !st.min) { lecture.close(); return }
    if (st.open === n) { lecture.minimise(false); return }
    const mode = lecture.modeFor(n)
    lecture.open(n, !saved.started.includes(deckId(n, mode)), mode)
  },
  /** He has started talking in this briefing at least once. */
  heard(id: string) { if (!saved.started.includes(id)) { saved.started.push(id); save() } },
  /** Where they stopped, or null: not started, or finished (it then starts from its own beginning). */
  pos: (id: string): Pos | null => saved.pos[id] ?? null,
  setPos(id: string, p: Pos) { saved.pos[id] = p; save() },
  finished(id: string) { if (!saved.done.includes(id)) saved.done.push(id); delete saved.pos[id]; save(); emit() },
  /** Met in this rotation: it opened by itself, or they've watched it (1 Dec: the professor's pointer line says "We covered this"). */
  met: (n: number) => saved.seen.includes(`${n}|${ROTATION}`) || saved.started.some((id) => id.startsWith(`${n}|`) && id.endsWith(`|${ROTATION}`)),
  /** Every briefing has come up in this rotation (his hello says so only then). */
  allMet: () => FOUNDATIONS.every((f) => lecture.met(f.n)),
  /** Already opened by itself in this rotation. */
  seen: (n: number) => saved.seen.includes(`${n}|${ROTATION}`),
  isOpen: () => st.open > 0,
  isMin: () => st.min,
  done: (id: string) => saved.done.includes(id),
  /** No briefing shown yet, in any rotation: this is the learner's first Guided case with the professor teaching. */
  firstTime: () => saved.seen.length === 0 && saved.basics.length === 0,
  /** The basics were seen in an earlier rotation, this rotation has its own parts, and none has opened here yet. */
  newRotation: () => saved.basics.length > 0 && !saved.seen.some((x) => x.endsWith(`|${ROTATION}`)) && [1, 2, 3, 4, 5, 6, 7, 8].some(has),
  /** Prototype only: forget everything, as for a new learner. */
  reset() { Object.assign(saved, empty()); save(); st.resetN++; lecture.close() },
  /** Prototype only: as for a learner starting a later rotation, who saw the basics in an earlier one. */
  laterRotation() { Object.assign(saved, empty(), { basics: FOUNDATIONS.map((f) => f.n) }); save(); st.resetN++; lecture.close() },
}
