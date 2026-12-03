// Where the prototype starts, and the "Just fixed" list (12 Nov, Samyak: "is there a way that you can always start me off
// on the page that you just fixed? Or provide me with a list of the page that you just fixed, and I can click on it").
// Prototype only.
//
// How it works:
// - FIXES lists the screens Claude fixed, newest first. Claude adds an entry each time a pasted "Copy page" note is
//   fixed, copying the state, learner, plan and view from the note.
// - A fresh load starts on the newest fix. Reloading keeps you where you were (this tab only), until a newer fix is
//   published, which then opens first.
// - The prototype controls have a Go to fix button that opens the newest fix (FIXES[0]); older entries are history.
import type { Learner, PlanTier } from '../types'
import type { View } from '../state/app'
import type { FrameState } from './DeviceFrame'
import { ALL_PRESETS } from './states'
import { SCENARIOS } from './scenarios'

export interface Fix {
  /** Unique, never reused: date + state, e.g. '12-11-YP1'. */
  key: string
  /** The jump state the screen is (or is closest to). */
  state: string
  /** What was fixed, a few words. */
  title: string
  date: string
  /** Learner scenario and plan, when the note's differ from the state's own. */
  s?: string
  plan?: PlanTier
  /** View details from the note (onboarding answers, tab, pop-up), laid over the state's own. */
  v?: View
}

