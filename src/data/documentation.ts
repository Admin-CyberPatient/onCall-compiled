// Documentation: one of the six competencies since 16 Nov (it took Discharge and follow-up's place).
//
// The criteria are docs/current/19_Documentation_and_Learning_Habits_Plan.md §2 (agreed with Samyak, 13 and 16 Nov);
// that file wins on anything Documentation. The chart follows CyberPatient's live Patient Chart, tab by tab (18 audit):
// most fields fill in from the learner's choices; Documentation scores only what the learner WRITES in it:
//   History Taking         Chief Complaint, Summary, Hypothesis One/Two/Three
//   Physical Exam          Rationale (beside the Physical Exam summary and Emergent Care)
//   Provisional Diagnosis  Rationale (beside the ranked differential)
//   Decisions              Rationale (beside General Orders, Input, Medications)
//   Management Decisions   Rationale (beside Surgery Plan, Management Plan, Hospital Office Management)
//   Lab Tests              Supports / Rejects per test (each with its Results), and Rationale
//   Final Diagnosis        Rationale (beside the working diagnosis)
//   Progress Notes         Subjective, Objective, Assessment, Plan, per hospital day
//   Send Home              Rationale (item 9 reads it; Donna's case key has nothing for it yet)
//   Discharge Notes        Discharge Summary
//
// Score, out of 100 (19 §2):
// - What it covers, 60: the 10 items below, 6 points each: Met 6, Partly 3, Missing 0, judged against the case key.
//   Grade the writing, not the decision. A rationale is Met only if it names a finding from this patient; circular or
//   generic reasons are Missing; a real but generic reason, or some choices explained and others not, is Partly; an
//   empty field is Missing ("Not written"). Length earns nothing; any order or layout is accepted.
// - How it reads, 30: the 9 PDQI-9 checks, 30 × met ÷ 9.
// - Accuracy, 10: minus 2 for each thing written that wasn't done or contradicts the record, floor 0. Made-up content
//   costs points here only, but an item can't be Met on the strength of it.
// Learners never see the checklist (the case-key elements, the Met/Partly rules): only each item's status in words.
import type { PatientId } from '../types'

export type ItemStatus = 'met' | 'partly' | 'missing'
export const POINTS: Record<ItemStatus, number> = { met: 6, partly: 3, missing: 0 }

/** The live patient chart's tabs, in its order (18 §Patient chart). The Coached Documentation debrief has one part per
 *  tab the learner wrote on, in this order (17 Nov). */
export const CHART_TABS = ['History Taking', 'Physical Exam', 'Provisional Diagnosis', 'Decisions', 'Management Decisions', 'Lab Tests', 'Final Diagnosis', 'Progress Notes', 'Send Home', 'Discharge Notes']

/** One written field of the chart (or one hospital day's progress note). `k` is its id: `note:k` refs point at it. */
export interface DocField {
  k: string
  /** The chart tab it sits on, as the live chart names it. */
  tab: string
  /** The field's name. */
  name: string
  yours: string
  model: string
  /** What the chart filled in on this tab from the learner's choices, shown for context; not scored. */
  given?: string[]
  /** Something written that wasn't done (Accuracy). */
  flag?: string
}
/** One of the 10 What-it-covers items. `item:id` refs point at it. */
export interface DocItem {
  id: string
  n: number
  name: string
  /** The chart fields it reads (19 §2 table). */
  fields: string[]
  status: ItemStatus
  points: number
  /** Its key elements (21 §6), in words. Faculty only: never shown to learners. */
  key: string[]
}
export interface DocReview {
  /** The heading over the items. */
  day: string
  parts: { label: string; got: number; of: number }[]
  fields: DocField[]
  items: DocItem[]
  quality: { text: string; met: boolean }[]
  takeaway: string
}

