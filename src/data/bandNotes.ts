// Donna Williams's patient chart, one per score band (16 Nov), scored on the agreed criteria
// (docs/current/19_Documentation_and_Learning_Habits_Plan.md §2; data/documentation.ts). Each chart fits its band's
// story in data/bands.ts: Excellent writes a reason from her findings in every field; Strong leaves alcohol out and
// doesn't explain the fluids or plan albumin; Average is her chart as written (most reasons name a choice, not the
// finding behind it; "No asterixis" without looking); Weak leaves two fields empty, gives choices without reasons and
// writes up a rigid belly she never examined. The model answers are the same in every band. Prototype only.
//
// 16 Nov (EPAs, 21 §6): each item's Met / Partly / Missing is judged from its key elements (judgeItem); `expect` is
// what each chart was written to show, and scripts/gold-standard-check.mjs checks they agree.
// Scores (What it covers + How it reads + Accuracy):
//   Excellent 60 + 27 + 10 = 97 · Strong 54 + 27 + 10 = 91 · Average 33 + 17 + 8 = 58 · Weak 18 + 7 + 6 = 31
import { DONNA_AVERAGE, DONNA_CHART, DONNA_ITEMS, chartReview, type ChartSpec, type DocReview } from './documentation'
import type { ProfSkill } from './professor'
import type { Band } from './bands'

const MODEL = Object.fromEntries(DONNA_CHART.map((f) => [f.k, f.model]))
const ALL_MET = Object.fromEntries(DONNA_ITEMS.map((it) => [it.id, 'met' as const]))
const SPECS: Partial<Record<Band, ChartSpec>> = {}
const chart = (s: ChartSpec, b?: Band) => { if (b) SPECS[b] = s; return chartReview(DONNA_CHART, DONNA_ITEMS, s) }

const NOTES: Record<Band, DocReview> = {
  excellent: chart({
    // Unrelated background earns nothing (19 §2 item 2) and costs Succinct; it doesn't stop item 2 being Met.
    yours: { ...MODEL, sum: MODEL.sum + ' Lives alone; works as a cashier.' },
    expect: ALL_MET, unmet: ['Succinct'],
    takeaway: 'Every field written, every reason tied to her findings, and nothing written that wasn’t done.',
  }, 'excellent'),
  strong: chart({
    yours: {
      ...MODEL,
      sum: 'Three days of belly pain, fever and chills, belly bigger. Hepatitis C cirrhosis on spironolactone and propranolol. No bleeding, no confusion.',
      dec: 'Cefotaxime 2 g IV after the tap: in SBP the antibiotic can’t wait.',
      pn1: 'S: Pain easing, fever settling. No confusion or bleeding. O: T 38.7, HR 89, BP 110/75, RR 16. Abdomen distended, less tender; shifting dullness. A: SBP in cirrhosis, responding to cefotaxime. P: Cefotaxime 2 g IV every 8 hours and norfloxacin. Gastroenterology to see her.',
      pn2: 'S: Pain less, eating. O: T 37.3, HR 84, BP 110/75. White count 16. A: SBP improving. P: Cefotaxime 2 g IV once a day. Home when fever-free.',
    },
    // bg Partly: no alcohol. tx Partly: the antibiotic explained, nothing by mouth and the fluids not.
    expect: { ...ALL_MET, bg: 'partly', tx: 'partly' },
    unmet: ['Thorough'],
    takeaway: 'Reasons in every field, each tied to her findings. Alcohol isn’t in the history, and the notes don’t explain nothing by mouth or the fluids.',
  }, 'strong'),
  average: chart(DONNA_AVERAGE, 'average'),
  weak: chart({
    yours: {
      cc: 'Belly pain and fever.',
      sum: 'Belly pain for 3 days, fever. Has cirrhosis. No bleeding.',
      hyp: '1. Perforated bowel. 2. Bowel obstruction. 3. UTI.',
      pe: '',
      ddx: 'Rigid belly and fever: perforation.',
      dec: 'Pain control first.',
      mgmt: 'Admit. Surgical review.',
      lab: 'White count 18.7, high.',
      fdx: 'Perforated bowel.',
      pn1: 'S: Still sore. Wants pain relief. O: T 39.3, HR 98, BP 102/70. Abdomen rigid. A: Perforated bowel? P: Morphine 2 mg IV as needed. Bloods. Surgical review.',
      pn2: 'Still sore. More morphine.',
      dis: '',
    },
    given: {
      ddx: ['#1 Secondary bacterial peritonitis / bowel perforation', '#2 Bowel obstruction', '#3 UTI'],
      dec: ['Medications: morphine 2 mg IV, as needed'],
      fdx: ['Working Diagnosis: secondary bacterial peritonitis / bowel perforation'],
      pe: ['Physical Exam: nothing examined', 'Emergent Care: Yes'],
    },
    // cc Partly: pain and fever, not the swelling or how long. bg Partly: cirrhosis and bleeding, not her medicines or alcohol. hyp Partly: SBP missing
    // from three causes. exam Not written. ddx Partly: fever is real, the rigid belly isn't (it can't earn Met), and
    // the other two aren't explained. lab Partly: a result named, linked to nothing. fdx and mgmt Missing: a choice
    // with no reason. tx Partly: Day 1 is a SOAP note; "pain control first" names no finding; Day 2 isn’t a note. dis Not written.
    expect: { cc: 'partly', bg: 'partly', hyp: 'partly', exam: 'missing', ddx: 'partly', lab: 'partly', fdx: 'missing', mgmt: 'missing', tx: 'partly', dis: 'missing' },
    flags: {
      ddx: '“Rigid belly” is written, but she wasn’t examined (Physical exam).',
      pn1: '“Abdomen rigid” is written, but she wasn’t examined (Physical exam).',
    },
    unmet: ['Accurate', 'Thorough', 'Useful to the next doctor', 'Pulls the findings together', 'Consistent with itself', 'Easy to understand', 'Up to date'],
    takeaway: 'Two fields are empty, most others name a choice without a reason, and a rigid belly is written up twice though she was never examined.',
  }, 'weak'),
}

