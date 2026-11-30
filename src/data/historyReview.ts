// History taking, reviewed against a checklist (12 Nov, Samyak: "the checklist needs to be backed by some reputed
// organization… so that it's easier for the AI to provide feedback as well as score consistently").
//
// How it works (the production pipeline is in 11_Backend_Handoff):
// 1. WHAT YOU FOUND OUT: the case's answer key (its Required history questions, written by CyberPatient's clinicians),
//    grouped in the order of a standard history (Bates' Guide to Physical Examination and History Taking). For each
//    item the AI answers two narrow questions: was it asked (which turn), and did the patient's answer actually give
//    the information? "Asked, not answered" is its own state (a leading question she misunderstood, a word she didn't
//    know).
// 2. HOW YOU ASKED: yes/no items taken from the Calgary–Cambridge Guide to the Medical Interview (Kurtz, Silverman &
//    Draper) and the Kalamazoo Consensus Statement (Makoul, Acad Med 2001). Each yes or no must cite the turns it rests on.
//    16 Nov (EPAs, docs/current/21 §5): the checks are organised by the three history functions of AAMC EPA 1
//    (1 complete and organised, 2 patient-centred interview, 3 clinical reasoning), and reconciled with 21's 14:
//    11 built checks match, 2 are new (`signpost`, `redflag`), and `consent` has no match in 21 (kept, flagged).
//    Score: 30 × met ÷ applicable; a check that can't apply (`na`, e.g. the patient voiced no emotion) leaves the count.
// 3. STAYING FOCUSED: questions that weren't needed for this patient, and repeats.
// 4. The score is a fixed formula over 1–3 (scoreHistory below), never a number the AI picks, so the same conversation
//    always gets the same score. The AI writes the words afterwards, only about items 1–3 and citing turns.
//
// Donna Williams: the conversation is real (Samyak's run in CyberPatient's AI history taking, 12 Nov 2026). Her case
// file isn't in the workspace, so her 15 required items are written from the live feedback page ("This case requires
// 15 specific questions") and her diagnosis; replace them with the case key when the file arrives.
import type { PatientId } from '../types'
import type { Feedback } from './professor'

export type TurnTag = 'required' | 'relevant' | 'notNeeded' | 'repeat' | 'good' | 'leading' | 'jargon' | 'several' | 'unanswered'
export interface Turn { n: number; q: string; a: string; tags: TurnTag[] }

/** Areas of a history, in Bates' order. */
export type Area = 'Presenting complaint' | 'The current illness' | 'Past history' | 'Medicines' | 'Social history' | 'Warning signs'
/** got: asked and answered · unclear: asked, but the answer didn't give the information · missed: never asked. */
export type Got = 'got' | 'unclear' | 'missed'
export interface KeyItem { area: Area; text: string; got: Got; turns: number[]; note: string }

/** Calgary–Cambridge's stages, in plain words. */
export type Stage = 'Starting the conversation' | 'Gathering information' | 'Giving it structure' | 'Building the relationship' | 'Closing'
/** fn: the AAMC EPA 1 function the check serves (1 organised, 2 patient-centred, 3 clinical reasoning). inSpec: false
 *  for a built check 21 §5 has no match for (kept until Samyak decides). */
export interface CheckDef { id: string; stage: Stage; text: string; source: string; fn: 1 | 2 | 3; inSpec?: false }
/** na: the check can't apply to this conversation; it leaves the count. */
export interface Check { id: string; met: boolean; turns: number[]; note: string; na?: boolean }

/** The professor's feedback (12 Nov, Samyak: "if a professor was sitting next to you observing… how would they give
 *  you feedback… that is exactly how I want history taking to be organized"). What an observing clinician says
 *  afterwards: one sentence on how it went, what to keep doing, the few moments that mattered most (your words, her
 *  answer, why it matters, what to say instead), and one thing to take away. Written from the checklist below it. */
/** The professor's feedback on a history taken in conversation: the same four parts as every skill
 *  (data/professor.ts, Feedback), pointing at question numbers. A change with no questions was never asked. */