/** An item's status in words, as the Breakdown says it. */
/** The verdict in plain words (16 Nov, Samyak: "what does met or partly or missing mean?"). Met = Done well; Partly =
 *  Partly done (was "Half there" until 17 Nov, Samyak: "vaguer than the other labels"); Missing = Needs a reason (items 4–9, the rationales) or Key parts missing (items 1–3 and 10, coverage);
 *  every field empty = Not written. Shown only in the professor's (Premium) part. */
export function statusWord(it: DocItem, fields: DocField[]): string {
  if (it.status === 'met') return 'Done well'
  if (it.status === 'partly') return 'Partly done'
  if (it.fields.every((k) => !fields.find((f) => f.k === k)?.yours.trim())) return 'Not written'
  return ['cc', 'bg', 'hyp', 'dis'].includes(it.id) ? 'Key parts missing' : 'Needs a reason'
}

/* ---------- Donna Williams: the Documentation gold standard (16 Nov, 21 §7) ----------
   DRAFT, awaiting a doctor's approval (Draft → In review → Published, 01 §17a). The chart as a careful doctor would
   have written it after making the answer key's decisions (data/bands.ts, the Excellent path): one text per chart
   field, which is also the Breakdown's model answer. Written from 21 §6–7 and the prototype's own case data; vital
   signs, results and the day-by-day course are taken from her case file (read via the unreviewed draft in
   docs/current/23, for the facts only). Not in the case file and written for the prototype, to be confirmed by the
   reviewing doctor: the abdominal findings (soft, tender, no guarding, shifting dullness, no flap) and the day-1
   subjective. Norfloxacin's in-hospital reason is left out: the case orders it without one (23 §4). */