/* The professor on Documentation (19 §3): the one format; points chosen in this order: missing reasons (items 4–9),
   reasons that don't point to a finding, coverage gaps (items 1–3, 10), anything written that wasn't done (always
   said), then How it reads only when nothing above matters more. No quoted chart text in his column; What I'd do is a
   line the learner could have written for Donna. Refs: `item:<id>` lights an item's group, `note:<field>` one note. */
const PROF: Record<Band, ProfSkill> = {
  excellent: { read: 'The chart gives a reason for every decision, and each reason names one of her findings.',
    well: [{ text: 'Every reason names a finding from Donna, such as her fever and pulse for emergent care and the fluid count for the diagnosis, so the next clinician can follow your reasoning.', at: ['item:exam', 'item:fdx'] }],
    change: [],
    next: 'Keep each reason to one finding and one decision, and leave out background that doesn’t bear on the complaint.' },
  strong: { read: 'Each field has a reason tied to her findings. The daily plan needs more detail.',
    well: [{ text: 'Your diagnosis and lab reasons name the fluid count and the single organism, so anyone reading can check your thinking.', at: ['item:lab', 'item:fdx'] }],
    change: [
      { add: true, text: 'Your notes explain the antibiotic but not why she’s on nothing by mouth and IV fluids.', at: ['item:tx'],
        why: 'Whoever is on tomorrow follows the plan as written. Without the reason, nobody knows when Donna can eat again.',
        do: 'Write: “Nothing by mouth and IV fluids until a perforation is ruled out.”' },
      { add: true, text: 'Your history summary leaves out what she drinks.', at: ['item:bg'],
        why: 'In cirrhosis, alcohol is part of the cause and part of the plan, even when the answer is none.',
        do: 'Write: “No alcohol since the cirrhosis was found.”' },
    ],
    next: 'Write the plan for the next 48 hours, not just today.' },
  average: { read: 'Every field has something in it, but most of your reasons name a choice, not the finding behind it.',
    well: [{ text: 'Your hypotheses follow from her history and keep a dangerous cause on the list, so nothing serious gets missed by default.', at: ['item:hyp'] }],
    change: [
      { add: true, text: 'Your working diagnosis has no reason: just its name.', at: ['item:fdx'],
        why: 'With the reason written, the next doctor can trust the diagnosis, or see where it might be wrong.',
        do: 'Write: “SBP: infected fluid growing a single organism, E. coli, in cirrhosis with fever.”' },
      { add: true, text: 'Your lab reason says the fluid supports SBP, but not which result.', at: ['item:lab'],
        why: 'Without the number, nobody can check it, and you can’t show what argues against a perforation.',
        do: 'Write: “Fluid with 960 white cells and Gram-negative bacilli supports SBP; a single organism on culture argues against a perforation.”' },
      { text: 'Your Day 1 note says she has no flap, but you never looked for it.', at: ['note:pn1'],
        why: 'The next doctor will trust that line, so a note can only say what you found.',
        do: 'Write: “Asterixis not assessed.”' },
    ],
    next: 'Every reason should name a finding from this patient.' },
  weak: { read: 'Most of your chart names a choice without a reason, two fields are empty, and the notes describe an exam that didn’t happen.',
    well: [],
    change: [
      { add: true, text: 'Your diagnosis, management and treatment fields name a choice with no reason, and the exam field is empty.', at: ['item:fdx', 'item:mgmt', 'item:exam', 'item:tx'],
        why: 'A choice with no reason can’t be checked, because the next doctor can’t tell what you were thinking, or whether it still holds.',
        do: 'Write: “Admit: a fever of 39.5 °C and a pressure of 102/76 in cirrhosis; tap the fluid before deciding on surgery.”' },
      { text: 'Your notes describe a rigid abdomen twice, but she was not examined.', at: ['note:ddx', 'note:pn1'],
        why: 'The next clinician will read “rigid abdomen” and call the surgeons, so a chart can only say what you found.',
        do: 'Write: “Abdomen not examined.”' },
      { add: true, text: 'The discharge summary is empty.', at: ['item:dis'],
        why: 'It’s the only note her family doctor will read: what happened, what she takes home and what should bring her back sooner.',
        do: 'Write: “Admitted with abdominal pain and fever; home on her usual medicines; review in 1 week, sooner for fever or worse pain.”' },
    ],
    next: 'Every reason should name a finding from this patient, and only findings you actually found.' },
}

/** Donna's chart for a band, and the professor's Documentation points on it. */
export const donnaNote = (b: Band): DocReview => NOTES[b]
export const donnaNoteProfessor = (b: Band): ProfSkill => PROF[b]
/** The chart as written for a band (for scripts/gold-standard-check). */
export const donnaNoteSpec = (b: Band): ChartSpec => SPECS[b]!
