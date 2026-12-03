// Score bands for the simulation (13 Nov, Samyak: "let me select the score inside the simulation tab and show me the
// appropriate feedback inside debrief based on what i showed you"). Prototype only: the real simulation records what
// the learner did, so production never picks a band.
//
// Each band is modelled on one of CyberPatient's real case feedback reports (exported 13 Nov 2026):
//   excellent · Steven Lampard (100)   everything right; a few questions that weren't needed, not penalised
//   strong    · Rebecca Ramirez (90)   right diagnosis and drug, but the day-1 dose carried into later days, day-2 orders
//                                      not updated, inputs half done, an extra PRN medicine
//   average   · Susan Harrison (76.4)  a fast visit (9:54); the assessment all right; then advice picked in bulk
//                                      (contradictory options) and follow-up at the wrong interval
//   weak      · Donna Williams (57.6)  the right tests, but no examination, the wrong working diagnosis, morphine
//                                      instead of an antibiotic every day, the wrong ward, ibuprofen to take home
//
// Donna Williams gets her own version of every band, built from her real answer key
// (Normal Simulation Patients/Donna Williams/Donna-Williams-65fc71ec2e4a66c49ee05180.json) and, for the weak band, the
// choices in her real report. Item names the case file stores only as ids (special exams, recommendations,
// consultations, the surgery plan) are inferred and marked below. Two key entries are left out as likely key errors:
// IV cefotaxime in the send-home medicines, and the day-2 exam that scores speculum/otoscope instead of the abdomen.
// Every other patient gets the band's scores and the report's pattern, written generically.
import type { PatientId, Scores } from '../types'
import { type BComp, type BItem, type CaseBreakdown } from './breakdowns'
import { builtSkill, type ProfSkill, type ProfVisit, type Professor, type SkillKey } from './professor'
import { historyReviewFor, scoreHistory, type Check, type HistoryReview, type KeyItem, type Turn, type TurnTag } from './historyReview'
import { overall } from './catalog'
import { scoreDocumentation } from './documentation'
import { donnaNote, donnaNoteProfessor } from './bandNotes'

export type Band = 'excellent' | 'strong' | 'average' | 'weak'
export const BAND_IDS: Band[] = ['excellent', 'strong', 'average', 'weak']