export interface Field { k: string; tab: string; name: string; model: string; given?: string[] }
export const DONNA_CHART: Field[] = [
  { k: 'cc', tab: 'History Taking', name: 'Chief Complaint',
    model: 'Abdominal pain all over, fever with chills and increasing abdominal distension for 3 days, in a 41-year-old woman with cirrhosis.' },
  { k: 'sum', tab: 'History Taking', name: 'Summary',
    model: 'Gnawing pain across the whole abdomen, 5/10, that came on gradually, with fever, chills, nausea and her abdomen getting bigger. Cirrhosis from hepatitis C; fluid drained once last year. Takes spironolactone and propranolol. No alcohol since the cirrhosis was found. No blood in vomit or stool, no confusion; yellow eyes for a week.' },
  { k: 'hyp', tab: 'History Taking', name: 'Hypotheses',
    model: '1. Spontaneous bacterial peritonitis: fever and abdominal pain with fluid, in cirrhosis. 2. Secondary peritonitis from a perforation: pain all over, worse on moving. 3. Bowel obstruction: a swelling belly, nausea, no stool since yesterday.' },
  { k: 'pe', tab: 'Physical Exam', name: 'Emergent Care Rationale',
    model: 'Temperature 39.5 °C, pulse 92 and blood pressure 102/76: she needs emergent care. Shifting dullness: there is fluid to tap. A soft, tender belly without guarding makes a perforation less likely. No flapping tremor, so no sign of encephalopathy yet.',
    given: ['Physical Exam: your exam summary', 'Emergent Care: Yes'] },
  { k: 'ddx', tab: 'Provisional Diagnosis', name: 'Rationale',
    model: 'SBP leads: in cirrhosis, fluid with fever and pain all over is SBP until the tap says otherwise. A perforation would give a rigid abdomen with guarding; hers is soft. An obstruction would give vomiting and no stool; she has nausea only.',
    given: ['#1 Spontaneous bacterial peritonitis (SBP)', '#2 Secondary bacterial peritonitis / bowel perforation', '#3 Bowel obstruction'] },
  { k: 'dec', tab: 'Decisions', name: 'Rationale',
    model: 'Cefotaxime 2 g IV every 8 hours, started once the fluid was sent: in SBP every hour without an antibiotic counts. Nothing by mouth and IV fluids at 100 mL/h until a perforation is ruled out. Bed rest and continuous monitoring: with a fever of 39.5 °C and a pressure of 102/76 she can get worse quickly.',
    given: ['General Orders: bed rest, nothing by mouth, continuous monitoring, oxygen by nasal prongs', 'Input: IV dextrose 5% / saline 0.45%, 100 mL/h', 'Medications: cefotaxime 2 g IV three times a day; norfloxacin 400 mg twice a day'] },
  { k: 'mgmt', tab: 'Management Decisions', name: 'Rationale',
    model: 'Admit: a fever of 39.5 °C and a blood pressure of 102/76 in cirrhosis need watching in hospital. Ultrasound-guided tap, to diagnose SBP from the fluid. Non-invasive: a soft belly and no free air leave nothing to operate on.',
    given: ['Surgery Plan: ultrasound-guided abdominal paracentesis', 'Management Plan: non-invasive', 'Hospital Office Management: admit to hospital'] },
  { k: 'lab', tab: 'Lab Tests', name: 'Supports, Rejects and Rationale',
    model: 'Supports SBP: turbid fluid with 960 white cells and Gram-negative bacilli, and a blood white count of 18.7. Rejects a perforation: a single organism (E. coli) on culture, not many, and no free air on the chest X-ray. Rejects a urine source: a clear urine analysis.',
    given: ['Each test with its Results: CBC and differential, electrolytes, kidney and liver function, glucose, peritoneal fluid analysis, urine biochemistry, chest X-ray'] },
  { k: 'fdx', tab: 'Final Diagnosis', name: 'Rationale',
    model: 'Spontaneous bacterial peritonitis: infected fluid growing a single organism, E. coli, in cirrhosis with fever. Not a perforation: one organism and a soft belly. Not an obstruction: it doesn’t explain the fever or the fluid.',
    given: ['Working Diagnosis: spontaneous bacterial peritonitis (SBP)'] },
  { k: 'pn1', tab: 'Progress Notes', name: 'Day 1',
    model: 'S: A little better; pain still there. No confusion, no blood in vomit or stool. O: T 38.7 °C, pulse 89, BP 110/75, RR 16, saturation 98% on room air. Belly distended, less tender; shifting dullness. A: SBP in hepatitis C cirrhosis, responding to cefotaxime: fever and pulse coming down. P: Cefotaxime 2 g IV every 8 hours and norfloxacin. Ward, activity as tolerated, low-salt diet, observations, output documented. Gastroenterology to see her.',
    given: ['General Orders, Medications and Consultations for Day 1'] },
  { k: 'pn2', tab: 'Progress Notes', name: 'Day 2',
    model: 'S: Pain less than yesterday, passing gas, eating; still nauseous, no vomiting. O: T 37.3 °C, pulse 84, BP 110/75, saturation 100%. Belly softer; shifting dullness. White count 16 (was 18.7), creatinine 68. A: SBP improving on cefotaxime; kidneys stable. P: Cefotaxime 2 g IV every 8 hours and norfloxacin. IV fluids, low-salt diet, activity as tolerated. Home tomorrow if she stays free of fever.',
    given: ['History Taking, Physical Exam, Lab Tests, General Orders, Input and Medications for Day 2'] },
  { k: 'dis', tab: 'Discharge Notes', name: 'Discharge Summary',
    model: 'Admitted with SBP in hepatitis C cirrhosis: the fluid grew E. coli. Treated with cefotaxime; her fever settled by day 2 and the white count fell from 18.7 to 16. Home on norfloxacin 400 mg to prevent another infection. Low-salt diet, no alcohol, no ibuprofen or other NSAIDs. Primary care in 1 week; liver clinic referral. Come back at once for fever, abdominal pain, confusion or bleeding.' },
]

/** A key element (21 §6): a short fact or claim the item must contain, in any words, taken from the gold standard's
 *  own text, with the chart field it belongs to. `find` stands in for the AI's reading in the prototype: it matches
 *  the gold standard's wording and the band charts' paraphrases. Faculty only: never shown to learners. */
