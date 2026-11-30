// Fake "AI patient" for the AI History Taking version (Samyak, 24 Nov). No model, no network: the learner's typed
// question is matched by keywords to the closest question in the case's click-through list, and the patient gives
// that question's answer. In production this is a language model playing the patient from the case file; the matched
// question ids still drive the chart and the feedback page. See 11_Backend_Handoff.md.
import type { HistoryCategory } from './data'

type Q = HistoryCategory['questions'][number]

const STOP = new Set(('a an the is are was were be been do does did you your yours i me my we us it its this that these those ' +
  'to of in on at for with any have has had can could would will should please tell about any anything there here what ' +
  'when how why who which where so and or but if ok okay now today mr sir just some ever been').split(' '))

// Words that mean the same thing to a patient. Each group collapses to its first word.
const SAME: string[][] = [
  ['problem', 'bring', 'brings', 'brought', 'wrong', 'matter', 'trouble', 'complaint', 'seem', 'seems', 'concern', 'happening'],
  ['feel', 'feeling', 'feels'],
  ['pain', 'hurt', 'hurts', 'hurting', 'ache', 'aching', 'discomfort', 'sore', 'pressure', 'tightness'],
  ['breath', 'breathe', 'breathing', 'breathless', 'sob', 'winded', 'air'],
  ['start', 'started', 'begin', 'began', 'onset', 'first', 'long'],
  ['sudden', 'suddenly', 'gradual', 'gradually', 'quickly', 'slowly'],
  ['worse', 'worsen', 'aggravate', 'aggravates', 'increase', 'heavier'],
  ['better', 'relieve', 'relieves', 'ease', 'eases', 'improve', 'improving', 'help', 'helps'],
  ['radiate', 'radiates', 'spread', 'spreads', 'go', 'goes', 'move', 'anywhere', 'else', 'arm', 'jaw'],
  ['rate', 'scale', 'severe', 'severity', 'bad', '10', 'ten'],
  ['smoke', 'smoking', 'cigarette', 'cigarettes', 'tobacco', 'vape'],
  ['alcohol', 'drink', 'drinking', 'beer', 'wine'],
  ['medication', 'medications', 'medicine', 'medicines', 'meds', 'pills', 'drugs', 'take', 'taking'],
  ['condition', 'conditions', 'illness', 'illnesses', 'problems', 'disease', 'history'],
  ['family', 'father', 'mother', 'parents', 'dad', 'mom', 'siblings', 'brother', 'sister'],
  ['allergy', 'allergies', 'allergic'],
  ['surgery', 'surgeries', 'operation', 'operations'],
  ['work', 'job', 'occupation', 'living'],
  ['exercise', 'active', 'activity', 'sport'],
  ['sweat', 'sweating', 'sweaty', 'nausea', 'nauseous', 'sick', 'vomit', 'vomiting'],
  ['fever', 'chills', 'temperature', 'hot', 'cold'],
  ['swelling', 'swollen', 'legs', 'ankles', 'feet'],
  ['position', 'lying', 'sitting', 'posture'],
  ['rest', 'resting', 'stop'],
  ['doing', 'activity', 'happened'],
  ['before', 'previously', 'again', 'past'],
  ['old', 'age'],
  ['appetite', 'eating', 'hungry'],
  ['bowel', 'stool', 'gas', 'poop'],
]
const CANON = new Map<string, string>()
SAME.forEach((g) => g.forEach((w) => CANON.has(w) || CANON.set(w, g[0])))

const words = (s: string) => s.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+/g) ?? []
const stem = (w: string) => CANON.get(w) ?? CANON.get(w.replace(/(ing|ed|es|s)$/, '')) ?? w.replace(/(ing|ed|es|s)$/, '')
const keys = (s: string) => new Set(words(s).filter((w) => !STOP.has(w)).map(stem))

const GREETING = /^(hi|hello|hey|good (morning|afternoon|evening))\b/i
const INTRO = /\b(i am|i'm|im|my name is)\b.*\b(doctor|dr|student|resident|clerk)\b/i

export type Reply = { text: string; matched: Q | null; score?: number }

/** The patient's reply to a free-text question. `matched` is the case question it counts as, if any. */
export function reply(question: string, all: Q[], asked: string[]): Reply {
  const t = question.trim()
  if (INTRO.test(t)) return { text: 'Nice to meet you, doctor.', matched: null }
  if (GREETING.test(t) && words(t).length <= 4) return { text: asked.length ? 'Hi again.' : 'Hello, doctor.', matched: null }
  const mine = keys(t)
  if (!mine.size) return { text: 'Sorry, I didn’t catch that. Could you ask me another way?', matched: null }
  let best: { q: Q; score: number } | null = null
  for (const q of all) {
    const theirs = keys(q.q)
    let hit = 0
    theirs.forEach((k) => mine.has(k) && hit++)
    if (!hit) continue
    // Share of the case question's key words the learner used, with a small bonus for each extra hit.
    const score = hit / theirs.size + hit * 0.05
    if (!best || score > best.score) best = { q, score }
  }
  if (!best || best.score < 0.34) return { text: 'I’m not sure what you mean. Could you ask that differently?', matched: null }
  return { text: best.q.a, matched: best.q, score: best.score }
}

/** Spoken questions (25 Nov): speech recognition gives several guesses at what was said. Accents and grammar
 *  slips make the top guess wrong more often, so every guess is tried and the one that best matches a case
 *  question wins. Returns the reply and the guess it came from (shown as what you said). */
export function replyToSpeech(guesses: string[], all: Q[], asked: string[]): Reply & { heard: string } {
  let best: (Reply & { heard: string }) | null = null
  for (const g of guesses) {
    const r = { ...reply(g, all, asked), heard: g }
    if (!best) { best = r; continue }
    const rank = (x: Reply) => (x.matched ? 1 + (x.score ?? 0) : 0)
    if (rank(r) > rank(best)) best = r
  }
  return best ?? { text: 'Sorry, I didn’t catch that. Could you say it again?', matched: null, heard: '' }
}