export const FIXES: Fix[] = [
  { key: '03-12-RT11-baseline', state: 'RT11', title: 'Rotations: 1 Baseline · 1 Guided · 2 Supervised · 2 Independent', date: '3 Dec' },
  { key: '01-12-first-rotation-q', state: 'OB4', title: 'Onboarding: everyone picks their first rotation; Grace speaks on the plan and account pages', date: '1 Dec' },
  { key: '01-12-welcome-hello-back', state: 'TR1', title: 'Welcome: Grace introduces herself again', date: '1 Dec' },
  { key: '01-12-grace-recorded', state: 'OB0', title: 'Grace speaks in her recorded voice (onboarding, welcome, tours)', date: '1 Dec' },
  { key: '01-12-tour-fixed-frame', state: 'RT2', title: 'Tour card: Grace’s frame stays one size; long lines widen the card', date: '1 Dec' },
  { key: '01-12-RT-tour-phase', state: 'RT2', title: 'Rotations tour: each phase lights its own pips and patients', date: '1 Dec' },
  { key: '01-12-tour-week', state: 'NR4', title: 'Home tour: This week explained properly', date: '1 Dec' },
  { key: '01-12-SU7-before', state: 'SU7', title: 'About you moved before making the account', date: '1 Dec' },
  { key: '01-12-OB1-heading-only', state: 'OB1', title: 'Onboarding: Grace says only the heading, not the line under it', date: '1 Dec' },
  { key: '01-12-YP0-tile', state: 'YP0', title: 'Your plan: Grace thinks in her talking portrait, not a round photo', date: '1 Dec' },
  { key: '01-12-OB1-talking-face', state: 'OB1', title: 'Onboarding questions: Grace\'s talking portrait, and she says each line', date: '1 Dec' },
  { key: '01-12-OB0-center', state: 'OB0', title: 'Onboarding intro centred; Grace flies into the first question, and says hello only once', date: '1 Dec' },
  { key: '01-12-OB0-cut', state: 'OB0', title: 'Onboarding intro cut down: Grace says hello, one line, Let\'s start', date: '1 Dec' },
  { key: '01-12-OB0-intro', state: 'OB0', title: 'Onboarding intro: Grace talks, one track instead of a wall of text', date: '1 Dec' },
  { key: '01-12-NR4-tour-voice', state: 'NR4', title: 'Grace talks on her tours: voice and moving mouth by default', date: '1 Dec' },
  { key: '01-12-TR1-cert-radar', state: 'TR1', title: 'Welcome, Certificate: radar climbs past 80%, then the real certificate and Shifts open', date: '1 Dec' },
  { key: '01-12-TR1-plain-lines', state: 'TR1', title: 'Welcome: Grace\u2019s lines in plain words; rotations are where you learn, shifts where you perform', date: '1 Dec' },
  { key: '01-12-TR1-rot-library', state: 'TR1', title: 'Welcome, Rotations: Professor observes, no face, the rotation\u2019s library strip', date: '1 Dec' },
  { key: '01-12-TR1-reorder', state: 'TR1', title: 'Welcome reordered: How it works first, then Patients, Debrief, Rotations, Certificate, Shifts', date: '1 Dec' },
  { key: '01-12-TR1-cert-help', state: 'TR1', title: 'Welcome, Certificate: professor help and tries (no Hints or Start over); phone rows', date: '1 Dec' },
  { key: '01-12-TR1-our-prof', state: 'TR1', title: 'Welcome, Debrief: "one of our professors"', date: '1 Dec' },
  { key: '01-12-TR1-phone-handoff', state: 'TR1', title: 'Phone: your initial top right; Grace glides from the welcome into the bottom bar', date: '1 Dec' },
  { key: '01-12-TR1-virtual-prof', state: 'TR1', title: 'Welcome, Debrief: "a virtual professor", six skills', date: '1 Dec' },
  { key: '01-12-TR1-map-stations', state: 'TR1', title: 'Welcome, Your rotation: patients in three phase stations on the line', date: '1 Dec' },
  { key: '01-12-TR1-rotation-line', state: 'TR1', title: 'Welcome: Grace says your rotation came from your sign-up answers, never its name', date: '1 Dec' },
  { key: '01-12-TR1-full-name', state: 'TR1', s: 'new-long', title: 'Welcome badge: the full name, first name large and surname under it', date: '1 Dec' },
  { key: '01-12-TR1-longer-name', state: 'TR1', s: 'new-longer', title: 'Welcome badge: a long surname wraps between words', date: '1 Dec' },
  { key: '01-12-TR1-ending', state: 'TR1', title: 'Welcome: no pause between stops, "your professor", ends on Show me where to start', date: '1 Dec' },
  { key: '01-12-TR1-soap', state: 'TR1', title: 'Welcome: the note is SOAP, with an assessment line', date: '1 Dec' },
  { key: '01-12-TR1-voice-cut', state: 'TR1', title: 'Welcome: Grace no longer stops mid-sentence', date: '1 Dec' },
  { key: '01-12-TR1-badge-head', state: 'TR1', title: 'Welcome badge: navy head with the OnCall logo, the stray line gone', date: '1 Dec' },
  { key: '01-12-TR1-voice-badge', state: 'TR1', title: 'Welcome: Grace talks in her own words, not the screen text; a vertical hospital ID', date: '1 Dec' },
  { key: '01-12-TR1-badge', state: 'TR1', title: 'Welcome: the hospital badge without a photo, the name set large', date: '1 Dec' },
  { key: '01-12-grace-photo', state: 'NR4', title: 'Grace is her photo everywhere; she talks in the tour card too', date: '1 Dec' },
  { key: '01-12-TR1-sprite', state: 'TR1', title: 'Welcome: Grace is her photo-real sprite, lips moving with her voice, blinking', date: '1 Dec' },
  { key: '01-12-TR1-hello', state: 'TR1', title: 'Welcome: Grace introduces herself first, with your hospital badge', date: '1 Dec' },
  { key: '01-12-TR1-flip', state: 'TR1', title: 'Welcome: Grace on the left, the scene on the right', date: '1 Dec' },
  { key: '01-12-TR1-path-bar', state: 'TR1', title: 'Welcome: the bottom cut to one row of six stops; pause and sound on Grace', date: '1 Dec' },
  { key: '01-12-TR1-briefing', state: 'TR1', title: 'Welcome: laid out like a briefing, Grace as a portrait, the path along the bottom', date: '1 Dec' },
  { key: '27-11-TR1-path', state: 'TR1', title: 'Welcome: the list is a path with room to breathe, the whole loop as the first scene', date: '27 Nov' },
  { key: '20-11-TR1-slower', state: 'TR1', title: 'Welcome: Real patients gives time to read', date: '20 Nov' },
  { key: '20-11-HM2-nochecklist', state: 'HM2', title: 'Home: Your first week checklist removed', date: '20 Nov' },
  { key: '20-11-TR1-swap', state: 'TR1', title: 'Welcome: Show me where to start on the right', date: '20 Nov' },
  { key: '20-11-TR1-tries', state: 'TR1', title: 'Welcome on phone: tries on one line', date: '20 Nov' },
  { key: '20-11-TR1-spacing', state: 'TR1', title: 'Welcome: Real patients steps fill the height', date: '20 Nov' },
  { key: '20-11-TR1-voicealign', state: 'TR1', title: 'Welcome: Listen to Grace aligned with the title', date: '20 Nov' },
  { key: '20-11-TR1-voicebtn', state: 'TR1', title: 'Welcome: Listen to Grace at the top right', date: '20 Nov' },
  { key: '20-11-TR1-voice', state: 'TR1', title: 'Welcome: the professor walks you through it, Listen to Grace', date: '20 Nov' },
  { key: '20-11-TR1-grace', state: 'TR1', title: 'Welcome: Grace shows how to open her', date: '20 Nov' },
  { key: '20-11-TR1-note', state: 'TR1', title: 'Welcome: a written note, the week on the right', date: '20 Nov' },
  { key: '20-11-TR1-previews3', state: 'TR1', title: 'Welcome previews: whole visit, rotation track, progress tiles', date: '20 Nov' },
  { key: '20-11-TR1-epa', state: 'TR1', title: 'Welcome: EPA radar, phases explained, wider overlay', date: '20 Nov' },
  { key: '20-11-HM2-mapline', state: 'HM2', title: 'Empty map: "Your scores appear here after you see…"', date: '20 Nov' },
  { key: '20-11-TR1-features', state: 'TR1', title: 'Welcome: the whole platform, six features with live previews', date: '20 Nov' },
  { key: '20-11-HM2-emptymap', state: 'HM2', title: 'Home: empty map at full size, one caption line', date: '20 Nov' },
  { key: '20-11-TR1-stage', state: 'TR1', title: 'Welcome: an animated visit instead of paragraphs', date: '20 Nov' },
  { key: '20-11-TR1-welcome', state: 'TR1', title: 'No trial: Grace welcomes new accounts and shows where to start', date: '20 Nov' },
  { key: '20-11-LB1-library', state: 'LB1', title: 'Library built from the library export: home, collections, article reader', date: '20 Nov' },
  { key: '20-11-NR2-guide', state: 'NR2', title: 'Grace’s panel: Show me around pinned at the top', date: '20 Nov' },
  { key: '20-11-HM5-outside', state: 'HM5', title: 'Grace’s panel closes when you click outside it', date: '20 Nov' },
  { key: '20-11-HM5-condense', state: 'HM5', title: 'Home top row condensed; map card trimmed', date: '20 Nov' },
  { key: '20-11-HM5-polish', state: 'HM5', title: 'Home: patient card polished; welcome line under the greeting', date: '20 Nov' },
  { key: '20-11-HM5-rotcard', state: 'HM5', title: 'Home rotation card fills its height: more air, taller patient', date: '20 Nov' },
  { key: '20-11-HM5-wardline', state: 'HM5', title: 'Home: ward line under the greeting; Grace’s panel header simplified', date: '20 Nov' },
  { key: '20-11-HM5-maggie', state: 'HM5', title: 'Charge nurse named Grace; phone: middle of the bottom bar', date: '20 Nov' },
  { key: '20-11-HM5-nurseportrait', state: 'HM5', title: 'Nurse: rounded-square portrait, comes-on-shift motion', date: '20 Nov' },
  { key: '20-11-HM5-nursesize', state: 'HM5', title: 'Nurse: one size, system radii, greeting bubble, click opens her panel', date: '20 Nov' },
  { key: '20-11-HM5-nurseheader', state: 'HM5', title: 'Nurse lives in the header’s right end, where the switch was', date: '20 Nov' },
  { key: '20-11-HM5-nurselock', state: 'HM5', title: 'Nurse locked; on phones she replaces the account initial', date: '20 Nov' },
  { key: '20-11-HM5-noswitch', state: 'HM5', title: 'Home: Rotations | Shifts switch removed; nurse holds the header', date: '20 Nov' },
  { key: '16-11-DB17-simple', state: 'DB17', title: 'Simpler debrief: evidence under each professor point', date: '16 Nov' },
  { key: '12-11-HM5-six', state: 'HM5', title: 'Six competencies: Documentation removed, hexagon radar', date: '12 Nov' },
  { key: '12-11-HM5-motion', state: 'HM5', title: 'Motion on every width; overlays glide in and out', date: '12 Nov' },
  { key: '12-11-HM4-square', state: 'HM4', title: 'Home card on phones: square patient photo', date: '12 Nov' },
  { key: '12-11-HM4-bigphoto', state: 'HM4', title: 'Home card on phones: bigger patient photo', date: '12 Nov' },
  { key: '12-11-H-patientfirst', state: 'HM5', title: 'Home card on phones: the patient leads', date: '12 Nov' },
  { key: '12-11-DB15-noscrollbar', state: 'DB15', title: 'Phones: no scrollbars anywhere', date: '12 Nov' },
  { key: '12-11-DB16-linked', state: 'DB16', title: 'History: conversation beside the professor’s feedback', date: '12 Nov' },
  { key: '12-11-DB16-nochecklist', state: 'DB16', title: 'History: checklist removed, conversation on its own', date: '12 Nov' },
  { key: '12-11-DB16-professor', state: 'DB16', title: 'History taking as the professor’s feedback', date: '12 Nov' },
  { key: '12-11-DB16-live', state: 'DB16', title: 'Breakdown like the live page; history checklist beside the conversation', date: '12 Nov' },
  { key: '12-11-DB15-open', state: 'DB15', title: 'What didn’t work and What to do better open', date: '12 Nov' },
  { key: '12-11-DB16-table', state: 'DB16', title: 'Breakdown table: clearer heads and plain status', date: '12 Nov' },
  { key: '12-11-DB15-noskills', state: 'DB15', title: 'Skill by skill removed from Feedback', date: '12 Nov' },
  { key: '12-11-DB16-railbar', state: 'DB16', title: 'Score bar in the Breakdown skill list', date: '12 Nov' },
  { key: '12-11-DB15-skills', state: 'DB15', title: 'Skill by skill condensed', date: '12 Nov' },
  { key: '12-11-DB16-history', state: 'DB16', title: 'Feedback and history checklist (Breakdown)', date: '12 Nov' },
  { key: '12-11-DB1-bar', state: 'DB1', title: 'Debrief sticky Up next bar on phones', date: '12 Nov' },
  { key: '12-11-HM4-card', state: 'HM4', title: 'Home rotation card on phones', date: '12 Nov', plan: 'premium' },
  {
    key: '12-11-HM16-fold', state: 'HM16', title: 'Charge nurse folds to her face on any outside tap', date: '12 Nov', s: 'new', plan: 'free',
    v: { obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for an exam', obTime: 1, obSource: 'LinkedIn', ypReady: true, trialOffered: true },
  },
  {
    key: '12-11-HM16-chat', state: 'HM16', title: 'Charge nurse chat full screen on phones (tap Ask)', date: '12 Nov', s: 'new', plan: 'free',
    v: { obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for an exam', obTime: 1, obSource: 'LinkedIn', ypReady: true, trialOffered: true },
  },
  {
    key: '12-11-HM16-nurse', state: 'HM16', title: 'Charge nurse ask bar on phones (tap her face)', date: '12 Nov', s: 'new', plan: 'free',
    v: { obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for an exam', obTime: 1, obSource: 'LinkedIn', ypReady: true, trialOffered: true },
  },
  {
    key: '12-11-HM16-switch', state: 'HM16', title: 'Rotations / Shifts switch on phones', date: '12 Nov', s: 'new', plan: 'free',
    v: { obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for an exam', obTime: 1, obSource: 'LinkedIn', ypReady: true, trialOffered: true },
  },
  {
    key: '12-11-HM16-materials', state: 'HM16', title: 'Home materials on phones', date: '12 Nov', s: 'new', plan: 'free',
    v: { obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for an exam', obTime: 1, obSource: 'LinkedIn', ypReady: true, trialOffered: true },
  },
  {
    key: '12-11-TR1-sheet', state: 'TR1', title: 'Trial offer as a sheet on phones', date: '12 Nov', s: 'new', plan: 'free',
    v: { modal: 'trial-offer', obStep: 4, obCareer: 'Practising clinician', obWhy: 'Continuing professional development', obTime: 1, obSource: 'ChatGPT or another AI assistant', ypReady: true },
  },
  {
    key: '12-11-YP1-rail', state: 'YP1', title: 'Your plan: path as a timeline on phones', date: '12 Nov', s: 'new', plan: 'free',
    v: { ypReady: true, obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for a career in medicine or health', obTime: 0, obSource: 'Google or another search engine' },
  },
  {
    key: '12-11-YP1-change', state: 'YP1', title: 'Your plan: Change rotation on one line', date: '12 Nov', s: 'new', plan: 'free',
    v: { ypReady: true, obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for a career in medicine or health', obTime: 0, obSource: 'Google or another search engine' },
  },
  {
    key: '12-11-YP1', state: 'YP1', title: 'Your plan on phones', date: '12 Nov', s: 'new', plan: 'free',
    v: { obStep: 4, obCareer: 'Medical student', obWhy: 'Preparing for a career in medicine or health', obTime: 0, obSource: 'Google or another search engine', ypReady: true },
  },
]

const ALL_PAGES = ['home', 'rotations', 'oncall', 'progress', 'portfolio', 'library', 'account', 'patient', 'debrief', 'plans']
export const tipsSeen = (on: boolean) => (on ? {} : Object.fromEntries(ALL_PAGES.map((p) => [p, true])))

/** The learner, page and view a jump state opens, without loading it. */
export function presetPlace(id: string, over?: { s?: string; plan?: PlanTier; v?: View }): FrameState | null {
  const p = ALL_PRESETS.find((x) => x.id === id)
  if (!p) return null
  const sc = SCENARIOS.find((s) => s.id === (over?.s ?? p.s)) ?? SCENARIOS.find((s) => s.id === 'paused')!
  let l: Learner = sc.build()
  const plan = over?.plan ?? p.plan
  if (plan) l = { ...l, plan, trialEnds: plan === 'trial' ? '15 Nov' : l.trialEnds }
  const v: Record<string, unknown> = { ...(p.v ?? {}), ...(over?.v ?? {}) }
  if (v._public) { l = { ...l, portfolioPublic: true }; delete v._public }
  if (v._quiet) { l = { ...l, tipsQuiet: true }; delete v._quiet }
  if (v._nurseVoice) { l = { ...l, nurseVoice: true }; delete v._nurseVoice }
  const showTips = !!v._tips
  delete v._tips
  if (p.id === 'SM9') l = { ...l, paused: l.paused ? { ...l.paused, closedTab: true } : null }
  if (p.id !== 'TR1') l = { ...l, firstVisit: false }
  return { learner: l, route: p.r, view: { tipsSeen: tipsSeen(showTips), ...v } }
}

export const fixPlace = (f: Fix) => presetPlace(f.state, f)

// Where you are, kept for this tab so a reload comes back to it.
const PLACE = 'oncall-demo-place'
const latest = FIXES[0]?.key ?? ''
export function savePlace(s: FrameState) {
  try { sessionStorage.setItem(PLACE, JSON.stringify({ fix: latest, ...s })) } catch { /* storage blocked */ }
}
/** Where a load starts: where you were in this tab, unless a newer fix has been published since; then the newest fix. */
export function startPlace(): FrameState | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PLACE) ?? 'null') as (FrameState & { fix: string }) | null
    if (saved && saved.fix === latest && saved.learner && saved.route) return saved
  } catch { /* storage blocked or old shape */ }
  return FIXES[0] ? fixPlace(FIXES[0]) : null
}