export interface KeyElement { text: string; field: string; find: RegExp }
/** coverage (items 1–3 and 10): Met = every key element, Partly = at least half, Missing = fewer.
 *  reasons (items 4–9): the key elements are the findings a reason may point to. Met = every choice reasoned from a
 *  finding (every element), Partly = some, Missing = none (circular, generic or empty). */
type Kind = 'coverage' | 'reasons'
export interface ItemDef { id: string; name: string; fields: string[]; kind: Kind; elements: KeyElement[] }
export const el = (field: string, text: string, find: RegExp): KeyElement => ({ field, text, find })
/** The 10 items (19 §2), with Donna's key elements. Ids are stable: refs, the Admin chat and production use them. */
export const DONNA_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Abdominal pain', /abdominal pain|abdominal pain/i), el('cc', 'Fever', /fever/i), el('cc', 'Abdominal distension', /swell/i), el('cc', 'For 3 days', /\b3 days|three days/i)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'Hepatitis C cirrhosis', /cirrhosis/i), el('sum', 'Her medicines', /spironolactone|propranolol|water pill/i),
    el('sum', 'Alcohol', /alcohol|drink/i), el('sum', 'Bleeding and confusion asked', /bleed|blood in|confus/i)] },
  { id: 'hyp', name: 'Hypotheses', fields: ['hyp'], kind: 'coverage', elements: [
    el('hyp', 'SBP', /spontaneous bacterial peritonitis|\bSBP\b/i), el('hyp', 'A dangerous cause kept in: perforation', /perforat/i),
    el('hyp', 'Obstruction', /obstruct/i), el('hyp', 'Each from a finding in her history', /fever|swell|nausea|stool|moving/i)] },
  { id: 'exam', name: 'Exam findings and why emergent care', fields: ['pe'], kind: 'reasons', elements: [
    el('pe', 'Fever, pulse and pressure: emergent care', /39\.5|fever/i), el('pe', 'Shifting dullness: fluid', /shifting dullness/i),
    el('pe', 'Soft abdomen without guarding: perforation less likely', /soft|guarding/i), el('pe', 'No flap', /flap|asterixis/i)] },
  { id: 'ddx', name: 'Reasons for the differential', fields: ['ddx'], kind: 'reasons', elements: [
    el('ddx', 'Why SBP leads: fluid in cirrhosis', /cirrhosis|fluid|ascites/i), el('ddx', 'What would point to a perforation', /rigid|guarding/i),
    el('ddx', 'What would point to an obstruction', /vomit|no stool/i)] },
  { id: 'lab', name: 'What the results support or reject', fields: ['lab'], kind: 'reasons', elements: [
    el('lab', 'Fluid: 960 white cells, Gram-negative bacilli', /960|bacilli/i), el('lab', 'A single organism: against a perforation', /single organism|one organism|e\. ?coli/i),
    el('lab', 'Blood white count 18.7', /18\.7/), el('lab', 'Clear urine: against a urine source', /urine/i)] },
  { id: 'fdx', name: 'Why this working diagnosis', fields: ['fdx'], kind: 'reasons', elements: [
    el('fdx', 'The result that makes it: infected fluid, one organism', /infected fluid|single organism|e\. ?coli/i), el('fdx', 'Why not a perforation', /perforation/i),
    el('fdx', 'Why not an obstruction', /obstruction/i)] },
  { id: 'mgmt', name: 'Why this management plan', fields: ['mgmt'], kind: 'reasons', elements: [
    el('mgmt', 'Admitted: fever and pressure in cirrhosis', /39\.5|102\/76|blood pressure/i), el('mgmt', 'Why the tap', /\btap\b|paracentesis/i),
    el('mgmt', 'Why not surgery', /nothing to operate|no surgery|not a surgical/i)] },
  { id: 'tx', name: 'Why this treatment, and a note for each day', fields: ['dec', 'pn1', 'pn2'], kind: 'reasons', elements: [
    el('dec', 'Why the antibiotic, and when', /every hour|first hour|can.t wait/i), el('dec', 'Why nothing by mouth and fluids', /ruled out/i),
    el('pn1', 'Day 1: S, O, A and P', /S:[\s\S]*O:[\s\S]*A:[\s\S]*P:/), el('pn2', 'Day 2: S, O, A and P', /S:[\s\S]*O:[\s\S]*A:[\s\S]*P:/)] },
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis and course', /\bSBP\b|peritonitis/i), el('dis', 'Medicines to take home', /norfloxacin/i),
    el('dis', 'Follow-up in 1 week', /1 week|one week/i), el('dis', 'When to come back', /come back|return/i)] },
]
export const QUALITY = ['Accurate', 'Thorough', 'Useful to the next doctor', 'Organised', 'Easy to understand', 'Succinct', 'Pulls the findings together', 'Consistent with itself', 'Up to date']