export type Coach = Feedback<number>

export interface HistoryReview {
  patient: PatientId
  /** 'real': a recorded conversation; 'sample': written to show the design. */
  transcript: 'real' | 'sample'
  takeaway: string
  turns: Turn[]
  key: KeyItem[]
  checks: Check[]
  coach: Coach
}

const CC = 'Calgary–Cambridge Guide'
const KZ = 'Kalamazoo Consensus Statement'
const EPA1 = 'AAMC EPA 1'
/** The communication checklist. Same items for every patient (21 §5 numbers in the comments). */
export const CHECKLIST: CheckDef[] = [
  /* 1 */ { id: 'introduce', fn: 2, stage: 'Starting the conversation', text: 'Introduces themself and their role', source: `${CC}; ${KZ}` },
  /* no match in 21 */ { id: 'consent', fn: 2, inSpec: false, stage: 'Starting the conversation', text: 'Asks permission and says why they’re asking', source: `${CC}: initiating the session` },
  /* 2 */ { id: 'open', fn: 2, stage: 'Starting the conversation', text: 'Opens with an open question and lets the patient finish', source: `${CC}; ${KZ}` },
  /* 3 */ { id: 'cone', fn: 2, stage: 'Gathering information', text: 'Moves from open questions to closed ones', source: `${CC}; ${KZ}` },
  /* 4 */ { id: 'one', fn: 2, stage: 'Gathering information', text: 'Asks one thing at a time', source: `${CC}; ${KZ}` },
  /* 5 */ { id: 'plain', fn: 2, stage: 'Gathering information', text: 'Uses plain words, or explains a medical one', source: `${CC}; ${KZ}` },
  /* 6 */ { id: 'neutral', fn: 2, stage: 'Gathering information', text: 'Asks without leading', source: `${CC}; ${KZ}` },
  /* 7 */ { id: 'empathy', fn: 2, stage: 'Building the relationship', text: 'Acknowledges an emotion or worry the patient voices', source: `${CC}; ${KZ}` },
  /* 8 */ { id: 'ice', fn: 2, stage: 'Gathering information', text: 'Asks what the patient thinks or fears is going on', source: `${CC}; ${KZ}` },
  /* 9, new */ { id: 'signpost', fn: 2, stage: 'Giving it structure', text: 'Says when the topic changes', source: `${CC}; ${KZ}` },
  /* 10 */ { id: 'summary', fn: 2, stage: 'Giving it structure', text: 'Sums up and checks it back', source: `${CC}; ${KZ}` },
  /* 11 */ { id: 'closing', fn: 2, stage: 'Closing', text: 'Closes: anything else, and what happens next', source: `${CC}; ${KZ}` },
  /* 12 (built as "follows up answers") */ { id: 'followup', fn: 3, stage: 'Gathering information', text: 'Follows up a positive answer before moving on', source: EPA1 },
  /* 13 (built as "logical order"; repeats now count only in Staying focused) */ { id: 'order', fn: 1, stage: 'Giving it structure', text: 'Keeps related questions together', source: EPA1 },
  /* 14, new */ { id: 'redflag', fn: 3, stage: 'Gathering information', text: 'Asks about a serious cause that needs ruling out', source: `${EPA1}; AFMC EPA 1` },
]
export const AREAS: Area[] = ['Presenting complaint', 'The current illness', 'Past history', 'Medicines', 'Social history', 'Warning signs']
export const STAGES: Stage[] = ['Starting the conversation', 'Gathering information', 'Giving it structure', 'Building the relationship', 'Closing']

const T = (n: number, q: string, a: string, ...tags: TurnTag[]): Turn => ({ n, q, a, tags })