export interface BandInfo {
  id: Band
  label: string
  /** The real report it's modelled on, and its total. */
  like: string
  /** What happened, in one line, for the simulation's picker. */
  pattern: string
  /** The real report's total. */
  reportScore: string
  /** Time spent, shown on the debrief (the reports' own times for Susan and Donna). */
  time: string
}
export const BANDS: Record<Band, BandInfo> = {
  excellent: { id: 'excellent', reportScore: '100', label: 'Excellent', like: 'Steven Lampard', time: '00:34:12',
    pattern: 'Everything the answer key asked for. A few questions that weren’t needed.' },
  strong: { id: 'strong', reportScore: '90', label: 'Strong', like: 'Rebecca Ramirez', time: '00:41:27',
    pattern: 'Right diagnosis and drug, but the dose and orders weren’t updated on later days.' },
  average: { id: 'average', reportScore: '76.4', label: 'Average', like: 'Susan Harrison', time: '00:09:54',
    pattern: 'A fast visit. The assessment was right; the advice and follow-up at the end weren’t.' },
  weak: { id: 'weak', reportScore: '57.6', label: 'Weak', like: 'Donna Williams', time: '01:10:56',
    pattern: 'Right tests, but no examination, the wrong diagnosis and the wrong medicines.' },
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Scores                                                                                                             */

/** Each band's shape across the six skills, read from its report (history, physical exam, decisions, management,
 *  treatment, documentation). The reports' totals are weighted, so the overall here won't match them exactly.
 *  16 Nov: the sixth was Discharge and follow-up; it's Documentation now (the reports have no note, so it's made up). */
const STAND_IN_ALL = true
const PROFILE: Record<Band, number[]> = {
  excellent: [97, 100, 100, 98, 100, 100],
  strong: [98, 96, 88, 78, 74, 92],
  average: [93, 84, 90, 80, 86, 48],
  weak: [88, 15, 64, 60, 20, 55],
}

export function bandScores(id: PatientId, band: Band, attemptNo: number): Scores {
  // 13 Nov (Samyak): Donna's feedback stands in on every patient (data/standIn.ts), so every patient gets her scores,
  // which match the feedback shown. The jittered PROFILE below is kept for when patients get their own.
  if (id === DONNA || STAND_IN_ALL) {
    const bd = donnaBreakdown(band)
    // 16 Nov: Documentation is the sixth skill, scored from the band's note (data/bandNotes.ts).
    return [scoreHistory(donnaHistory(band)).total, ...bd.comps.slice(1, 5).map(scoreComp), scoreDocumentation(donnaNote(band)).total]
  }
  // A little variation per patient and per visit, so two patients in the same band don't look identical.
  return PROFILE[band].map((v, ci) => Math.max(0, Math.min(100, v + (((id.length + ci * 3 + attemptNo) % 5) - 2) * (v >= 97 ? 0 : 1))))
}

/** A skill's score from its breakdown, the way the reports score: each step (group) on its own, as the share of its
 *  items you got right against those you missed or picked wrongly; then the average of the steps. So one wrong
 *  working diagnosis costs a whole step, not 1 item in 20. */
export function scoreComp(c: BComp): number {
  const steps = c.groups.map((g) => {
    const ok = g.items.filter((x) => x.mark === 'done' || x.mark === 'alt').length
    // 16 Nov: an `unscored` item (one the answer key doesn't mark down) costs nothing.
    const bad = g.items.filter((x) => x.mark !== 'done' && x.mark !== 'alt' && x.mark !== 'right' && !x.unscored).length
    return ok + bad ? ok / (ok + bad) : 1
  })
  return steps.length ? Math.round((100 * steps.reduce((a, b) => a + b, 0)) / steps.length) : 100
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Every other patient: the band's pattern, written generically                                                       */

const C = { hx: 0, ex: 1, dm: 2, mg: 3, tx: 4, doc: 5 }
const wrong = (text: string, should: string, note: string): BItem => ({ text, mark: 'wrong', should, note })
const missed = (text: string, note?: string): BItem => ({ text, mark: 'missed', note })
const extra = (text: string, note?: string): BItem => ({ text, mark: 'extra', tag: 'Not needed', note })
/** A choice (or a miss) that could harm the patient (16 Nov). */
const unsafe = (i: BItem): BItem => ({ ...i, unsafe: true })

const PATTERN: Record<Band, Partial<Record<number, BItem[]>>> = {
  excellent: {},
  strong: {
    [C.tx]: [unsafe(wrong('The day-1 dose, repeated on later days', 'The maintenance dose from day 2', 'A loading dose is for the first day. If it is repeated, it’s an overdose, so the report marks it right on day 1 and wrong after.'))],
    [C.mg]: [missed('Day-2 orders updated', 'Diet, activity and monitoring change as the patient improves. Yesterday’s orders don’t fit today.'), missed('Inputs (fluids) for every day')],
    [C.dm]: [extra('A test that didn’t change the plan')],
  },
  average: {
    [C.mg]: [wrong('Advice options picked in bulk, two contradicting each other', 'Two or three pieces of advice for this patient', 'Picking every option scores nothing: the report marks the whole set wrong when it contradicts itself.'),
      wrong('Follow-up in 1 month', 'Follow-up at the interval the condition needs', 'Too long a gap misses the window when things go wrong.')],
    [C.ex]: [missed('One of the special exams for this complaint')],
  },
  weak: {
    [C.dm]: [wrong('A working diagnosis the findings don’t support', 'The diagnosis the findings point to', 'Everything after the working diagnosis follows from it.')],
    [C.tx]: [wrong('Pain relief only', 'Treatment for the cause, from day 1', 'Pain relief eases the symptom and can hide how sick the patient is. The cause needs its own treatment.'),
      wrong('A take-home medicine that isn’t safe for this patient', 'A take-home medicine that suits their other conditions', 'Check every take-home medicine against the patient’s conditions.')],
    [C.mg]: [missed('The right ward on every day'), missed('Inputs (fluids)')],
  },
}

/** Steps the band skipped outright (Donna's report: no examination; morphine instead of any treatment): what
 *  would have been done shows as missed. */
const SKIPPED: Partial<Record<Band, number[]>> = { weak: [C.ex, C.tx] }
const SKIP_NOTE: Record<number, string> = {
  [C.ex]: 'No examination was done, and the likely diagnoses can only be told apart by examining.',
  [C.tx]: 'Only pain relief was given, so the cause went untreated.',
}

/** A built (illustrative) breakdown, reshaped to the band: skills at target lose their fixes, skills under it gain the
 *  band's pattern. Case breakdowns (a real answer key) are left as they are. */
export function withBand(bd: CaseBreakdown, band: Band, scores: Scores, target: number): CaseBreakdown {
  if (bd.source !== 'illustrative') return bd
  return { ...bd, comps: bd.comps.map((c, ci) => {
    const s = scores[ci]
    if (s == null) return c
    const ok = (x: BItem) => x.mark === 'done' || x.mark === 'alt'
    const skip = SKIPPED[band]?.includes(ci)
    if (skip && s < target) c = { ...c, groups: c.groups.map((g) => ({ ...g, items: g.items.map((x, i) => (ok(x) ? { ...x, mark: 'missed' as const, note: i === 0 ? SKIP_NOTE[ci] : x.note } : x)) })) }
    const items = c.groups.flatMap((g) => g.items)
    if (s >= target) {
      return { takeaway: `${s}%: at target. Nothing to fix here.`, groups: c.groups.map((g) => ({ ...g, items: g.items.filter(ok) })) }
    }
    const add = (PATTERN[band][ci] ?? []).filter((p) => !items.some((x) => x.text === p.text))
    const fixes = [...add, ...items.filter((x) => !ok(x))]
    const lead = fixes[0]
    const takeaway = skip && ci === C.ex ? `${s}%: no examination was done, so every item is missed.` : !lead ? c.takeaway : `${s}%: ${fixes.length === 1 ? 'one thing' : fixes.length + ' things'} to fix. ${lead.mark === 'wrong' ? 'Start with: ' + lead.text.toLowerCase() + '.' : 'Missed: ' + lead.text.toLowerCase() + '.'}`
    return { takeaway, groups: c.groups.map((g, gi) => ({ ...g, items: gi === 0 ? [...add, ...g.items] : g.items })) }
  }) }
}

/** The whole-visit read for a built professor, in the band's words. */
const READ: Record<Band, string> = {
  excellent: 'Everything the answer key asked for, in a sensible order. What’s left is speed and polish.',
  strong: 'A safe, well-reasoned visit. You lost points on the later days, in the doses and orders.',
  average: 'Your assessment was right, and quick. You lost points at the end, on the advice you gave and when you asked the patient back.',
  weak: 'The tests were right, but you didn’t examine, and the diagnosis you settled on wasn’t the right one. The treatment followed it.',
}
export function withBandRead(p: Professor, band: Band): Professor {
  return { ...p, visit: { ...p.visit, opening: READ[band] } }
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* Donna Williams: her real answer key, four ways                                                                     */

const DONNA = 'donna-williams'
export const hasBandCase = (id: string) => id === DONNA

/** The band whose Donna score is nearest a visit's overall: for visits finished without a band picked. */
export function nearestBand(score: number): Band {
  const of = (b: Band) => overall(bandScores(DONNA, b, 0))
  return BAND_IDS.reduce((best, b) => (Math.abs(of(b) - score) < Math.abs(of(best) - score) ? b : best), BAND_IDS[0])
}

// Item texts, shared by the breakdown and the professor's refs.
const T = {
  // Examination (answer key: vital signs, the four abdominal base exams, 9 special exams on arrival and 2 on day 2).
  temp: 'Temperature: 39.5 °C', pulse: 'Pulse: 92 /min', bp: 'Blood pressure: 102/76 mmHg', rr: 'Respiratory rate: 16 /min', sat: 'Oxygen saturation: 100%', wt: 'Weight: 54 kg',
  sup: 'Superficial palpation', deep: 'Deep palpation', perc: 'Percussion', ausc: 'Auscultation',
  // Special exams: the case stores 9 by id. Names inferred from the case (ascites, peritonitis, liver disease).
  shift: 'Shifting dullness', rebound: 'Rebound tenderness', guard: 'Guarding', icterus: 'Yellow eyes (scleral icterus)', flap: 'Flapping tremor (asterixis)', cld: 'Signs of chronic liver disease',
  temp2: 'Temperature, day 2: 37.3 °C', pulse2: 'Pulse and blood pressure, day 2', belly2: 'Abdomen re-examined, day 2', shift2: 'Shifting dullness, day 2',
  // Decisions
  sbp: 'Spontaneous bacterial peritonitis (SBP)', perf: 'Secondary bacterial peritonitis / bowel perforation', obst: 'Bowel obstruction', uti: 'UTI',
  labs: ['CBC and differential', 'Electrolyte panel', 'Kidney function tests', 'Liver function tests', 'Coagulation tests', 'ABG', 'Glucose panel', 'Urine analysis', 'Chest X-ray', 'Ultrasound, whole abdomen', 'Peritoneal fluid smear', 'Peritoneal fluid analysis', 'Urine biochemistry'],
  labs2: ['CBC and differential, day 2', 'Electrolyte panel, day 2', 'Kidney function tests, day 2', 'Coagulation tests, day 2', 'Acute phase reactant (CRP), day 2'],
  ct: 'CT of the abdomen',
  // Management
  emergent: 'Emergent care: yes', bed: 'Bed rest, head of the bed raised', npo: 'Diet: nothing by mouth', cont: 'Continuous monitoring', o2: 'Oxygen by nasal prongs', out: 'Output documented',
  inputs: 'Inputs: IV fluids', nonInv: 'Management plan: non-invasive', admit: 'Admit to hospital',
  ward1: 'Hospital setting, day 1: ward room', act1: 'Day 1: activity as tolerated', diet1: 'Day 1: low-salt, low-protein diet', mon1: 'Day 1: manual monitoring', air1: 'Day 1: room air', out1: 'Day 1: output documented',
  consult1: 'Ask gastroenterology to see her', // the case stores 1 consultation by id: inferred
  ward2: 'Hospital setting, day 2: ward room', diet2: 'Day 2: low-salt, low-protein diet', act2: 'Day 2: activity as tolerated', inputs2: 'Inputs, day 2: IV fluids',
  home3: 'Day 3: discharge',
  // Treatment
  cefo: 'Cefotaxime 2 g IV every 8 hours', cefoDaily: 'Cefotaxime 2 g IV once a day', ceftri: 'Ceftriaxone 2 g IV once a day', norflox: 'Norfloxacin 400 mg twice a day',
  cefo1: 'Cefotaxime 2 g IV every 8 hours, day 1', norflox1: 'Norfloxacin 400 mg twice a day, day 1', cefo2: 'Cefotaxime 2 g IV every 8 hours, day 2', cefoDaily2: 'Cefotaxime 2 g IV once a day, day 2', norflox2: 'Norfloxacin 400 mg twice a day, day 2',
  morphine: 'Morphine 2 mg IV, as needed',
  tap: 'Procedure: diagnostic paracentesis', // the surgery plan is stored by id: inferred
  // Going home
  hAct: 'Activity as tolerated', hDiet: 'Low-salt diet',
  noAlcohol: 'Avoid alcohol', noNsaid: 'Avoid ibuprofen and other NSAIDs', // the case expects 2 recommendations, stored by id: inferred
  hConsult: 'Liver clinic (gastroenterology) referral', // inferred, as above
  hNorflox: 'Norfloxacin 400 mg, to prevent another infection',
  ibuprofen: 'Ibuprofen 400 mg twice a day',
  fu: 'Primary care provider in 1 week', fuMonth: 'Primary care provider in 1 month', fuPhone: 'Phone call in 1 week',
  recs: ['Avoid heavy lifting', 'Stop lifting heavy objects', 'Stop smoking marijuana', 'Dietary modification', 'Increase physical activity'],
  moderate: 'Drink alcohol only in moderation',
}
const done = (text: string): BItem => ({ text, mark: 'done' })
const alt = (text: string, note?: string): BItem => ({ text, mark: 'alt', note })
const bad = (text: string, note?: string, should?: string): BItem => ({ text, mark: 'wrong', note, should })
const g = (title: string, items: BItem[]) => ({ title, items })
/** 19 Nov (Samyak: "the headings for things inside the debrief… need to be consistent throughout every single case"):
 *  every group is one of the case's fixed parts, in a fixed order (Base exams, Special exams; Emergent care,
 *  Differential diagnosis, Lab tests, Working diagnosis, Consultations; …). Donna's case runs over several days, so her
 *  rows are sorted into those parts by their text; a day stays in the row's own words ("Temperature, day 2"). Parts with
 *  no rows are left out. Throws if a row fits no part, so none is ever dropped. */
function parts(cats: [string, string[]][], items: BItem[]) {
  const lost = items.filter((i) => !cats.some(([, t]) => t.includes(i.text)))
  if (lost.length) throw new Error('No part for: ' + lost.map((i) => i.text).join(', '))
  return cats.map(([title, t]) => g(title, items.filter((i) => t.includes(i.text)))).filter((x) => x.items.length)
}

const NPO2 = 'Day 2: nothing by mouth (carried from arrival)'
function donnaBreakdownRaw(b: Band): CaseBreakdown {
  const W = b === 'weak', A = b === 'average', S = b === 'strong'
  const exNote = 'With fever, abdominal pain and cirrhosis, the exam tells SBP (a soft, tender abdomen with fluid) from a perforation (a rigid abdomen).'
  const vit = [T.temp, T.pulse, T.bp, T.rr, T.sat, T.wt]
  const base = [T.sup, T.deep, T.perc, T.ausc]
  const special = [T.shift, T.rebound, T.guard, T.icterus, T.flap, T.cld]
  const ex: BComp = {
    takeaway: W ? 'No examination on arrival or on day 2. Every exam item in the key was missed.'
      : A ? 'Vital signs and the abdomen on arrival. Two liver-disease signs weren’t looked for, and her abdomen wasn’t re-examined on day 2.'
      : 'Complete: vital signs, the abdomen, the signs of liver disease, and a re-examination on day 2.',
    groups: [
      ...parts([['Base exams', [...vit, ...base, T.temp2, T.pulse2, T.belly2]], ['Special exams', [...special, T.shift2]]], [
      ...(W ? [...vit, ...base, ...special].map((t) => missed(t, t === T.shift || t === T.deep ? exNote : undefined))
        : [...vit, ...base, ...special].map((t) => (A && (t === T.flap || t === T.cld) ? missed(t, t === T.flap ? 'Infection is the commonest trigger of confusion in cirrhosis, and the flap often shows first.' : undefined) : done(t)))),
      ...[T.temp2, T.pulse2, T.belly2, T.shift2].map((t) => (W || (A && t === T.belly2) ? missed(t, t === T.belly2 ? 'You only know the treatment is working if you re-examine her.' : undefined) : done(t)))]),
    ],
  }
  const labNote = (t: string) => (t === T.labs[10] || t === T.labs[11] ? 'The fluid is what answers the question in SBP.' : undefined)
  const dm: BComp = {
    takeaway: W ? 'All 13 tests were right, including the tap. The working diagnosis wasn’t, because you chose a perforation over SBP.'
      : S ? 'The right diagnosis. Two tests were missed and one wasn’t needed.'
      : A ? 'The right differential and diagnosis. Three tests were left out, and no liver-clinic referral when she went home.'
      : 'The right differential, the right tests and the right diagnosis.',
    groups: [
      g('Differential diagnosis', [done(T.sbp), done(T.perf), done(T.obst), ...(W ? [{ text: T.uti, mark: 'extra' as const, note: 'Nothing in her story pointed to the urine.' }] : [])]),
      g('Lab tests', [...T.labs.map((t) => ((S && (t === T.labs[6] || t === T.labs[12])) || (A && (t === T.labs[5] || t === T.labs[6] || t === T.labs[12])) ? missed(t, A && t === T.labs[5] ? 'A blood gas shows how sick she is: acid build-up comes before the blood pressure falls.' : undefined) : { ...done(t), note: labNote(t) })),
        ...(S ? [extra(T.ct, 'The fluid had already answered the question. A CT changes nothing and delays treatment.')] : []), ...T.labs2.map(done)]),
      g('Working diagnosis', W ? [bad(T.perf, 'Her fluid and her history point to SBP. A perforation needs a rigid abdomen and free air, and you hadn’t examined her.', T.sbp)] : [done(T.sbp)]),
      // 16 Nov: from the old Discharge and follow-up (the agreed map: send-home consultations are Decision making).
      g('Consultations', [A ? missed(T.hConsult, 'After SBP she needs a liver specialist, because she may be due for a transplant assessment.') : done(T.hConsult)]),
    ],
  }
  const mg: BComp = {
    takeaway: W ? 'Admitted, with the right team. The ward and orders weren’t set on day 1 or day 2, no fluids were documented, and none of the 5 pieces of advice fit her.'
      : S ? 'Right ward every day. Day-2 orders weren’t updated from day 1, and day-2 fluids weren’t documented.'
      : A ? 'Right ward every day. Day-1 monitoring wasn’t ordered, the going-home advice was picked in bulk, and follow-up was a month away instead of a week.'
      : 'The right ward, orders and fluids every day, and the right advice and follow-up to go home.',
    groups: [
      ...parts([['Emergent care', [T.emergent]], ['Management plan', [T.nonInv]], ['Hospital or office management', [T.admit, T.home3]],
        ['Hospital setting', [T.ward1, T.ward2]], ['Consultations', [T.consult1]],
        ['General orders', [T.bed, T.npo, T.cont, T.o2, T.out, T.act1, T.diet1, T.mon1, T.air1, T.out1, T.diet2, T.act2, NPO2]], ['Inputs', [T.inputs, T.inputs2]]], [
      done(T.emergent), done(T.bed), done(T.npo), done(T.cont), done(T.o2), done(T.out), W ? missed(T.inputs, 'An infected patient with cirrhosis can drop her blood pressure fast. Fluids are part of the treatment.') : done(T.inputs), done(T.nonInv), done(T.admit),
      W ? missed(T.ward1) : done(T.ward1), ...[T.act1, T.diet1, T.mon1, T.air1, T.out1].map((t) => (W || (A && (t === T.mon1 || t === T.out1)) ? missed(t, A && t === T.mon1 ? 'An infected patient with cirrhosis needs her vital signs checked through the day; she can deteriorate fast.' : undefined) : done(t))), done(T.consult1),
      W ? missed(T.ward2) : done(T.ward2),
        ...(S ? [bad(NPO2, 'She’s eating again by day 2. Yesterday’s orders don’t fit today.', T.diet2), missed(T.act2)] : [done(T.diet2), done(T.act2)]),
        W || S || A ? missed(T.inputs2) : done(T.inputs2),
      done(T.home3)]),
      // 16 Nov: from the old Discharge and follow-up (the agreed map: send-home advice and follow-up are Management).
      g('Recommendations', W ? [...T.recs.map((t) => bad(t, t === T.recs[0] ? 'None of these is about her liver. Advice should come from her diagnosis.' : undefined)), missed(T.noAlcohol, 'With cirrhosis, stopping alcohol is the biggest thing she can do.'), missed(T.noNsaid)]
        : A ? [bad(T.moderate, 'With cirrhosis there’s no safe amount of alcohol. The advice is to stop completely.', T.noAlcohol), bad(T.recs[4]), bad(T.recs[3]), bad(T.recs[0]), missed(T.noNsaid, 'NSAIDs cause kidney failure and bleeding in cirrhosis. Tell her before she buys them.')]
        : [done(T.noAlcohol), done(T.noNsaid)]),
      g('Follow-up', A ? [bad(T.fuMonth, 'After SBP, she needs to be seen within a week, because the infection comes back in up to 7 of 10 patients within a year.', T.fu)]
        : S ? [done(T.fu), { text: T.fuPhone, mark: 'extra' }] : [done(T.fu)]),
    ],
  }
  const tx: BComp = {
    takeaway: W ? 'Morphine, and no antibiotic, on every day. The tap wasn’t planned, and she went home on ibuprofen.'
      : S ? 'The right antibiotic, but once a day on day 2 instead of every 8 hours, and morphine she didn’t need.'
      : A ? 'The right antibiotics every day (ceftriaxone is the accepted alternative), and the tap.'
      : 'The right antibiotics, at the right dose, every day, the tap, and norfloxacin to take home.',
    groups: [
      g('Medications, on arrival', W ? [unsafe(bad(T.morphine, 'Morphine eases her pain and hides how sick she is; in liver failure it can bring on confusion.')), unsafe(missed(T.cefo, 'Mortality in SBP rises with each hour the antibiotic is delayed. It starts in the first hour.')), missed(T.norflox)] : [done(T.cefo), done(T.norflox)]),
      g('Medications, day 1', W ? [unsafe(bad(T.morphine)), unsafe(missed(T.cefo1)), missed(T.norflox1)]
        : S ? [done(T.cefo1), done(T.norflox1), { text: T.morphine, mark: 'extra', unscored: true, note: 'Opioids can bring on confusion in liver disease, and they hide how her abdominal pain is changing.' }]
        : A ? [alt(T.ceftri, 'Accepted in the key in place of cefotaxime.'), done(T.norflox1)] : [done(T.cefo1), done(T.norflox1)]),
      g('Medications, day 2', W ? [unsafe(bad(T.morphine)), unsafe(missed(T.cefo2)), missed(T.norflox2)]
        : S ? [unsafe(bad(T.cefoDaily2, 'Cefotaxime lasts about 8 hours. Once a day leaves her untreated most of the day; ceftriaxone is the once-a-day option.', T.cefo2)), done(T.norflox2)]
        : [done(T.cefo2), done(T.norflox2)]),
      // 16 Nov: from the old Discharge and follow-up (the agreed map: send-home medicines and home orders are Treatment).
      g('Medications, going home', W ? [unsafe(bad(T.ibuprofen, 'NSAIDs in cirrhosis cause kidney failure and stomach bleeding.', T.hNorflox))] : [done(T.hNorflox)]),
      g('Surgery plan', [W ? missed(T.tap, 'The tap confirms SBP and drains the fluid that’s infected.') : done(T.tap)]),
      g('Home orders', [done(T.hAct), done(T.hDiet)]),
    ],
  }
  const hx: BComp = { takeaway: 'From the recorded conversation.', groups: [{ title: 'This visit', items: [] }] }
  return { source: 'case', comps: [hx, ex, dm, mg, tx] }
}
const cache: Partial<Record<Band, CaseBreakdown>> = {}
export const donnaBreakdown = (b: Band) => (cache[b] ??= donnaBreakdownRaw(b))

/* History: the recorded conversation, per band. Weak is Donna's real conversation (data/historyReview.ts); the others
   are samples written to show what a stronger history sounds like. */
interface Row { k: string; q: string; a: string; tags: TurnTag[] }
function donnaHistoryRaw(b: Exclude<Band, 'weak'>): HistoryReview {
  const rows: Row[] = []
  const add = (k: string, q: string, a: string, ...tags: TurnTag[]) => rows.push({ k, q, a, tags })
  const avg = b === 'average'
  add('intro', 'Hi, I’m Sam, one of the doctors. Is it okay if I ask you some questions about what’s going on today?', 'Yes, that’s okay.', 'good')
  add('name', 'Can you confirm your name and age for me?', 'My name is Donna Williams, and I am 41 years old.', 'relevant')
  add('open', 'What brings you in today?', 'I have belly pain, a high fever with chills, and I’m feeling bloated.', 'required')
  add('when', 'When did the pain start?', 'Three days ago.', 'required')
  add('how', 'Did it come on suddenly or gradually?', 'It came on gradually.', 'required')
  add('where', 'Where is the pain?', 'All over my belly. It hasn’t moved.', 'required')
  add('feel', 'Can you describe what the pain feels like?', 'It feels like a gnawing pain.', 'required')
  add('bad', 'On a scale of 1 to 10, how bad is it right now?', 'It’s about a 5.', 'required')
  if (avg) add('fever', 'Have you had a fever, chills or shaking?', 'Yes, a fever for three days, and chills.', 'required', 'several')
  else {
    add('fever', 'When did the fever start?', 'Around the same time as the pain, three days ago.', 'required')
    add('chills', 'Have you had chills or shaking?', 'Yes, chills.', 'required')
  }
  add('swell', 'Have you noticed your belly getting bigger or more swollen?', 'Yes, it’s got worse over the past three days.', 'required')
  add('nausea', 'Have you had any nausea or vomiting?', 'Yes, I’ve been feeling nauseous.', 'relevant')
  add('empathy', 'That sounds really uncomfortable. I’m sorry you’re dealing with this.', 'Thank you. I appreciate that.', 'good')
  if (!avg) add('ice', 'What do you think might be going on? Is anything worrying you?', 'I’m scared it’s my liver again.', 'good')
  if (b === 'excellent') add('signpost', 'Thank you. I’d like to ask now about your health in general, and the medicines you take.', 'Okay.', 'good')
  add('pmh', 'Have you been diagnosed with any medical conditions before?', 'Yes, I have liver cirrhosis caused by hepatitis C.', 'required')
  add('tap', 'Have you ever had fluid drained from your belly, or an infection in it?', 'They drained fluid once, last year. No infection that I know of.', 'required')
  add('meds', 'What medicines are you taking at the moment, including any you buy yourself?', 'Spironolactone, a water pill, and propranolol.', 'required')
  add('allergy', 'Are you allergic to any medicines?', 'No.', 'relevant')
  add('alcohol', 'How much alcohol do you drink in a usual week?', 'None now. I stopped when they found the cirrhosis.', 'required')
  add('bleed', 'Have you vomited any blood, or had black, sticky stools?', 'No, nothing like that.', 'required')
  add('confused', 'Have you been confused, or more sleepy than usual?', 'No.', 'required')
  add('yellow', 'Have your skin or eyes turned yellow?', 'Yes, my eyes look yellowish.', 'required')
  add('yellow2', 'Since when, and is it getting worse?', 'About a week, and a bit worse.', 'relevant', 'good')
  if (b !== 'excellent') {
    add('dentist', 'Have you been to the dentist recently?', 'I can’t remember the last time I went.', 'notNeeded')
    add('pets', 'Do you have any pets at home?', 'No.', 'notNeeded')
  }
  add('summary', 'So to sum up: belly pain, fever and swelling for three days, on top of your cirrhosis. Is that right?', 'Yes, that’s right.', 'good')
  if (avg) add('close', 'Is there anything you’re worried about that we haven’t covered?', 'I’m scared it’s my liver again.', 'good')
  else add('close', 'Is there anything else you’d like to tell me before we go on?', 'No, I think we’ve covered everything.', 'good')

  const turns: Turn[] = rows.map((r, i) => ({ n: i + 1, q: r.q, a: r.a, tags: r.tags }))
  const n = (...ks: string[]) => ks.map((k) => rows.findIndex((r) => r.k === k) + 1).filter((x) => x > 0)
  const key: KeyItem[] = [
    { area: 'Presenting complaint', text: 'Why she’s come in', got: 'got', turns: n('open'), note: 'Pain, fever with chills, bloating.' },
    { area: 'The current illness', text: 'When the pain started', got: 'got', turns: n('when'), note: 'Three days ago.' },
    { area: 'The current illness', text: 'How it started', got: 'got', turns: n('how'), note: 'Gradually.' },
    { area: 'The current illness', text: 'Where the pain is', got: 'got', turns: n('where'), note: 'The whole abdomen: generalised pain points to the peritoneum.' },
    { area: 'The current illness', text: 'What the pain feels like', got: 'got', turns: n('feel'), note: 'Gnawing.' },
    { area: 'The current illness', text: 'How bad it is', got: 'got', turns: n('bad'), note: '5 out of 10.' },
    { area: 'The current illness', text: 'Fever and chills', got: 'got', turns: n('fever', 'chills'), note: 'Three days, with chills: infection until proven otherwise.' },
    { area: 'The current illness', text: 'Whether her abdomen is distending', got: 'got', turns: n('swell'), note: 'Worse over three days: ascites, the fluid that can become infected.' },
    { area: 'Past history', text: 'Known liver disease', got: 'got', turns: n('pmh'), note: 'Cirrhosis from hepatitis C.' },
    { area: 'Past history', text: 'Fluid drained before, or a past abdominal infection', got: 'got', turns: n('tap'), note: 'Drained once; no known infection.' },
    { area: 'Medicines', text: 'Her current medicines', got: 'got', turns: n('meds'), note: 'A diuretic and a beta-blocker: both may need holding while she’s infected.' },
    { area: 'Social history', text: 'How much alcohol she drinks', got: 'got', turns: n('alcohol'), note: 'None now.' },
    { area: 'Warning signs', text: 'Vomiting blood or black stools', got: 'got', turns: n('bleed'), note: 'No bleeding.' },
    { area: 'Warning signs', text: 'Confusion or drowsiness', got: 'got', turns: n('confused'), note: 'No confusion, asked on its own.' },
    { area: 'Warning signs', text: 'Yellow skin or eyes', got: 'got', turns: n('yellow', 'yellow2'), note: 'Yes, for a week and worsening: followed up.' },
  ]
  const checks: Check[] = [
    { id: 'introduce', met: true, turns: n('intro'), note: '“Hi, I’m Sam, one of the doctors.”' },
    { id: 'consent', met: true, turns: n('intro'), note: 'You asked if it was okay to start.' },
    { id: 'open', met: true, turns: n('open'), note: '“What brings you in today?” let her tell it.' },
    { id: 'cone', met: true, turns: n('open', 'when'), note: 'Open first, then the details.' },
    { id: 'one', met: !avg, turns: n('fever'), note: avg ? 'Fever, chills and shaking in one question. She answered two of the three.' : 'One question at a time throughout.' },
    { id: 'plain', met: true, turns: n('bleed'), note: '“Vomited any blood, or had black, sticky stools?”: plain words.' },
    { id: 'neutral', met: true, turns: n('alcohol'), note: '“How much alcohol do you drink in a usual week?” doesn’t suggest an answer.' },
    { id: 'followup', met: true, turns: n('yellow2'), note: 'You followed up the yellow eyes: since when, and getting worse.' },
    { id: 'ice', met: !avg, turns: n(avg ? 'close' : 'ice'), note: avg ? 'Her worry came out only in the last question. Ask earlier, so it can shape the rest.' : 'You asked what she thought was going on, early.' },
    { id: 'summary', met: true, turns: n('summary'), note: 'You checked her story back with her.' },
    // 16 Nov (21 §5): `order` is now "keeps related questions together" (repeats count in Staying focused only).
    { id: 'order', met: true, turns: n('pmh', 'tap', 'meds', 'allergy'), note: 'Her symptoms, then her past and her medicines, then the warning signs: each topic kept together.' },
    { id: 'signpost', met: b === 'excellent', turns: n(b === 'excellent' ? 'signpost' : 'pmh'), note: b === 'excellent' ? 'You told her when you moved from her symptoms to her general health.' : 'You moved from her symptoms to her past history without saying so.' },
    { id: 'redflag', met: true, turns: n('bleed', 'confused'), note: 'You asked about bleeding and confusion, the complications that can’t wait.' },
    { id: 'empathy', met: true, turns: n('empathy'), note: '“That sounds really uncomfortable.”' },
    { id: 'closing', met: true, turns: n('close'), note: 'You checked for anything else before finishing.' },
  ]
  const coach: HistoryReview['coach'] = b === 'excellent'
    ? { read: 'A model history. You got every required item, in plain words, and followed up what mattered.',
        well: [{ text: 'You asked about her medicines, alcohol and bleeding, the three things that change the plan in cirrhosis.', at: n('meds', 'alcohol', 'bleed') }, { text: 'You asked what she was worried about early, and summed up before moving on.', at: n('ice', 'summary') }],
        change: [],
        next: 'Keep it this tight with a sicker patient: the presenting complaint, red flags and medicines first, then the rest.' }
    : { read: avg ? 'You got everything the case needed. A few questions were bundled, and her worries came out only at the end.' : 'A thorough history: every required item, in plain words. Two questions weren’t needed.',
        well: [{ text: 'You asked about her medicines, alcohol and bleeding, in plain words, the three things that change the plan in cirrhosis.', at: n('meds', 'alcohol', 'bleed') }, { text: 'You followed up the yellow eyes: since when, and whether it’s getting worse.', at: n('yellow2') }],
        change: [
          ...(avg ? [{ text: 'You asked about fever, chills and shaking in one question, and she answered only two.', at: n('fever'), why: 'A patient often answers only part of a bundled question, and the rest goes unasked.', do: 'Ask “When did the fever start?”, then “Any chills or shaking?”' },
            { text: 'Her worries came out only in your last question.', at: n('close'), why: 'Asked early, they shape the rest of the conversation.', do: 'Ask “What do you think might be going on?” near the start.' }] : []),
          { text: 'Two questions didn’t help her: the dentist and pets.', at: n('dentist', 'pets'), why: 'With a sick patient, every question costs time.', do: 'Before you ask, think: will the answer change what I do next?' },
        ],
        next: avg ? 'One question at a time, and the patient’s ideas and worries early.' : 'Before each question, ask yourself whether the answer changes what you do next.' }
  const hr: HistoryReview = { patient: DONNA as PatientId, transcript: 'sample', takeaway: coach.read, turns, key, checks, coach }
  return hr
}
const hxCache: Partial<Record<Band, HistoryReview>> = {}
export const donnaHistory = (b: Band): HistoryReview => (hxCache[b] ??= b === 'weak' ? historyReviewFor(DONNA as PatientId)! : donnaHistoryRaw(b))

/* The professor, per band. The weak band is written in full from her real report; the others build each skill from
   the breakdown's notes and only the whole-visit read is written. Same four parts as every skill (data/professor.ts). */
const WEAK_SKILLS: Partial<Record<SkillKey, ProfSkill>> = {
  ex: { read: 'Her abdomen was not examined on arrival or on day 2. The examination is what distinguishes SBP from a perforation.', well: [],
    change: [
      // Needs correction (16 Nov): 21 §4 lists a wrong dose, a missed need for emergent care, documentation what wasn't done
      // and disrespect; an acute abdomen never examined is treated the same here (flagged for Samyak in 06).
      { add: true, text: 'You went from her history straight to tests.', at: [T.shift, T.deep, T.rebound, T.guard], activity: 'Examining the patient', level: 'correction',
        why: 'A soft, tender abdomen with shifting dullness says SBP; a rigid abdomen with guarding says perforation. Only the exam tells them apart.',
        do: 'Vital signs, then look, feel, tap and listen, then shifting dullness and the signs of liver disease.' },
      { add: true, text: 'On day 2 you didn’t examine her either.', at: [T.belly2, T.shift2, T.pulse2], activity: 'Examining the patient',
        why: 'You only know the treatment is working, or that she’s getting worse, if you re-examine her.',
        do: 'Every day you see her: pulse, temperature, her abdomen and shifting dullness.' },
    ],
    next: 'Examine before you decide, and again every day you see the patient.' },
  dm: { read: 'You sent the ascitic fluid for the correct tests. The working diagnosis did not follow from those results, and an examination would have helped exclude it.',
    well: [{ text: 'You sent both tests on the fluid, the ones that make the diagnosis.', at: [T.labs[10], T.labs[11]], activity: 'Choosing and reading tests' }],
    change: [
      { text: 'Keeping a perforation on your list was right. Settling on it over SBP wasn’t.', at: [T.perf, T.sbp], activity: 'Building a differential',
        why: 'In cirrhosis with ascites and fever, SBP is far likelier. A perforation needs a rigid abdomen and free air, and you hadn’t examined her.',
        do: 'Read the fluid results before you commit. A raised neutrophil count, one organism and no free air means SBP.' },
    ],
    next: 'Before you commit, name the finding that would change your mind, then look for it.' },
  mg: { read: 'Admission to the medical team was appropriate. Her ward days need a daily plan.',
    well: [{ text: 'You saw she needed emergent care and admission, and kept the plan non-invasive: right for a septic patient with cirrhosis.', at: [T.emergent, T.admit, T.nonInv], activity: 'Recognising urgency' }],
    change: [
      { add: true, text: 'She had no IV fluids, on arrival or on either day.', at: [T.inputs, T.inputs2], activity: 'Ordering and prescribing',
        why: 'An infected patient with cirrhosis can drop her blood pressure fast. Fluids are part of her treatment.',
        do: 'IV fluids from arrival, documented every day: what goes in, what comes out.' },
      { add: true, text: 'On days 1 and 2 there was no ward, no diet, no activity and no monitoring.', at: [T.ward1, T.ward2, T.act1, T.diet1, T.mon1], activity: 'Ordering and prescribing',
        why: 'The nurses work from the day’s orders. With none, nobody is told how closely to watch her.',
        do: 'Each day: where is she, what does she eat and do, and how often is she checked.' },
    ],
    next: 'Write the orders fresh each day. Don’t leave a day blank.' },
  tx: { read: 'Her infection was not treated for three days. This is the priority to correct.', well: [],
    change: [
      { text: 'Morphine, and no antibiotic, on every day.', at: [T.morphine, T.cefo, T.cefo1, T.cefo2, T.tap], activity: 'Ordering and prescribing', level: 'correction',
        why: 'Mortality in SBP rises with each hour the antibiotic is delayed. Morphine eased her pain and hid how sick she was; in liver failure it can also bring on confusion.',
        do: 'Cefotaxime 2 g IV every 8 hours from the first hour (ceftriaxone 2 g once a day is accepted), and a diagnostic tap.' },
      { text: 'She went home on ibuprofen, and no norfloxacin.', at: [T.ibuprofen, T.norflox, T.hNorflox], activity: 'Planning discharge and follow-up', level: 'correction',
        why: 'Ibuprofen can tip cirrhosis into kidney failure or a bleed; norfloxacin stops SBP coming back.',
        do: 'Home on norfloxacin, and tell her to avoid ibuprofen and other NSAIDs.' },
    ],
    next: 'Name the cause, then choose the medicine that treats it, including what the patient takes home.' },
}
const VISIT: Record<Band, ProfVisit> = {
  excellent: { opening: 'You managed this SBP admission safely: a complete history and examination, the diagnostic tap, the antibiotic within the first hour, and discharge on prophylaxis.',
    chainKind: 'gaps', chain: [], oneThing: 'Keep the same order with every patient with cirrhosis: medicines, alcohol and bleeding in the history; the flap and shifting dullness in the exam.',
    strength: 'Your history was well done. You used plain language and every question was relevant.' },
  strong: { opening: 'You found SBP and treated it. You lost points on day 2, when the antibiotic dropped to once a day and the orders weren’t updated.',
    chainKind: 'gaps', chain: [
      { skill: 'tx', text: 'Cefotaxime once a day on day 2 leaves her untreated most of the day, and she got morphine she didn’t need.' },
      { skill: 'mg', text: 'Day-2 orders were copied from arrival (nothing by mouth), and day-2 fluids weren’t documented.' },
      { skill: 'dm', text: 'Two tests were missed, and a CT wasn’t needed once the fluid had answered.' },
    ], oneThing: 'Every morning, rewrite the plan for today: dose, diet, activity, fluids. Don’t carry yesterday’s forward.',
    strength: 'Your strongest skills were the examination and the history.' },
  average: { opening: 'Your assessment was correct through to treatment. The discharge advice needs work.',
    chainKind: 'gaps', chain: [
      { skill: 'mg', text: 'You picked advice in bulk, including “Drink only in moderation” for a woman with cirrhosis, left out the liver clinic, and asked her back in a month.' },
      { skill: 'ex', text: 'The flap and the signs of liver disease weren’t looked for, and her abdomen wasn’t re-examined on day 2.' },
      { skill: 'mg', text: 'Day-1 monitoring and output weren’t ordered, and day-2 fluids weren’t documented.' },
      { skill: 'dm', text: 'Three tests were left out, including the blood gas.' },
    ], oneThing: 'Going home is part of the plan. Choose two or three pieces of advice that fit her diagnosis, and a follow-up date that fits the risk.',
    strength: 'Your strongest skill was decision making: the right differential, tests and diagnosis.' },
  weak: { opening: 'You ordered the correct tests, including the diagnostic tap. Without an examination, the working diagnosis became perforation rather than SBP, and the treatment followed that diagnosis.',
    chainKind: 'chain', chain: [
      { skill: 'ex', text: 'You didn’t examine her, on arrival or on day 2.' },
      { skill: 'dm', text: 'Without examination findings, perforation was chosen over SBP.' },
      { skill: 'tx', text: 'Her pain was treated with morphine, without an antibiotic, for three days.' },
      { skill: 'tx', text: 'She was discharged on ibuprofen, which in cirrhosis can cause kidney injury or bleeding.' },
    ], oneThing: 'Examine before you decide. In cirrhosis with fever and abdominal pain, it’s SBP until the tap says otherwise, and the antibiotic starts that hour.',
    strength: 'Your strongest part was the tests: all 13 were right, including both on the fluid.' },
}
const KEYS: SkillKey[] = ['hx', 'ex', 'dm', 'mg', 'tx']
export function donnaProfessor(b: Band): Professor {
  const bd = donnaBreakdown(b)
  const skills: Partial<Record<SkillKey, ProfSkill>> = {}
  KEYS.forEach((k, i) => { if (i > 0) skills[k] = (b === 'weak' ? WEAK_SKILLS[k] : undefined) ?? builtSkill(k, bd.comps[i], []) })
  skills.doc = donnaNoteProfessor(b)
  return { visit: VISIT[b], skills }
}