/** What a part of the chart needs, for a part that's Partly done or not written and that none of the professor's points
 *  is about (17 Nov, Samyak: "if this is partly done, why does this not have a feedback?"). He raises three points at
 *  most; this fixed line covers the rest. Writing advice, the same for every patient: it never names a key element. */
export const ITEM_HOW: Record<string, string> = {
  cc: 'Give the complaint, how long it has gone on, and what comes with it.',
  bg: 'Add what else in the history changes how you read the complaint: how it behaves, what makes it worse, and anything like it before.',
  hyp: 'List the causes you were weighing, one dangerous cause among them, each tied to something in the history.',
  exam: 'Say what each finding shows, and whether the patient needs care now.',
  ddx: 'For each cause on your list, name the finding for or against it.',
  lab: 'Say which cause each result supports or rules out.',
  fdx: 'Name the finding that makes this diagnosis, and what rules out the others.',
  mgmt: 'Say why the patient goes where they go, from their findings.',
  tx: 'Give a reason for each medicine, and write a note for each day.',
  dis: 'Give the diagnosis, the medicines to take home, the follow-up, and what should bring them back sooner.',
}

/** The headline of that note (17 Nov, Samyak: "can you make sure that there is no confusion like this?"): it names what
 *  is missing, so it can't be read as being about something the learner did write. Partly done, then not written. */
export const ITEM_GAP: Record<string, [string, string]> = {
  cc: ['Part of the complaint and its story is missing.', 'The complaint and its story aren’t written.'],
  bg: ['Part of the background that bears on the complaint is missing.', 'The background that bears on the complaint isn’t written.'],
  hyp: ['Your hypotheses are only partly written.', 'Your hypotheses aren’t written.'],
  exam: ['Your exam findings don’t all say what they show.', 'Your exam findings and the reason for emergent care aren’t written.'],
  ddx: ['Not every cause on your list has its reason.', 'Your differential has no reasons.'],
  lab: ['Not every result says what it supports or rules out.', 'Your results don’t say what they support or rule out.'],
  fdx: ['Your working diagnosis is only partly explained.', 'Your working diagnosis has no reason.'],
  mgmt: ['Your management plan is only partly explained.', 'Your management plan has no reason.'],
  tx: ['Your treatment is only partly explained.', 'Your treatment has no reason.'],
  dis: ['Part of what the discharge note needs is missing.', 'There’s no discharge note.'],
}

/** How to meet each How it reads check next time (17 Nov, Samyak: "all we are telling them if its reads a certain way
 *  and not why or how to fix it or make it better"). One fixed line per PDQI-9 check: writing advice, never a clinical
 *  claim, the same for every patient. Shown under a check that's Not yet. */