const DONNA: HistoryReview = {
  patient: 'donna-williams',
  transcript: 'real',
  takeaway: 'You established the pain, fever and swelling. Her medicines, alcohol intake and any bleeding were not asked about, and in cirrhosis each of these changes the plan.',
  turns: [
    T(1, 'Hi, I’m Sam, one of the doctors. Is it okay if I ask you some questions about what’s going on today?', 'Yes, that’s okay.', 'good'),
    T(2, 'Can you confirm your name and age for me?', 'My name is Donna Williams, and I am 41 years old.', 'relevant'),
    T(3, 'What brings you in today?', 'I have belly pain, a high fever with chills, and I’m feeling bloated.', 'required'),
    T(4, 'When did the pain start?', 'The pain started gradually three days ago.', 'required'),
    T(5, 'Did it come on suddenly or gradually?', 'It came on gradually.', 'required'),
    T(6, 'Where exactly is the pain, and has it moved?', 'The pain is throughout my whole belly, and it hasn’t moved.', 'required', 'several'),
    T(7, 'Can you describe what the pain feels like?', 'It feels like a gnawing pain.', 'required'),
    T(8, 'On a scale of 1 to 10, how bad is it right now?', 'It’s about a 5.', 'required'),
    T(9, 'Does anything make it better or worse?', 'Resting and not moving makes it slightly better, but moving around makes it worse.', 'relevant'),
    T(10, 'When did the fever start, and have you had chills or shaking?', 'The fever started around the same time as the pain, three days ago, and yes, I have chills.', 'required', 'several'),
    T(11, 'Have you noticed your belly getting bigger or more swollen?', 'Yes, the swelling has gotten worse over the past three days.', 'required'),
    T(12, 'Have you had any nausea or vomiting?', 'Yes, I’ve been feeling nauseous.', 'relevant'),
    T(13, 'Have your bowel movements changed at all?', 'I haven’t had a bowel movement since yesterday.', 'relevant'),
    T(14, 'That sounds really uncomfortable. I’m sorry you’re dealing with this.', 'Thank you. I appreciate that.', 'good'),
    T(15, 'You haven’t been drinking too much, have you?', 'I usually drink around 4 cups of water a day.', 'required', 'leading', 'unanswered'),
    T(16, 'Any haematemesis or melaena?', 'I don’t know what that means.', 'required', 'jargon', 'unanswered'),
    T(17, 'Do you have jaundice, pruritus, or confusion?', 'Yes, my skin and eyes look yellowish, but I don’t have itching or confusion.', 'required', 'several', 'jargon'),
    T(18, 'Do you have any medical conditions you’ve been diagnosed with before?', 'Yes, I have liver cirrhosis caused by hepatitis C.', 'required'),
    T(19, 'Are you allergic to any medications?', 'No, I don’t have any allergies to medications.', 'relevant'),
    T(20, 'Have you ever had surgery?', 'No, I haven’t had surgery.', 'relevant'),
    T(21, 'Does anyone in your family have liver or bowel problems?', 'No, my family members are healthy.', 'relevant'),
    T(22, 'Do you smoke?', 'I don’t currently smoke. I used to smoke in the past.', 'relevant'),
    T(23, 'Do you have any problems with your eyesight?', 'No, I don’t have problems with my eyes.', 'notNeeded'),
    T(24, 'Have you had any issues with your hearing?', 'No, I don’t have problems with my ears.', 'notNeeded'),
    T(25, 'Do you play any sports?', 'I don’t exercise or play any sports.', 'notNeeded'),
    T(26, 'Have you been to the dentist recently?', 'I can’t remember the last time I went to the dentist.', 'notNeeded'),
    T(27, 'Do you have any pets at home?', 'No, I don’t have any pets at home.', 'notNeeded'),
    T(28, 'So when exactly did this pain begin?', 'The pain began three days ago.', 'repeat'),
    T(29, 'So to sum up: you’ve had belly pain and a high fever since 3 days ago. Is that right?', 'Yes, that’s right.', 'good'),
    T(30, 'Is there anything else you’re worried about that we haven’t covered?', 'No, I think we’ve covered everything.', 'good'),
  ],
  key: [
    { area: 'Presenting complaint', text: 'Why she’s come in', got: 'got', turns: [3], note: 'An open start: pain, fever with chills, bloating.' },
    { area: 'The current illness', text: 'When the pain started', got: 'got', turns: [4], note: 'Three days ago.' },
    { area: 'The current illness', text: 'How it started', got: 'got', turns: [5], note: 'Gradually.' },
    { area: 'The current illness', text: 'Where the pain is', got: 'got', turns: [6], note: 'The whole abdomen: generalised pain points to the peritoneum.' },
    { area: 'The current illness', text: 'What the pain feels like', got: 'got', turns: [7], note: 'Gnawing.' },
    { area: 'The current illness', text: 'How bad it is', got: 'got', turns: [8], note: '5 out of 10.' },
    { area: 'The current illness', text: 'Fever and chills', got: 'got', turns: [10], note: 'Fever for three days, with chills: infection until proven otherwise.' },
    { area: 'The current illness', text: 'Whether her abdomen is distending', got: 'got', turns: [11], note: 'Worse over three days: ascites, the fluid that can become infected.' },
    { area: 'Past history', text: 'Known liver disease', got: 'got', turns: [18], note: 'Cirrhosis from hepatitis C. This turns fever and belly pain into a red flag.' },
    { area: 'Past history', text: 'Fluid drained before, or a past abdominal infection', got: 'missed', turns: [], note: 'A past episode of peritonitis raises the chance this is another, and changes her antibiotics.' },
    { area: 'Medicines', text: 'Her current medicines', got: 'missed', turns: [], note: 'Water pills, beta-blockers, acid reducers and antibiotics all change the plan in cirrhosis. Ask every patient.' },
    { area: 'Social history', text: 'How much alcohol she drinks', got: 'unclear', turns: [15], note: 'You asked, but as a leading question, and she answered about water. You still don’t know.' },
    { area: 'Warning signs', text: 'Vomiting blood or black stools', got: 'unclear', turns: [16], note: 'She didn’t know the words, and the question wasn’t asked again. Bleeding in cirrhosis is an emergency.' },
    { area: 'Warning signs', text: 'Confusion or drowsiness', got: 'got', turns: [17], note: 'No confusion. Asked inside a three-part question, so check it on its own next time.' },
    { area: 'Warning signs', text: 'Yellow skin or eyes', got: 'got', turns: [17], note: 'Yes, she’s yellow. That deserved a follow-up: since when, and getting worse?' },
  ],
  checks: [
    { id: 'introduce', met: true, turns: [1], note: '“Hi, I’m Sam, one of the doctors.”' },
    { id: 'consent', met: true, turns: [1], note: 'You asked if it was okay to ask about what’s going on.' },
    { id: 'open', met: true, turns: [3], note: '“What brings you in today?” let her tell it.' },
    { id: 'cone', met: true, turns: [3, 4], note: 'Open first, then the details of the pain.' },
    { id: 'one', met: false, turns: [6, 10, 17], note: 'Three questions asked two or three things at once. At 17 she answered all three, but a patient often answers only the last.' },
    { id: 'plain', met: false, turns: [16, 17], note: '“Haematemesis or melaena” and “pruritus” are medical words. Try “Have you vomited blood, or had black, sticky stools?”' },
    { id: 'neutral', met: false, turns: [15], note: '“You haven’t been drinking too much, have you?” expects a no and can feel like a judgement. Try “How much alcohol do you drink in a week?”' },
    { id: 'followup', met: false, turns: [15, 16, 17], note: 'She answered about water, didn’t understand 16, and said she’s yellow. None of the three was followed up.' },
    { id: 'ice', met: false, turns: [30], note: 'You asked about worries only at the very end. Ask what she thinks is going on, and what she’s hoping for, earlier.' },
    { id: 'summary', met: true, turns: [29], note: 'You checked her story back with her.' },
    { id: 'order', met: false, turns: [15, 18, 28], note: 'Alcohol came in the middle of her symptoms, her past history after the warning signs, and you went back to when the pain began at the very end.' },
    { id: 'signpost', met: false, turns: [15, 18, 23], note: 'You moved from her symptoms to alcohol, her past history and her senses without saying so.' },
    { id: 'redflag', met: true, turns: [16, 17], note: 'You asked about bleeding and confusion, the complications that can’t wait. The words were the problem (plain words).' },
    { id: 'empathy', met: true, turns: [14], note: '“That sounds really uncomfortable. I’m sorry you’re dealing with this.”' },
    { id: 'closing', met: true, turns: [30], note: 'You checked for anything else before finishing.' },
  ],
  coach: {
    read: 'You took a clear history of the presenting complaint. To complete it, ask about her medicines, alcohol intake and any bleeding, because in cirrhosis each of these changes the plan.',
    well: [
      { text: 'You opened with an open question and let her tell her story, so you heard the pain, fever and swelling in her words.', at: [3] },
      { text: 'You acknowledged how she felt, and summed up to check you’d understood.', at: [14, 29] },
    ],
    change: [
      { add: true, text: 'You never asked what she takes.', at: [], areas: ['Medicines'],
        why: 'In cirrhosis, water pills, beta-blockers and acid reducers all change the plan, and an antibiotic she already takes points to a past infection.',
        do: 'Ask “What medicines are you taking at the moment, including any you buy yourself?”' },
      { text: 'You did well to consider bleeding. The question used a term she did not recognise, and it was not rephrased.', at: [16],
        why: 'So you still don’t know if she’s bleeding. In cirrhosis that’s an emergency.',
        do: 'Use plain words, and ask again when she doesn’t understand: “Have you vomited any blood, or had black, sticky stools?”' },
      { text: 'Your alcohol question invited a “no”, and she answered about water.', at: [15],
        why: 'Her drinking is still unknown, and in cirrhosis it changes the plan.',
        do: 'Ask without suggesting the answer: “How much alcohol do you drink in a usual week?”' },
    ],
    next: 'Let your questions follow your thinking: in cirrhosis, medicines, alcohol, bleeding and confusion, in plain words, and follow up what you hear.',
  },
}