export const QUALITY_HOW: Record<string, string> = {
  'Accurate': 'Write only what you asked, examined or found, and check each finding against the chart before you sign.',
  'Thorough': 'Cover every problem you found, including any beyond the one the patient came in for.',
  'Useful to the next doctor': 'Write what the next doctor needs to act on: what you think, what is pending, what to do next.',
  'Organised': 'Keep each part in its place: what you found first, then what you think, then the plan.',
  'Easy to understand': 'Use plain words and full sentences, and spell out abbreviations.',
  'Succinct': 'Cut anything that doesn\u2019t change what happens next.',
  'Pulls the findings together': 'Say what the findings mean together, not one at a time.',
  'Consistent with itself': 'Make sure the plan matches the diagnosis and findings you wrote.',
  'Up to date': 'Include the latest results and what you changed because of them.',
}

/** Met, Partly or Missing for one item, from its key elements (21 §6). In production the AI reads each element; here
 *  `find` does. Grade the writing, not the decision. */
export function judgeItem(d: ItemDef, yours: Record<string, string>): ItemStatus {
  const n = d.elements.length
  // 17 Nov: the Physical Exam tab has two boxes, the exam Summary ('pes') and the Emergent Care Rationale ('pe'). The
  // exam item's key elements may be written in either, so a 'pe' element reads both.
  const text = (f: string) => f === 'pe' ? [yours.pes, yours.pe].filter(Boolean).join(' ') : yours[f] ?? ''
  const found = d.elements.filter((e) => e.find.test(text(e.field))).length
  if (found === n) return 'met'
  if (d.kind === 'coverage') return found * 2 >= n ? 'partly' : 'missing'
  return found > 0 ? 'partly' : 'missing'
}

/** A learner's chart: what they wrote per field, anything written that wasn't done, and the PDQI-9 checks not met. The
 *  items are judged from the key elements; `expect` is what the band was written to show (checked by
 *  scripts/gold-standard-check.mjs). */
export interface ChartSpec {
  yours: Record<string, string>
  expect?: Record<string, ItemStatus>
  flags?: Record<string, string>
  given?: Record<string, string[]>
  unmet: string[]
  takeaway: string
}
export function chartReview(fields: Field[], items: ItemDef[], s: ChartSpec): DocReview {
  const its: DocItem[] = items.map((d, i) => {
    const status = judgeItem(d, s.yours)
    return { id: d.id, name: d.name, fields: d.fields, key: d.elements.map((e) => e.text), n: i + 1, status, points: POINTS[status] }
  })
  const flags = Object.keys(s.flags ?? {}).length
  // 17 Nov (Samyak: "if they had nothing in the chart we should score them as 0"): an empty chart scores 0 in all three
  // parts. Nothing written can't be judged as reading well or as accurate.
  const empty = fields.every((f) => !(s.yours[f.k] ?? '').trim())
  const met = empty ? 0 : QUALITY.length - s.unmet.length
  return {
    day: 'What you wrote in the chart',
    takeaway: s.takeaway,
    parts: [
      { label: 'What it covers', got: its.reduce((n, it) => n + it.points, 0), of: 60 },
      { label: 'How it reads', got: Math.round((30 * met) / QUALITY.length), of: 30 },
      { label: 'Accuracy', got: empty ? 0 : Math.max(0, 10 - 2 * flags), of: 10 },
    ],
    fields: fields.map((f) => ({ k: f.k, tab: f.tab, name: f.name, model: f.model, given: s.given?.[f.k] ?? f.given, yours: s.yours[f.k] ?? '', flag: s.flags?.[f.k] })),
    items: its,
    quality: QUALITY.map((text) => ({ text, met: !empty && !s.unmet.includes(text) })),
  }
}

/** The gold standard as a chart: the answer key's decisions, written word for word. Must score 100 (21 §7). */
export const DONNA_GOLD: ChartSpec = {
  yours: Object.fromEntries(DONNA_CHART.map((f) => [f.k, f.model])), unmet: [],
  takeaway: 'The gold standard.',
}

/** Donna's chart as she wrote it (the Average band in data/bandNotes.ts uses it too): every field has something, but
 *  most reasons name a choice without the finding behind it, and one finding is written that wasn't examined. */
export const DONNA_AVERAGE: ChartSpec = {
  yours: {
    cc: 'Abdominal pain, fever and swelling for 3 days. Cirrhosis.',
    sum: 'Pain all over the abdomen for 3 days with fever and chills; belly bigger. Hepatitis C cirrhosis. On water pills and propranolol.',
    hyp: '1. SBP: fever and fluid in cirrhosis. 2. Perforation. 3. Obstruction.',
    pe: 'Fever and tachycardia, so emergent.',
    ddx: 'Cirrhosis with ascites and fever, so SBP most likely.',
    dec: 'Antibiotics for SBP. IV fluids.',
    mgmt: 'Admit for IV antibiotics. Diagnostic tap under ultrasound; not a surgical problem.',
    lab: 'Fluid analysis and white count 18.7 support SBP.',
    fdx: 'SBP.',
    pn1: 'S: Pain better. No vomiting. O: T 38.7, HR 89, BP 110/75. Abdomen distended, mildly tender. No asterixis. A: SBP. P: Continue cefotaxime. Daily bloods.',
    pn2: 'Improving. Continue antibiotics.',
    dis: 'SBP, treated. Home on norfloxacin. Drink in moderation. Primary care in 1 month.',
  },
  // cc Met. bg Partly: cirrhosis and medicines, no alcohol or warning signs. hyp Met. exam Partly: emergent care from
  // her fever, no exam findings. ddx Partly: SBP explained, the others not. lab Partly: the blood count, not the fluid.
  // fdx Missing: the name only. mgmt Partly: the tap and no surgery, not why admitted. tx Partly: generic rationale;
  // Day 2 isn't a SOAP note. dis Partly: no 1-week follow-up, no when to come back.
  expect: { cc: 'met', bg: 'partly', hyp: 'met', exam: 'partly', ddx: 'partly', lab: 'partly', fdx: 'missing', mgmt: 'partly', tx: 'partly', dis: 'partly' },
  flags: { pn1: '“No asterixis” is written, but asterixis wasn’t examined (Physical exam).' },
  unmet: ['Accurate', 'Thorough', 'Useful to the next doctor', 'Pulls the findings together'],
  takeaway: 'Every field has something in it, but most reasons name a choice without the finding behind it, the working diagnosis has no reason, and one finding was written but not examined.',
}

const REVIEWS: Partial<Record<PatientId, DocReview>> = {
  'donna-williams': chartReview(DONNA_CHART, DONNA_ITEMS, DONNA_AVERAGE),
}

export const documentationFor = (id: string): DocReview | null => REVIEWS[id as PatientId] ?? null

export function scoreDocumentation(r: DocReview) {
  const total = r.parts.reduce((n, p) => n + p.got, 0)
  const flagged = (it: DocItem) => it.fields.some((k) => r.fields.find((f) => f.k === k)?.flag)
  const missing = r.items.filter((it) => it.status !== 'met').length
  const flags = r.fields.filter((f) => f.flag).length
  return { total, toFix: r.items.filter((it) => it.status !== 'met' || flagged(it)).length, missing, flags }
}

/** The Breakdown's line under the Documentation score (16 Nov): facts a rule can count without judging the writing, so
 *  it's the same on every plan. The judgement (takeaway, verdicts) is the professor's. */
export function docFacts(d: DocReview): string {
  const n = d.fields.length
  const empty = d.fields.filter((f) => !f.yours.trim()).length
  const flags = d.fields.filter((f) => f.flag).length
  const wrote = empty ? `You wrote in ${n - empty} of ${n} chart fields.` : `You wrote in all ${n} chart fields.`
  const nd = flags === 1 ? ' One thing is written that wasn’t done.' : flags ? ` ${flags} things are written that weren’t done.` : ''
  return wrote + nd + ' Compare each with the model answer.'
}