const REVIEWS: Partial<Record<PatientId, HistoryReview>> = { 'donna-williams': DONNA }
export const historyReviewFor = (id: PatientId): HistoryReview | null => REVIEWS[id] ?? null

/** The fixed formula. 60 for what you found out (50 for the required items obtained, 10 for areas fully covered),
 *  30 for the communication checklist, 10 for staying focused (minus 1 per question that wasn't needed or repeated). */
export function scoreHistory(r: HistoryReview) {
  const got = r.key.filter((k) => k.got === 'got').length
  const areas = AREAS.filter((a) => r.key.some((k) => k.area === a))
  const full = areas.filter((a) => r.key.filter((k) => k.area === a).every((k) => k.got === 'got')).length
  const found = Math.round((50 * got) / r.key.length + (10 * full) / areas.length)
  // 16 Nov (21 §5): 30 × met ÷ applicable. A check that can't apply leaves the count.
  const applicable = r.checks.filter((c) => !c.na)
  const met = applicable.filter((c) => c.met).length
  const asked = applicable.length ? Math.round((30 * met) / applicable.length) : 30
  const unhelpful = r.turns.filter((t) => t.tags.includes('notNeeded') || t.tags.includes('repeat'))
  const focus = Math.max(0, 10 - unhelpful.length)
  return {
    total: found + asked + focus,
    parts: [
      { id: 'found', label: 'What you found out', got: found, of: 60, detail: `${got} of ${r.key.length} required items` },
      { id: 'asked', label: 'How you asked', got: asked, of: 30, detail: `${met} of ${applicable.length} checklist items` },
      { id: 'focus', label: 'Staying focused', got: focus, of: 10, detail: unhelpful.length ? `${unhelpful.length} questions didn’t help` : 'Every question helped' },
    ],
    unhelpful,
    // 16 Nov: what the learner can see on the History tab: the case's items not found out ("What you didn't find
    // out"). The communication checks still count in the score, but aren't listed, so they aren't counted here.
    toFix: r.key.filter((k) => k.got !== 'got').length,
  }
}
