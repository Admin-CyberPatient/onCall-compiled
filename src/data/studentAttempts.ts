// Real student attempts (17 Nov, Samyak: "can i give you student data for cases that they have done before and you can
// use the skill to fill the debrief page accordingly… only use the skill since we are going to use this for all the
// cases"). Each one is a CyberPatient case feedback report (Ideation/Raw Files/Student attempts) cross-referenced with
// its case JSON (Ideation/Raw Files/cases json), with the professor's feedback written to the oncall-professor-feedback
// skill (21 §3–5). A patient with an attempt here shows it as its debrief, in place of the stand-in.
//
// How each part was made:
// - Breakdown: the learner's selections, marked as the report marks them, against the case's answer key. Names the case
//   JSON gives only as ids were resolved from other case files (exams: Adha Hunt's catalogue and Steven Lampard's
//   labels) or from Samyak's screenshots of the case editor (the 4 recommendations, Colorectal cancer).
// - History taking: the recorded conversation scored with 21 §5 (scoreHistory), as Donna's is. The simulation gave 100.
// - The four other scores: the mean of the report's component scores in each competency (agreed competency map:
//   Emergent care, Differential, Lab tests, Working diagnosis → Decision making; Hospital office management,
//   Recommendations, Follow up → Management; Medications, Home orders → Treatment).
// - Documentation: the report's chart was empty (no chief complaint, history or discharge notes), so it scores 0
//   (Samyak, 17 Nov: "if they had nothing in the chart we should score them as 0"). The Breakdown compares each empty
//   field with a model answer: a DRAFT gold standard written from the case file, awaiting a doctor.
// Team notes per point (not shown to learners) are in the comments: [src] what it rests on, [flag] for a doctor.
import type { CaseBreakdown, BItem } from './breakdowns'
import type { HistoryReview } from './historyReview'
import { rowRef, type Professor } from './professor'
import { chartReview, el, type DocReview, type Field, type ItemDef } from './documentation'
import type { PatientId } from '../types'

export interface StudentAttempt {
  patient: PatientId
  /** The report's date (yyyy-mm-dd) and total time. */
  date: string
  time: string
  /** The report's own total, for reference (OnCall's overall is the mean of its six competencies). */
  reportTotal: number
  happened: string
  /** Physical exam, Decision making, Management, Treatment (History and Documentation come from their reviews). */
  scores: { ex: number; dm: number; mg: number; tx: number }
  review: HistoryReview
  doc: DocReview
  breakdown: CaseBreakdown
  professor: Professor
  /** The Coached debrief (17 Nov): the same points written as hints, so nothing on the page names a correct answer the
   *  learner didn't choose. Replaces the professor, History's feedback and the takeaways when the version is Coached. */
  coached?: Coached
}

/** 17 Nov (Samyak: "we saw users cheating since we provide them with the full answer sheet… they will never see the
 *  full answer sheet… provide them with hints as to what the answer could be without giving them the direct answer").
 *  Same shape and the same Breakdown rows as the full feedback; only the words change. */
export interface Coached {
  professor: Professor
  hxCoach: HistoryReview['coach']
  /** One per competency, in Breakdown order (hx, ex, dm, mg, tx). */
  takeaways: string[]
}

const done = (text: string, tag?: string): BItem => ({ text, mark: 'done', tag })
const missed = (text: string, tag = 'In the answer key', note?: string): BItem => ({ text, mark: 'missed', tag, note })
const extra = (text: string, note?: string): BItem => ({ text, mark: 'extra', tag: 'Not in the answer key', note })
/** Advice the learner chose or wrote that isn't in the answer key but makes sense for this patient: agreed with, not scored. */
const fair = (text: string, note?: string): BItem => ({ text, mark: 'extra', tag: 'Not in the answer key', note, fair: true })
const g = (title: string, items: BItem[]) => ({ title, items })
const T = (n: number, q: string, a: string, ...tags: HistoryReview['turns'][number]['tags']) => ({ n, q, a, tags })

/* ---------- Shadi Maha · Medication-related constipation · report of 17 Nov 2026 ---------- */
// Breakdown rows the professor points at.
const S = {
  vit: ['Pulse', 'Blood pressure', 'Respiratory rate', 'Temperature', 'Weight', 'Oxygen saturation'],
  belly: ['Superficial palpation', 'Deep palpation', 'Percussion', 'Auscultation'], organs: ['Liver palpation', 'Spleen palpation'],
  dre: 'Digital rectal examination',
  ddxHypo: 'Hypothyroidism', ddxMed: 'Medication-related constipation', ddxCrc: 'Colorectal cancer', ddxUti: 'UTI',
  labs: ['CBC and differential', 'Thyroid function tests', 'Glucose panel', 'Stool analysis', 'Urine biochemistry', 'Chest X-ray', 'Abdominal X-ray'],
  home: 'Send home', fu: 'Primary care provider in 2 weeks',
  recKey: ['Dietary modification', 'High-fibre diet', 'Increase physical activity', 'Weight reduction'],
  recFluid: 'Increase fluids to more than 2 litres a day', recHydr: 'Adequate hydration',
  recStop: 'Stop taking current medications', recChange: 'Change your current medications',
  losartan: 'Losartan 25 mg twice a day', metro: 'Metronidazole 500 mg twice a day', ors: 'Oral rehydration solution, as needed',
  act: 'Activity: as tolerated', diet: 'Diet: as tolerated, no restriction', fibreDiet: 'Diet: high-fibre',
}

const SHADI_REVIEW: HistoryReview = {
  patient: 'shadi-maha',
  transcript: 'real',
  takeaway: 'You found that her constipation started with the diltiazem. You didn’t ask its dose or how often she takes it, how the constipation started, or whether she strains.',
  // The learner's own words, as the report recorded them, with speech-to-text slips fixed ("Delta", "Tyson" and
// "lithium" are diltiazem; "scholar" is colour; "the exam" is it) and punctuation added.
  turns: [
    T(1, 'Hi my name is Jen and I’ll be your nurse. I understand that you’ve been having some difficulty with your bowel movements. Could you tell me more about what’s been happening?', 'I’ve been constipated for about a week. My bowel movements are hard, and I only go about twice a week. It’s painful, and I sometimes feel like I haven’t fully emptied my bowels.', 'required', 'good'),
    T(2, 'That sounds uncomfortable. When you say constipated, what has it been like for you? Are you having fewer bowel movements than usual, or are they difficult to pass?', 'I’m having fewer bowel movements than usual, and it’s really difficult to pass them.', 'required'),
    T(3, 'I see. What is your normal bowel pattern?', 'My normal bowel pattern is mostly regular, but now I’m only going about twice a week.', 'required'),
    T(4, 'And when was your last bowel movement?', 'My last bowel movement was two or three days ago.', 'required'),
    T(5, 'Have you noticed any blood in your stool, or any change in its colour?', 'No, I haven’t noticed any blood in my stool, and there hasn’t been any change in its color.', 'relevant', 'several'),
    T(6, 'Have you had any abdominal pain, cramping or bloating?', 'I have cramps with my bowel movements, but I don’t have abdominal pain or bloating right now.', 'relevant', 'several'),
    T(7, 'All right. And have you had any nausea, vomiting, fever or loss of appetite?', 'I haven’t had any nausea, vomiting, or fever. My appetite has decreased a bit, maybe because it takes so long to go to the bathroom.', 'relevant', 'several'),
    T(8, 'Thank you for telling me. I’d also like to ask about some things that can affect bowel movements. What does your usual diet look like? Do you eat foods that are high in fibre, such as fruit, vegetables or whole grains?', 'I don’t have any specific food intolerances, but I might not eat enough fiber. I can’t remember my usual diet in detail.', 'relevant', 'good'),
    T(9, 'All right, and how much fluid would you say you drink in a day?', 'I usually drink around 4 cups of water a day.', 'relevant'),
    T(10, 'And how active have you been recently? Has there been any change in your usual physical activity?', 'I haven’t been very active lately, and there hasn’t been much change in my physical activity.', 'relevant'),
    T(11, 'All right, that’s helpful to know. Have you started taking any new medication, vitamin supplements or over-the-counter medicines recently?', 'Yes, I just started taking Diltiazem two weeks ago.', 'required', 'good'),
    T(12, 'Thank you for mentioning that. How long have you been taking it, and what are you taking it for?', 'I’ve been taking Metoprolol for three years and Diltiazem for high blood pressure for the last two weeks.', 'required'),
    T(13, 'I see. Have you noticed that the constipation started or became worse after you began taking it?', 'Yes, the constipation started around the same time I began taking Diltiazem, and it seems to be getting worse.', 'relevant', 'good'),
    T(14, 'Thank you, that’s important information, because constipation can occur as a side effect of diltiazem. However, you shouldn’t stop taking it on your own. We can discuss your symptoms with your healthcare provider and see whether any changes are needed. Before we finish, let me summarise what you’ve told me. You normally have a bowel movement once a day, but for the past week you’ve been having fewer and your stools have been hard. Your last bowel movement was about three days ago. You’ve also had some bloating and mild abdominal discomfort, but no vomiting, fever or blood in your stool. You’ve been drinking less water, eating fewer high-fibre foods and being less active. You’re also taking the diltiazem, which may be contributing to your constipation. Did I get everything right, or is there anything you’d like to add?', 'You got most of it right, but I want to clarify that I’ve been having cramps with my bowel movements, and I haven’t noticed any bloating or abdominal discomfort right now.', 'good'),
    T(15, 'Thank you for clarifying that. Based on what you’ve told me, several things may be contributing to your constipation. We can discuss ways to increase your fibre and fluid intake and gradually increase your physical activity. We can also review the diltiazem with the healthcare provider before making any changes to your medication. Just to make sure I explained everything clearly, could you tell me in your own words what changes you can make at home to help with your constipation?', 'I can try to drink more water, eat more fiber-rich foods, and be more active.', 'good'),
    T(16, 'Exactly. If your symptoms get worse, particularly severe abdominal pain, persistent vomiting, a lot of swelling or blood in your stool, you should get medical attention promptly. What questions or concerns do you have for me before we finish?', 'I don’t have any questions or concerns right now. Thank you for your help.', 'good'),
    T(17, 'Of course. We’ll follow up to see whether your symptoms are improving and discuss the next steps if needed. Thank you for answering all of my questions. Take care.', 'Thank you! I appreciate your help. Take care!', 'good'),
  ],
  // The case's 13 required items, in its own order. Wording is ours: the case file gives the answers, not the questions.
  key: [
    { area: 'Presenting complaint', text: 'Why she’s come in', got: 'got', turns: [1], note: 'Constipation for about a week.' },
    { area: 'The current illness', text: 'How long it’s been going on', got: 'got', turns: [1], note: 'About a week.' },
    { area: 'The current illness', text: 'How it started', got: 'missed', turns: [], note: 'Gradually. Never asked.' },
    { area: 'The current illness', text: 'Whether she can go when she needs to', got: 'got', turns: [2], note: 'Really difficult to pass.' },
    { area: 'The current illness', text: 'How often she goes', got: 'got', turns: [1, 3], note: 'Twice a week.' },
    { area: 'The current illness', text: 'When she last went', got: 'got', turns: [4], note: 'Two or three days ago.' },
    { area: 'The current illness', text: 'Whether it’s a struggle to go', got: 'got', turns: [2], note: 'Yes.' },
    { area: 'The current illness', text: 'Whether she strains', got: 'missed', turns: [], note: 'A lot of straining. Never asked.' },
    { area: 'The current illness', text: 'Whether she feels she hasn’t emptied', got: 'got', turns: [1], note: 'Sometimes.' },
    { area: 'Medicines', text: 'What she takes', got: 'got', turns: [11, 12], note: 'Metoprolol and diltiazem, for her blood pressure.' },
    { area: 'Medicines', text: 'How long she’s taken each', got: 'got', turns: [12], note: 'Metoprolol for 3 years, diltiazem for 2 weeks.' },
    { area: 'Medicines', text: 'How often she takes them', got: 'missed', turns: [], note: 'Both twice a day. Never asked.' },
    { area: 'Medicines', text: 'The doses', got: 'missed', turns: [], note: 'Metoprolol 47.5 mg, diltiazem 180 mg. Never asked.' },
  ],
  checks: [
    { id: 'introduce', met: true, turns: [1], note: '“Hi my name is Jen and I’ll be your nurse.”' },
    { id: 'consent', met: false, turns: [1], note: 'You went straight into the questions without asking if that was all right.' },
    { id: 'open', met: true, turns: [1], note: '“Could you tell me more about what’s been happening?” She gave you four symptoms in one answer.' },
    { id: 'cone', met: true, turns: [1, 2, 3, 4], note: 'Open first, then the details.' },
    { id: 'one', met: false, turns: [5, 6, 7], note: 'Three questions asked about three or four things at once.' },
    { id: 'plain', met: true, turns: [], note: 'Plain words throughout.' },
    { id: 'neutral', met: true, turns: [13], note: 'You checked the link she’d raised with the diltiazem without telling her the answer.' },
    { id: 'empathy', met: true, turns: [2], note: '“That sounds uncomfortable.”' },
    { id: 'ice', met: false, turns: [], note: 'You never asked what she thought was causing it, or what worried her.' },
    { id: 'signpost', met: true, turns: [8], note: '“I’d also like to ask about some things that can affect bowel movements.”' },
    { id: 'summary', met: true, turns: [14], note: 'You summed up and checked it back. It added things she hadn’t said, and she corrected you.' },
    { id: 'closing', met: true, turns: [16, 17], note: 'You asked for questions and said what happens next.' },
    { id: 'followup', met: true, turns: [11, 12, 13], note: 'When she mentioned the diltiazem, you stayed on it.' },
    { id: 'order', met: true, turns: [1, 8, 11], note: 'Her symptoms, then what affects them, then her medicines.' },
    { id: 'redflag', met: true, turns: [5, 7], note: 'You asked about blood in the stool, vomiting and fever.' },
  ],
  // [src] well 1: checks followup (11–13); well 2: open (1). change 1: key items "How often", "The doses";
  // change 2: check summary (14); change 3: key items "How it started", "Whether she strains". [flag] change 3's why.
  coach: {
    read: 'You identified the likely cause: the constipation began after she started diltiazem two weeks ago. Four required questions were not asked, two of them about that medicine.',
    well: [
      { text: 'When she mentioned the diltiazem, you stayed on it: how long, what for, and whether the constipation started with it. That’s how you found the cause.', at: [11, 12, 13] },
      { text: 'You opened with an open question, so she gave you the hard stools, how often she goes and the feeling of not emptying in one answer.', at: [1] },
    ],
    change: [
      { add: true, text: 'You found the diltiazem but didn’t ask its dose, or how often she takes either medicine.', at: [], areas: ['Medicines'],
        why: 'The dose and timing are what your plan would change, and she takes two blood pressure medicines.',
        do: 'For every medicine she names, ask “What dose do you take, and how many times a day?”' },
      { text: 'Your summary added things she hadn’t said: bloating, discomfort, drinking less, and going once a day before.', at: [14],
        why: 'She corrected you this time. If she hadn’t, your plan would rest on symptoms she doesn’t have.',
        do: 'Sum up only what she told you, then ask “Did I get that right?”' },
      { add: true, text: 'You didn’t ask how the constipation started, or whether she strains.', at: [], areas: ['The current illness'],
        why: 'They’re the questions that describe the constipation itself, and both are on this patient’s list.',
        do: 'Ask “Did it come on suddenly or gradually?” and “Do you have to strain?”' },
    ],
    next: 'When a patient names a medicine, get the whole line: what it is, the dose, how often and since when.',
  },
}

const SHADI_BREAKDOWN: CaseBreakdown = {
  source: 'case',
  comps: [
    { takeaway: SHADI_REVIEW.takeaway, groups: [g('This visit', [])] },
    {
      takeaway: 'No examination: no vital signs, no abdominal examination and no rectal examination.',
      groups: [
        g('Base exams', [...S.vit, ...S.belly].map((t) => missed(t))),
        g('Special exams', [...S.organs, S.dre].map((t) => missed(t))),
      ],
    },
    {
      takeaway: 'No emergency care, the right tests and the right diagnosis. UTI took the place in the differential that colorectal cancer needed.',
      groups: [
        g('Emergent care', [done('Emergent care: not needed', 'Correct')]),
        g('Differential diagnosis', [done(S.ddxHypo, 'Correct'), done(S.ddxMed, 'Correct'), missed(S.ddxCrc), { text: S.ddxUti, mark: 'wrong', tag: 'Incorrect' }]),
        g('Lab tests', S.labs.map((t) => done(t, 'Correct'))),
        g('Working diagnosis', [done(S.ddxMed, 'Correct')]),
      ],
    },
    {
      takeaway: 'Sent home with a review in 2 weeks. The fluid advice and changing her medicine make sense, stopping all her medicines is unsafe, and the answer key’s four pieces of advice were missing.',
      groups: [
        g('Hospital or office management', [done(S.home, 'Correct')]),
        g('Recommendations', [
          ...S.recKey.map((t) => missed(t)),
          fair(S.recFluid), fair(S.recHydr),
          { ...extra(S.recStop), unsafe: true },
          fair(S.recChange),
        ]),
        g('Follow-up', [done(S.fu, 'Correct')]),
      ],
    },
    {
      takeaway: 'No replacement for the diltiazem. Metronidazole and rehydration solution were prescribed instead.',
      groups: [
        g('Medications', [
          { ...missed(S.losartan), note: 'Accepted in its place: enalapril, lisinopril, ramipril, valsartan or captopril.' },
          extra(S.metro), extra(S.ors),
        ]),
        g('Home orders', [done(S.act, 'Correct'), done(S.diet, 'Accepted'), { ...missed(S.fibreDiet), unscored: true }]),
      ],
    },
  ],
}

const SHADI_PROFESSOR: Professor = {
  // [src] chain: hx check followup; ex all rows missed; dm Colorectal cancer missed; tx Losartan missed + extras;
  // mg "Stop taking current medications". strength: dm tests 7 of 7.
  visit: {
    opening: 'You identified the cause in the history: the constipation began when she started diltiazem two weeks ago. The plan should now act on that finding.',
    chainKind: 'chain',
    chain: [
      { skill: 'hx', text: 'You linked her constipation to the diltiazem she started two weeks ago.' },
      { skill: 'ex', text: 'You didn’t examine her, so nothing checked her blood pressure or her abdomen.' },
      { skill: 'dm', text: 'You named the right diagnosis, but left bowel cancer off the list at 51.' },
      { skill: 'tx', text: 'Nothing replaced the diltiazem. She went home with an antibiotic and rehydration salts instead.' },
      { skill: 'mg', text: 'The advice told her to stop all her medicines, not just the new one.' },
      { skill: 'doc', text: 'And the chart was left empty, so none of it is written down for whoever sees her next.' },
    ],
    oneThing: 'When the history gives you the cause, make the plan act on it: change that medicine, and say which one.',
    strength: 'Your test selection was well judged. Each of the seven tests was indicated, with nothing unnecessary.',
  },
  skills: {
    // [src] change 1 (needs correction: an empty chart): every item Not written; Accuracy 0 by the empty-chart rule.
    // change 2: items fdx, tx (the diltiazem link and the medicine change are the reasons this visit turned on).
    doc: {
      read: 'The chart was not completed. It has no complaint, history, reasoning or discharge note.',
      well: [],
      change: [
        { activity: 'Documentation', level: 'correction', add: true, text: 'Nothing was written in her chart.', at: ['item:cc', 'item:bg', 'item:hyp', 'item:dis'],
          why: 'The next person who sees Shadi has no record of her symptoms, what you found or what you changed.',
          do: 'Before you finish, write her complaint, what she told you about the diltiazem, and your plan.' },
        { activity: 'Documentation', add: true, text: 'The reason for your diagnosis and treatment isn’t written anywhere.', at: ['item:fdx', 'item:tx'],
          why: 'Your diagnosis rested on one finding: the constipation started with the diltiazem. Until that is written down, nobody can check it.',
          do: 'Write the finding behind each choice: “Constipation since starting diltiazem 2 weeks ago, so medication-related.”' },
      ],
      next: 'A visit isn’t finished until the chart says what you found and why you acted on it.',
    },
    // [src] change 1: all vital-sign and abdomen rows; change 2: rectal examination.
    ex: {
      read: 'No examination was recorded: vital signs, the abdominal examination and the rectal examination were not done.',
      well: [],
      change: [
        { add: true, text: 'You went from the conversation straight to tests, without her vital signs or an examination of her abdomen.', at: [...S.vit, ...S.belly, ...S.organs],
          why: 'She’s on two blood pressure medicines, and any change you make to them starts from today’s reading.',
          do: 'Vital signs first, every visit. Then look, feel, tap and listen over the abdomen before you order anything.' },
        { add: true, text: 'You didn’t do a rectal examination.', at: [S.dre],
          why: 'It finds impacted stool or a mass in the distal bowel.',
          do: 'Offer it, explain why, and have a chaperone with you.' },
      ],
      next: 'Examine before you order: what you find decides which tests you need.',
    },
    // [src] well: the 7 test rows; change: UTI (incorrect) in the place of Colorectal cancer (missed): one swap, as the
    // learner picks exactly three (Samyak, 17 Nov). [flag] the why.
    dm: {
      read: 'You named the right diagnosis and chose the tests this patient needed. The list it came from was missing one cause that matters at her age.',
      well: [{ text: 'Each of your seven tests was indicated, with nothing missing and nothing unnecessary.', at: S.labs, activity: 'Choosing and reading tests' }],
      change: [
        { activity: 'Building a differential', text: 'UTI took the place on your list that colorectal cancer needed.', at: [S.ddxUti, S.ddxCrc],
          why: 'You choose three causes, so each place counts. Nothing in her story points to a UTI, and at 51 with a change in her bowels, cancer stays on the list until something rules it out.',
          do: 'Fill the three places from her story and her age: the likeliest cause, the one to rule out, and the one you can’t afford to miss.' },
      ],
      next: 'Build the list from her story and her age, then test to rule out the dangerous cause.',
    },
    // [src] well: Send home, follow-up; change 1 (needs correction, unsafe row): Stop taking current medications;
    // change 2: the four key recommendations missed and the two fluid ones extra. Case facts: turns 8, 10, 12.
    mg: {
      read: 'Discharge with a review in two weeks was appropriate. The advice needs to be specific to her.',
      well: [{ text: 'You kept her out of hospital and booked her back in two weeks, so someone sees whether she’s getting better.', at: [S.home, S.fu], activity: 'Planning discharge and follow-up' }],
      change: [
        { activity: 'Planning discharge and follow-up', text: 'You told her to stop taking her current medicines.', at: [S.recStop],
          why: 'She takes two for her blood pressure. Stopping both leaves it untreated, and only the new one was the problem.',
          do: 'Name the medicine and the change: “Stop the diltiazem, and start losartan instead.” Never “stop your medicines”.' },
        { activity: 'Planning discharge and follow-up', add: true, text: 'Your fluid advice makes sense, and so does changing her medicine. The answer key also wants advice on what she eats and how active she is.', at: [...S.recKey, S.recFluid, S.recHydr, S.recChange],
          why: 'More fluids help constipation, but she already drinks about 4 cups a day. She told you she doesn’t eat enough fibre and hasn’t been active, and advice on those was missing. “Change your current medications” is the right idea; say which one.',
          do: 'Match each piece of advice to something she told you: more fibre, more activity.' },
      ],
      next: 'Advice comes from the patient’s own story. Tie each piece to something she said.',
    },
    // [src] change 1: Losartan (missed); change 2: Metronidazole, rehydration solution (extra); change 3: high-fibre
    // diet (missed, unscored: the simulation accepted "as tolerated"). Case guide: "Discontinue or adjust the suspected
    // medication"; example medicine losartan 25 mg twice daily.
    tx: {
      read: 'The diltiazem needed replacing. Instead, an antibiotic and rehydration salts were prescribed, neither of which was indicated.',
      well: [],
      change: [
        { add: true, text: 'Nothing replaced the diltiazem. The answer key gives losartan 25 mg twice a day.', at: [S.losartan],
          why: 'The diltiazem is the cause, and her blood pressure still needs treating. Changing it is the treatment.',
          do: 'Stop the medicine causing it and prescribe its replacement in the same step.' },
        { text: 'You prescribed metronidazole, an antibiotic, and rehydration solution. Neither treats what she has.', at: [S.metro, S.ors],
          why: 'She had no fever, no diarrhoea and nothing pointing to an infection. Every extra medicine brings side effects of its own, and a side effect is what brought her in.',
          do: 'Prescribe only for something you’ve found, and say what each medicine is for.' },
        { text: 'You set her diet at home to “No restriction”.', at: [S.fibreDiet, S.diet], unscored: true,
          why: 'She told you she doesn’t eat enough fibre.',
          do: 'Set her diet to high fibre and tell her why.' },
      ],
      next: 'When a medicine is the cause, the treatment is changing the medicine.',
    },
  },
}

/* Shadi's Documentation gold standard: DRAFT, awaiting a doctor (21 §7). Written from her case file and the
   conversation: history, medicines and results are the case's; the exam line names what to record, not findings,
   because the case file holds no exam values. Send-home visit, so no progress notes. [flag] the whole chart. */
const SHADI_CHART: Field[] = [
  { k: 'cc', tab: 'History Taking', name: 'Chief Complaint', model: 'Constipation for a week: hard stools twice a week with a feeling of not emptying, since starting diltiazem 2 weeks ago.' },
  { k: 'sum', tab: 'History Taking', name: 'Summary', model: 'Came on gradually. Hard stools, straining and a feeling of not emptying; last went 2 to 3 days ago. Cramps with each bowel movement; no blood, no change in colour, no vomiting or fever. Started diltiazem 180 mg twice a day for blood pressure 2 weeks ago; on metoprolol 47.5 mg twice a day for 3 years. Low fibre, about 4 cups of water a day, not very active.' },
  { k: 'hyp', tab: 'History Taking', name: 'Hypotheses', model: '1. Medication-related constipation: it started with the diltiazem. 2. Hypothyroidism: slowed bowels in middle age. 3. Colorectal cancer: a change in bowel habit at her age, kept on the list until ruled out.' },
  { k: 'pes', tab: 'Physical Exam', name: 'Summary', model: 'Vital signs, blood pressure first, before changing her blood pressure medicine. Abdomen: look, listen, tap and feel, liver and spleen, for distension, masses or tenderness. Rectal examination for hard stool or a mass.' },
  { k: 'pe', tab: 'Physical Exam', name: 'Emergent Care Rationale', model: 'No emergent care needed.', given: ['Physical Exam: your exam summary', 'Emergent Care: No'] },
  { k: 'ddx', tab: 'Provisional Diagnosis', name: 'Rationale', model: 'Medication-related constipation leads: it began with the diltiazem. Hypothyroidism: thyroid tests to rule out. Colorectal cancer: no blood and no weight loss reported, but at her age a change in the bowels needs ruling out.', given: ['Hypothyroidism', 'Medication-related constipation', 'Colorectal cancer'] },
  { k: 'lab', tab: 'Lab Tests', name: 'Supports, Rejects and Rationale', model: 'Rejects hypothyroidism: TSH 3, normal thyroid tests. Rejects bleeding and anaemia: haemoglobin 130 and a negative stool blood test. Rejects diabetes: HbA1c 5.2. Nothing points away from the diltiazem.', given: ['Each test with its Results: CBC and differential, thyroid function, glucose panel, stool analysis, chest and abdominal X-rays, urine biochemistry'] },
  { k: 'fdx', tab: 'Final Diagnosis', name: 'Rationale', model: 'Medication-related constipation: it started with the diltiazem 2 weeks ago, and thyroid tests and the stool blood test are normal.', given: ['Working Diagnosis: medication-related constipation'] },
  { k: 'mgmt', tab: 'Management Decisions', name: 'Rationale', model: 'Home: stable, with no warning signs. Review with her primary care provider in 2 weeks to see whether the bowels settle after the change.', given: ['Hospital Office Management: send home'] },
  { k: 'dec', tab: 'Decisions', name: 'Rationale', model: 'Stop the diltiazem, the likely cause, and start losartan 25 mg twice a day so her blood pressure stays treated. Keep the metoprolol. High-fibre diet and more activity, as she eats little fibre and isn’t active.', given: ['Medications: losartan 25 mg twice a day', 'Home Orders: high-fibre diet, activity'] },
  { k: 'dis', tab: 'Discharge Notes', name: 'Discharge Summary', model: 'Medication-related constipation from diltiazem. Diltiazem stopped; losartan 25 mg twice a day started; metoprolol continued. More fibre, more fluids and more activity. Primary care in 2 weeks. Come back sooner for blood in the stool, severe abdominal pain, vomiting or a swollen belly.' },
]
const SHADI_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Constipation for a week', /constipat/i), el('cc', 'Hard stools, twice a week', /hard|twice/i), el('cc', 'Feeling of not emptying', /empty/i), el('sum', 'Straining', /strain/i)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'Diltiazem started 2 weeks ago', /diltiazem/i), el('sum', 'Metoprolol for 3 years', /metoprolol/i), el('sum', 'Fibre, fluids and activity', /fibre|fiber|water|active/i), el('sum', 'No blood, vomiting or fever', /blood|vomit|fever/i)] },
  { id: 'hyp', name: 'Hypotheses', fields: ['hyp'], kind: 'coverage', elements: [
    el('hyp', 'Medication-related', /medic|diltiazem/i), el('hyp', 'Hypothyroidism', /thyroid/i), el('hyp', 'Colorectal cancer kept in', /cancer|colorectal/i)] },
  { id: 'exam', name: 'Exam findings and why emergent care', fields: ['pes', 'pe'], kind: 'reasons', elements: [
    el('pe', 'Blood pressure', /blood pressure/i), el('pe', 'Abdominal findings', /abdomen|belly/i), el('pe', 'Rectal examination', /rectal/i)] },
  { id: 'ddx', name: 'Reasons for the differential', fields: ['ddx'], kind: 'reasons', elements: [
    el('ddx', 'Why medication leads: timing with diltiazem', /diltiazem/i), el('ddx', 'How hypothyroidism is ruled out', /thyroid/i), el('ddx', 'Why cancer stays on the list', /cancer|age/i)] },
  { id: 'lab', name: 'What the results support or reject', fields: ['lab'], kind: 'reasons', elements: [
    el('lab', 'Normal thyroid tests', /TSH|thyroid/i), el('lab', 'Negative stool blood test', /stool|FOBT/i), el('lab', 'Normal blood count', /haemoglobin|hemoglobin|CBC/i)] },
  { id: 'fdx', name: 'Why this working diagnosis', fields: ['fdx'], kind: 'reasons', elements: [
    el('fdx', 'Started with the diltiazem', /diltiazem/i), el('fdx', 'Other causes ruled out', /normal|negative/i)] },
  { id: 'mgmt', name: 'Why this management plan', fields: ['mgmt'], kind: 'reasons', elements: [
    el('mgmt', 'Why home', /home|stable/i), el('mgmt', 'Why review in 2 weeks', /2 weeks|two weeks/i)] },
  { id: 'tx', name: 'Why this treatment', fields: ['dec'], kind: 'reasons', elements: [
    el('dec', 'Diltiazem stopped as the cause', /stop/i), el('dec', 'A replacement for her blood pressure', /losartan|blood pressure/i), el('dec', 'Fibre and activity from her history', /fibre|fiber|activ/i)] },
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis', /constipation/i), el('dis', 'Medicine change', /losartan|diltiazem/i), el('dis', 'Follow-up in 2 weeks', /2 weeks|two weeks/i), el('dis', 'When to come back', /come back|return/i)] },
]

/* Shadi in hint mode (Coached debrief). Each point rests on the same rows as SHADI_PROFESSOR; the words say what was
   wrong and where to look, never the answer she didn't choose (no losartan, no colorectal cancer, no rectal exam, no
   fibre advice by name). Hints point at what the learner already has: her age, her symptoms, her own answers. */
const SHADI_COACHED: Coached = {
  takeaways: [
    'You found that her constipation started with the diltiazem. Not asked: the dose of each medicine, how often she takes them, how the constipation started, and whether she strains.',
    'No examination was done: her vital signs, the abdominal examination and the rectal examination were all needed.',
    'No emergency care, the right tests and the right diagnosis. One place in your differential went to a cause that doesn’t fit.',
    'Sent home with a review in 2 weeks. Three of your pieces of advice make sense and one is unsafe. The advice this patient needed most was missing.',
    'Nothing replaced the diltiazem: the answer key gives losartan 25 mg twice a day. Metronidazole and rehydration solution were prescribed instead.',
  ],
  hxCoach: {
    read: SHADI_REVIEW.coach.read,
    well: SHADI_REVIEW.coach.well,
    // 19 Nov: History names what wasn't asked (Samyak: "we tell them what to ask").
    change: SHADI_REVIEW.coach.change,
    next: SHADI_REVIEW.coach.next,
  },
  professor: {
    visit: {
      opening: 'You identified the cause in the history: the constipation began with a new medicine. The plan should now act on that finding.',
      chainKind: 'chain',
      chain: [
        { skill: 'hx', text: 'You linked her constipation to the diltiazem she started two weeks ago.' },
        { skill: 'ex', text: 'You didn’t examine her before ordering tests.' },
        { skill: 'dm', text: 'You named the right diagnosis, but your list missed a cause that has to be ruled out at her age.' },
        { skill: 'tx', text: 'Nothing treated the cause. She went home with an antibiotic and rehydration salts instead.' },
        { skill: 'mg', text: 'The advice told her to stop all her medicines, not just the one causing the problem.' },
        { skill: 'doc', text: 'And the chart was left empty, so none of it is written down for whoever sees her next.' },
      ],
      oneThing: 'When the history gives you the cause, make the plan act on it: change that one medicine, and keep what it was treating covered.',
      strength: SHADI_PROFESSOR.visit.strength,
    },
    skills: {
      doc: {
        read: SHADI_PROFESSOR.skills.doc!.read,
        well: [],
        change: [
          SHADI_PROFESSOR.skills.doc!.change[0],
          { activity: 'Documentation', add: true, text: 'The reason for your diagnosis and treatment isn’t written anywhere.', at: ['item:fdx', 'item:tx'],
            why: 'Your diagnosis rested on one thing she told you. Until that is written down, nobody can check it.',
            do: 'For each choice, write the finding that made you choose it, in one line.' },
        ],
        next: SHADI_PROFESSOR.skills.doc!.next,
      },
      // 19 Nov: the exam names what wasn't done.
      ex: SHADI_PROFESSOR.skills.ex!,
      dm: {
        read: 'You named the right diagnosis and chose the tests this patient needed. The list it came from was missing a cause that matters at her age.',
        well: [{ text: 'Every test you chose was one this patient needed, with nothing extra.', at: S.labs, activity: 'Choosing and reading tests' },
          // 17 Nov (Samyak: "you have a note for tests but not for working diagnosis?"): the habit behind the right diagnosis.
          { text: 'You tied the diagnosis to when it started: the constipation began with the new medicine.', at: [rowRef('Working diagnosis', S.ddxMed)], activity: 'Building a differential' }],
        change: [
          { activity: 'Building a differential', text: 'UTI took one of your three places, and nothing in her story points to it.', at: [S.ddxUti, S.ddxCrc],
            why: 'A UTI shows in the bladder: burning when she passes urine, going more often, fever, or suprapubic or flank pain. She came in with hard stools and a feeling of not emptying her bowels, and none of those. You choose three causes, so that place was taken from one that fits, and one that has to be ruled out at her age was left off.',
            do: 'For each of your three, name the finding that put it there. Where you can’t, ask what the most serious thing this could be at her age is, and give it that place.' },
        ],
        next: 'Build the list from her story and her age, then test to rule out the dangerous cause.',
      },
      mg: {
        read: 'Discharge with a review in two weeks was appropriate. The advice needs to be specific to her.',
        well: SHADI_PROFESSOR.skills.mg!.well,
        change: [
          { activity: 'Planning discharge and follow-up', text: 'You told her to stop taking all her current medicines.', at: [S.recStop],
            why: 'She takes two for her blood pressure. Stopping both leaves it untreated, and only one of them was the problem.',
            do: 'Name the one medicine you’re changing, and say what keeps her blood pressure treated. Never “stop your medicines”.' },
          { activity: 'Planning discharge and follow-up', add: true, text: 'Your fluid advice makes sense, and changing her medicine is the right idea. The advice this patient needed most is still missing.', at: [...S.recKey, S.recFluid, S.recHydr, S.recChange],
            why: 'More fluids help constipation, but she already drinks about 4 cups of water a day, so it isn’t what she told you was missing. “Change your current medications” needs to say which one, and to what. The advice that fits her is in what she told you about her day.',
            do: 'Go back to what she told you about her diet and how active she is (History taking, questions 8 and 10). Each piece of advice should answer something she said there.' },
        ],
        next: 'Advice comes from the patient’s own story. Tie each piece to something she said.',
      },
      tx: {
        // 19 Nov: Treatment names the medicine (and the diet) that was missing.
        read: SHADI_PROFESSOR.skills.tx!.read,
        well: [],
        change: SHADI_PROFESSOR.skills.tx!.change,
        next: 'When a medicine is the cause, the treatment is changing the medicine.',
      },
    },
  },
}

const SHADI: StudentAttempt = {
  patient: 'shadi-maha',
  date: '2026-11-17',
  time: '00:07:50',
  reportTotal: 72.2,
  happened: 'Shadi Maha, 51, has had a week of hard stools, going twice a week, with a feeling of not emptying. She started diltiazem for her blood pressure two weeks ago, on top of the metoprolol she has taken for three years: medication-related constipation.',
  // Report components: Physical exam 0 · Emergent care 100, Differential 66.7, Lab tests 100, Working diagnosis 100 ·
  // Hospital office management 100, Recommendations 0, Follow up 100 · Medications 0, Home orders 100.
  scores: { ex: 0, dm: 92, mg: 67, tx: 50 },
  review: SHADI_REVIEW,
  doc: chartReview(SHADI_CHART, SHADI_ITEMS, {
    yours: {}, unmet: [],
    takeaway: 'The chart was left empty, so every item scores nothing.',
  }),
  breakdown: SHADI_BREAKDOWN,
  professor: SHADI_PROFESSOR,
  coached: SHADI_COACHED,
}

/* ---------- Three more attempts (17 Nov, Samyak: "can you add these cases to the debrief for both version?") ----------
   Muhanad Kattan, Emiliano Paris (ENT cases, added to Respirology's shift pool so they can open) and Melissa Moore
   (Neurology). Made the same way as Shadi's (see the top of this file). What the case exports don't name:
   - Read off the case editor (Samyak, 17 Nov): Muhanad's recommendation (warm saline gargles); Emiliano's third diagnosis (GERD), recommendation (stop smoking) and
     consultation (otolaryngology); Melissa's 29 neurological tests and 4 recommendations.
   - [flag] The key's history items are given as answers only; the item wording is ours, and where the answer alone
     doesn't say what was asked ("No."), the item is our best reading of the case and flagged.
   - Muhanad's and Melissa's charts hold answers their recorded conversations never asked (his headache and blocked nose;
     her stress, noise and smells, wine and cheese). Either the recording is incomplete or the chart was written from
     elsewhere; not marked against them here. Raised with Samyak. */
const VIT = ['Pulse', 'Blood pressure', 'Respiratory rate', 'Temperature', 'Oxygen saturation']
const EXAM = { nose: 'Nose (speculum)', throat: 'Mouth and throat (tongue depressor)', ears: 'Ears (otoscope)', eyes: 'Eyes (ophthalmoscope)', light: 'Superficial palpation', deep: 'Deep palpation', perc: 'Percussion', ausc: 'Auscultation' }
const chartFields = (m: Record<string, string>, tabs?: Partial<Record<string, [string, string]>>): Field[] => ([
  ['cc', 'History Taking', 'Chief Complaint'], ['sum', 'History Taking', 'Summary'], ['hyp', 'History Taking', 'Hypotheses'],
  ['pes', 'Physical Exam', 'Summary'], ['pe', 'Physical Exam', 'Emergent Care Rationale'], ['ddx', 'Provisional Diagnosis', 'Rationale'], ['lab', 'Lab Tests', 'Supports, Rejects and Rationale'],
  ['fdx', 'Final Diagnosis', 'Rationale'], ['mgmt', 'Management Decisions', 'Rationale'], ['dec', 'Decisions', 'Rationale'], ['dis', 'Discharge Notes', 'Discharge Summary'],
] as const).map(([k, tab, name]) => ({ k, tab: tabs?.[k]?.[0] ?? tab, name: tabs?.[k]?.[1] ?? name, model: m[k] }))
// The reasons items are the same shape for every case: one field each.
const reasonItems = (els: Record<'hyp' | 'exam' | 'ddx' | 'lab' | 'fdx' | 'mgmt' | 'tx', ReturnType<typeof el>[]>, labName = 'What the results support or reject'): ItemDef[] => [
  { id: 'hyp', name: 'Hypotheses', fields: ['hyp'], kind: 'coverage', elements: els.hyp },
  { id: 'exam', name: 'Exam findings and why emergent care', fields: ['pes', 'pe'], kind: 'reasons', elements: els.exam },
  { id: 'ddx', name: 'Reasons for the differential', fields: ['ddx'], kind: 'reasons', elements: els.ddx },
  { id: 'lab', name: labName, fields: ['lab'], kind: 'reasons', elements: els.lab },
  { id: 'fdx', name: 'Why this working diagnosis', fields: ['fdx'], kind: 'reasons', elements: els.fdx },
  { id: 'mgmt', name: 'Why this management plan', fields: ['mgmt'], kind: 'reasons', elements: els.mgmt },
  { id: 'tx', name: 'Why this treatment', fields: ['dec'], kind: 'reasons', elements: els.tx },
]
const REASONS = ['item:hyp', 'item:exam', 'item:ddx', 'item:lab', 'item:fdx', 'item:mgmt', 'item:tx']

/* ===== Muhanad Kattan · Streptococcal pharyngitis · report of 17 Nov 2026 ===== */
const M = {
  throat: EXAM.throat, ears: EXAM.ears, eyes: EXAM.eyes, nose: EXAM.nose, perc: EXAM.perc, rapid: 'Rapid strep test (throat swab)',
  ddx: ['Streptococcal pharyngitis', 'Infectious mononucleosis', 'Viral pharyngitis'],
  cbc: 'CBC and differential', culture: 'Throat swab: smear and culture', rst: 'Rapid strep test',
  gargle: 'Warm saline gargles', recs: ['Adequate hydration', 'Do not go to work, school or other public places', 'Rest at home', 'Throat lozenges'],
  home: 'Send home', nofu: 'No follow-up visit', plan: 'Non-invasive',
  pen: 'Penicillin V 300 mg, twice a day', acet: 'Acetaminophen 500 mg, as needed',
}
const MUHANAD_REVIEW: HistoryReview = {
  patient: 'muhanad-kattan',
  transcript: 'real',
  takeaway: 'You found the sudden sore throat, the swollen glands and no cough. You didn’t ask when it started, about anyone ill around him, a headache, a blocked nose or trouble breathing.',
  // Speech-to-text slips fixed ("affection" is an infection; "omair" is Omair) and punctuation added. The learner
  // played a pharmacist.
  turns: [
    T(1, 'Hi there, my name is Omair. How can I help you today?', 'Hi Omair, I’m Muhanad Kattan, and I’m experiencing a bad sore throat and fever.', 'required', 'good'),
    T(2, 'I can only imagine how distressing that must be for you. I will try my best to help you today.', 'Thank you, I appreciate that.', 'good'),
    T(3, 'How would you like to be addressed?', 'You can just call me Muhanad.', 'relevant'),
    T(4, 'What is your date of birth, please?', 'I am 20 years old.', 'relevant'),
    T(5, 'Before we begin, I would like to assure you that everything we discuss today will be private and confidential. Please take a seat in our private counselling area.', 'Thank you, I appreciate that. I’ll take a seat.'),
    T(6, 'Can you describe your symptoms to me, please?', 'I have a bad sore throat and fever. The sore throat started suddenly, and it hurts when I swallow. It feels achy, and I rate the pain at a 7 out of 10. I also have chills and feel very fatigued.', 'required', 'good'),
    T(7, 'Have you measured your body temperature?', 'No, I haven’t measured my body temperature.', 'relevant'),
    T(8, 'Do you have a cough?', 'No, I don’t have a cough.', 'required', 'good'),
    T(9, 'Do you have any swelling in your throat or armpit area?', 'Yes, I have noticed swollen glands in my neck.', 'required'),
    T(10, 'Have you noticed any white streaks on your throat?', 'I haven’t noticed any white streaks on my throat.', 'relevant'),
    T(11, 'Is there any exudate or discharge from your throat?', 'No, there isn’t any discharge from my throat.', 'relevant', 'jargon'),
    T(12, 'Is there anything that makes your symptoms better?', 'I took Tylenol for the pain, but it doesn’t seem to help much.', 'relevant'),
    T(13, 'Is there anything that makes your symptoms worse?', 'Swallowing makes my symptoms worse.', 'required'),
    T(14, 'Do you use any medications?', 'No, I’m not currently on any medications.', 'relevant'),
    T(15, 'Do you have any allergies?', 'No, I don’t have any allergies.', 'relevant'),
    T(16, 'Do you have any other medical conditions?', 'No, I don’t have any other medical conditions.', 'relevant'),
    T(17, 'Do you smoke?', 'No, I don’t smoke.', 'relevant'),
    T(18, 'Have you done any testing for strep throat?', 'I haven’t had any testing for strep throat.', 'relevant'),
    T(19, 'Based on the symptoms you’ve described, I suspect it could be an infection. They will do the necessary testing to rule out a bacterial infection. If a bacterial infection is ruled out, it will be a viral infection, and it can be treated with symptom management alone. However, if a bacterial infection is diagnosed, you will need to go on a course of antibiotics. In the meantime, I recommend Advil, which contains ibuprofen 400 mg: one tablet every 4 hours as needed for pain and fever, and no more than six tablets in 24 hours. You can also try sucking on an ice lolly or drinking hot drinks to relieve the symptoms. Do you have any questions for me right now?', 'No, I don’t have any questions right now. Thank you for the information.', 'good'),
    T(20, 'Can I call you in 2 days to see how your assessment with the doctor went, and whether they prescribed any medications?', 'Yes, you can call me in 2 days to check on that.', 'good'),
    T(21, 'Thank you for visiting our pharmacy today. Please reach out to us if you have any questions or concerns.', 'Thank you for your help! I’ll reach out if I have any questions.', 'good'),
  ],
  // The case's 13 required items. [flag] "Whether anyone around him was ill" ("Yes, I did a few days ago") and
  // "Whether he has trouble breathing" (a required "No.") are our reading of answers that don't say the question.
  key: [
    { area: 'Presenting complaint', text: 'Why he’s come in', got: 'got', turns: [1], note: 'A bad sore throat and fever.' },
    { area: 'The current illness', text: 'When it started', got: 'missed', turns: [], note: 'Yesterday morning, when he woke up. Never asked.' },
    { area: 'The current illness', text: 'How it started', got: 'got', turns: [6], note: 'Suddenly.' },
    { area: 'The current illness', text: 'What the pain is like', got: 'got', turns: [6], note: 'Dull and achy.' },
    { area: 'The current illness', text: 'How bad it is', got: 'got', turns: [6], note: '7 out of 10.' },
    { area: 'The current illness', text: 'Whether he has a cough', got: 'got', turns: [8], note: 'No.' },
    { area: 'The current illness', text: 'Swollen glands', got: 'got', turns: [9], note: 'Yes, in his neck.' },
    { area: 'The current illness', text: 'Whether it hurts to swallow', got: 'got', turns: [6, 13], note: 'Yes.' },
    { area: 'The current illness', text: 'Whether swallowing is difficult', got: 'got', turns: [13], note: 'Yes, it really hurts.' },
    { area: 'The current illness', text: 'A headache', got: 'missed', turns: [], note: 'Sometimes. Never asked.' },
    { area: 'The current illness', text: 'A blocked nose', got: 'missed', turns: [], note: 'Stuffy and blocked. Never asked.' },
    { area: 'Social history', text: 'Whether anyone around him was ill', got: 'missed', turns: [], note: 'Yes, a few days ago. Never asked.' },
    { area: 'Warning signs', text: 'Whether he has trouble breathing', got: 'missed', turns: [], note: 'No. Never asked.' },
  ],
  checks: [
    { id: 'introduce', met: false, turns: [1], note: 'You gave your name but not your role.' },
    { id: 'consent', met: false, turns: [1], note: 'You went into the questions without asking if that was all right.' },
    { id: 'open', met: true, turns: [1, 6], note: '“Can you describe your symptoms to me?” He gave you five things in one answer.' },
    { id: 'cone', met: true, turns: [6, 7, 8], note: 'Open first, then the details.' },
    { id: 'one', met: true, turns: [], note: 'One thing at a time.' },
    { id: 'plain', met: false, turns: [11], note: '“Exudate” is a medical word, and you didn’t explain it.' },
    { id: 'neutral', met: true, turns: [], note: 'No leading questions.' },
    { id: 'empathy', met: true, turns: [2], note: '“I can only imagine how distressing that must be for you.”' },
    { id: 'ice', met: false, turns: [], note: 'You never asked what he thought was going on, or what worried him.' },
    { id: 'signpost', met: false, turns: [14], note: 'You moved to his medicines and history without saying so.' },
    { id: 'summary', met: false, turns: [], note: 'You never summed up what he’d told you.' },
    { id: 'closing', met: true, turns: [19, 20, 21], note: 'You asked for questions and said what happens next.' },
    { id: 'followup', met: false, turns: [9], note: 'He said his neck glands were swollen, and you moved on.' },
    { id: 'order', met: true, turns: [6, 14], note: 'His symptoms, then his history.' },
    { id: 'redflag', met: false, turns: [], note: 'Nothing about breathing, drooling or swallowing his own saliva.' },
  ],
  // [src] well 1: open (6); well 2: key item cough (8). change 1: check followup (9); change 2: key items when it started,
  // anyone ill, headache, blocked nose; change 3: check redflag + key item breathing. [flag] change 3's why.
  coach: {
    read: 'You did well to ask about cough, which helps distinguish bacterial from viral pharyngitis. Five required questions were not asked, including one red flag.',
    well: [
      { text: 'You asked him to describe his symptoms, and one answer gave you a sudden start, pain on swallowing, how bad it is, chills and tiredness.', at: [6] },
      { text: 'You asked whether he has a cough. With a sore throat and fever, its absence is one of the things that points to strep.', at: [8] },
    ],
    change: [
      { add: true, text: 'When he said his neck glands were swollen, you moved on without asking where they are or whether they’re sore.', at: [9],
        why: 'Tender glands at the front of the neck are one of the signs that make strep likely.',
        do: 'Ask “Where exactly, and are they sore to touch?” before you change topic.' },
      { add: true, text: 'You didn’t ask when it started, whether anyone around him has been ill, or about a headache or a blocked nose.', at: [], areas: ['The current illness', 'Social history'],
        why: 'Timing, a sick contact and cold symptoms tell a bacterial throat from a viral one, and all four are on this patient’s list.',
        do: 'Ask “When exactly did it start?” and “Has anyone around you been ill?”, then about the head and nose.' },
      { add: true, text: 'You didn’t ask about any warning signs, such as trouble breathing or swallowing his own saliva.', at: [], areas: ['Warning signs'],
        why: 'A sore throat can block the airway or hide an abscess, and either changes where he goes next.',
        do: 'Before you finish, ask “Any trouble breathing, or swallowing your own spit?”' },
    ],
    next: 'Follow every yes with one more question before you move on.',
  },
}
const MUHANAD_BREAKDOWN: CaseBreakdown = {
  source: 'case',
  comps: [
    { takeaway: MUHANAD_REVIEW.takeaway, groups: [g('This visit', [])] },
    {
      takeaway: 'A thorough examination, throat included, and the rapid strep test. The nose wasn’t examined and percussion wasn’t done; weight wasn’t needed.',
      groups: [
        g('Base exams', [...VIT.map((t) => done(t, 'Correct')), extra('Weight'),
          done(M.throat, 'Correct'), done(M.ears, 'Correct'), done(M.eyes, 'Correct'), missed(M.nose),
          done(EXAM.light, 'Correct'), done(EXAM.deep, 'Correct'), done(EXAM.ausc, 'Correct'), missed(M.perc)]),
        g('Special exams', [done(M.rapid, 'Correct')]),
      ],
    },
    {
      takeaway: 'No emergency care, the right differential and the right diagnosis. Two of the three tests were missing: a blood count and a throat culture.',
      groups: [
        g('Emergent care', [done('Emergent care: not needed', 'Correct')]),
        g('Differential diagnosis', M.ddx.map((t) => done(t, 'Correct'))),
        g('Lab tests', [done(M.rst, 'Correct'), missed(M.cbc), missed(M.culture)]),
        g('Working diagnosis', [done(M.ddx[0], 'Correct')]),
      ],
    },
    {
      takeaway: 'Sent home with no follow-up, as the answer key has it. All four pieces of advice make sense; the answer key’s one, warm saline gargles, was missing.',
      groups: [
        g('Management plan', [done(M.plan, 'Correct')]),
        g('Hospital or office management', [done(M.home, 'Correct')]),
        g('Recommendations', [missed(M.gargle), ...M.recs.map((t) => fair(t))]),
        g('Follow-up', [done(M.nofu, 'Correct')]),
      ],
    },
    {
      takeaway: 'An antibiotic for the strep and acetaminophen for the pain, both accepted.',
      groups: [
        g('Medications', [done(M.pen, 'Accepted'), done(M.acet, 'Correct')]),
        g('Home orders', [done('Activity: as tolerated', 'Accepted'), done('Diet: as tolerated, no restriction', 'Correct')]),
      ],
    },
  ],
}
// [flag] the whole chart is a DRAFT gold standard. Exam findings beyond the vital signs are the case guide's.
const MUHANAD_CHART = chartFields({
  cc: 'Sore throat and fever since yesterday morning, sudden onset, painful to swallow.',
  sum: 'Sudden sore throat since waking yesterday: dull, constant, 7 out of 10, worse on swallowing. Fever with chills and tiredness. Swollen glands in the neck. No cough. Headache at times; stuffy, blocked nose. A sick contact a few days ago. Tylenol hasn’t helped much. No medicines, allergies or other conditions; doesn’t smoke.',
  hyp: '1. Streptococcal pharyngitis: sudden sore throat, fever, swollen neck glands and no cough. 2. Infectious mononucleosis: his age, the sore throat and glands. 3. Viral pharyngitis: the blocked nose.',
  pes: 'Temperature 39.1, pulse 80, blood pressure 110/74, oxygen 100%. Red, swollen tonsils with white exudate; tender, swollen glands at the front of the neck. Ears, nose and eyes examined. Rapid strep test from a throat swab.',
  pe: 'No emergent care: breathing and swallowing his saliva without trouble.',
  ddx: 'Strep leads: fever, no cough, tender neck glands and exudate on the tonsils. Mononucleosis: his age; the blood count would show atypical cells. Viral: the blocked nose, but no cough and a high fever.',
  lab: 'Supports strep: rapid strep test positive; throat culture grows group A streptococcus. White count 15, mostly neutrophils, no atypical lymphocytes: against mononucleosis.',
  fdx: 'Streptococcal pharyngitis: rapid strep test and throat culture positive, with fever, no cough and tender neck glands.',
  mgmt: 'Home: well, breathing and swallowing without trouble. No follow-up visit needed if he improves on antibiotics.',
  dec: 'Penicillin V for 10 days to clear the strep and prevent complications. Acetaminophen for pain and fever. Warm saline gargles, fluids and rest.',
  dis: 'Streptococcal pharyngitis, rapid strep test positive. Penicillin V for 10 days; acetaminophen as needed. Gargles, fluids and rest; not contagious after 24 hours of antibiotics. Come back for trouble breathing, drooling, not being able to swallow, or pain on one side of the throat.',
})
const MUHANAD_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Sore throat and fever', /sore throat/i), el('cc', 'Sudden, since yesterday', /sudden|yesterday/i), el('sum', 'Worse on swallowing', /swallow/i), el('sum', 'How bad: 7 out of 10', /\b7\b/)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'No cough', /no cough/i), el('sum', 'Swollen neck glands', /gland|lymph|node/i), el('sum', 'Fever and chills', /chill|fever/i), el('sum', 'Medicines and allergies', /medic|allerg/i)] },
  ...reasonItems({
    hyp: [el('hyp', 'Strep', /strep/i), el('hyp', 'Mononucleosis', /mono/i), el('hyp', 'Viral', /vir/i)],
    exam: [el('pe', 'Fever', /39|fever|temp/i), el('pe', 'Tonsils and exudate', /tonsil|exudate/i), el('pe', 'Neck glands', /gland|lymph|node/i)],
    ddx: [el('ddx', 'Why strep leads', /strep/i), el('ddx', 'How mononucleosis is ruled out', /mono|count|atypical/i), el('ddx', 'Why not viral', /vir/i)],
    lab: [el('lab', 'Rapid strep test positive', /strep/i), el('lab', 'Throat culture', /culture/i), el('lab', 'Blood count against mononucleosis', /white|count|mono/i)],
    fdx: [el('fdx', 'Tests positive', /positive|culture/i), el('fdx', 'Findings behind it', /fever|cough|gland/i)],
    mgmt: [el('mgmt', 'Why home', /home|well|stable/i), el('mgmt', 'Why no follow-up', /follow/i)],
    tx: [el('dec', 'Antibiotic and why', /penicillin|antibiotic/i), el('dec', 'Pain and fever relief', /acetaminophen|tylenol|pain/i), el('dec', 'Supportive care', /gargle|fluid|rest/i)],
  }),
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis', /strep/i), el('dis', 'Antibiotic and how long', /penicillin/i), el('dis', 'Pain relief', /acetaminophen|tylenol/i), el('dis', 'When to come back', /come back|return|worse/i)] },
]
const MUHANAD_PROFESSOR: Professor = {
  // [src] chain: hx key items missed; ex Nose, Percussion missed; dm CBC, culture missed; mg gargles missed; tx all
  // accepted; doc flag on dis + no reasons. strength: tx 100.
  visit: {
    opening: 'You diagnosed and treated streptococcal pharyngitis. The tests, the discharge advice and the chart are the areas to work on.',
    chainKind: 'gaps',
    chain: [
      { skill: 'hx', text: 'Five things the case needed weren’t asked, among them when it started and any warning signs.' },
      { skill: 'ex', text: 'A thorough exam with the rapid strep test, but not his nose, and no percussion.' },
      { skill: 'dm', text: 'The right diagnosis, but only one of the three tests: no blood count and no throat culture.' },
      { skill: 'mg', text: 'Your advice was reasonable. Warm saline gargles would also relieve the throat directly.' },
      { skill: 'tx', text: 'The right antibiotic and pain relief.' },
      { skill: 'doc', text: 'The chart has no reasons, and the penicillin dose in it isn’t the one you ordered.' },
    ],
    oneThing: 'Write down why as well as what. Every choice in the chart needs the finding behind it.',
    strength: 'Your strongest skill was treatment: the right antibiotic and pain relief, both accepted.',
  },
  skills: {
    // [src] change 1 (correction, flagged field dis); change 2: every reasons item missing; change 3: item bg partly.
    doc: {
      read: 'The chart has a history and a discharge note. It needs the reasoning behind your decisions, and one dose does not match your order.',
      well: [{ text: 'Your discharge note says what you found, the test result and the treatment, so the next person knows what happened.', at: ['item:dis'] }],
      change: [
        { activity: 'Documentation', text: 'The penicillin dose in your discharge note isn’t the one you ordered.', at: ['note:dis'],
          why: 'Whoever reads the note gives what it says. A dose that differs from the order is how medication errors start.',
          do: 'Check the dose and how often against the guide, then copy them into the note exactly as you ordered them.' },
        { activity: 'Documentation', add: true, text: 'None of the reasons are written: not for your hypotheses, the exam, the differential, the diagnosis, the plan or the treatment.', at: REASONS,
          why: 'Your diagnosis was right, but nothing in the chart shows how you got there.',
          do: 'One line per choice, with the finding behind it: “Strep: fever, no cough, tender neck glands, rapid test positive.”' },
        { activity: 'Documentation', add: true, text: 'Your history leaves out the swollen neck glands.', at: ['item:bg'],
          why: 'They’re one of the findings your diagnosis leans on.',
          do: 'Write every finding your diagnosis rests on, even the ones in the discharge note.' },
      ],
      next: 'Write the reason next to every choice, and copy every dose from the order.',
    },
    // [src] well: throat, ears, eyes, rapid test; change 1: Nose; change 2: Percussion; change 3: Weight (extra).
    // [flag] change 2's why.
    ex: {
      read: 'You examined Muhanad thoroughly and did the rapid strep test, the one special test this patient needed.',
      well: [{ text: 'You looked in his throat, ears and eyes and did the rapid strep test, so your diagnosis rests on what you saw and tested as well as his story.', at: [M.throat, M.ears, M.eyes, M.rapid] }],
      change: [
        { add: true, text: 'You didn’t look in his nose.', at: [M.nose],
          why: 'The nose is part of a sore throat exam because it’s where a cold, and so a viral cause, often shows.',
          do: 'With a sore throat, examine the ears, nose and throat together.' },
        { add: true, text: 'You didn’t use percussion.', at: [M.perc],
          why: 'With a high fever, it is part of confirming the chest is clear.',
          do: 'With a fever, include the chest: tap and listen.' },
        { text: 'You weighed him, which this visit didn’t need.', at: ['Weight'],
          why: 'Every exam should answer a question about his sore throat.',
          do: 'Before each exam, say what you’re looking for.' },
      ],
      next: 'Examine everything the complaint touches: for a sore throat, the ears, nose and throat together.',
    },
    // [src] well: the 3 differential rows; change: CBC and culture missed.
    dm: {
      read: 'You named strep and kept mononucleosis and a virus on the list, the right breadth for a young man with a sore throat. The tests stopped at one.',
      well: [{ text: 'Your differential is the one this patient needed: strep, mononucleosis and a viral throat, each with something in his story behind it.', at: M.ddx, activity: 'Building a differential' }],
      change: [
        { activity: 'Choosing and reading tests', add: true, text: 'You ordered the rapid strep test but not the blood count or the throat culture.', at: [M.cbc, M.culture],
          why: 'A rapid test can miss strep, and the blood count would show mononucleosis, which was on your list.',
          do: 'For each diagnosis on your list, order the test that would confirm or rule it out.' },
      ],
      next: 'Every diagnosis on your list needs a test that answers it.',
    },
    // [src] well: plan, home, no follow-up; change: gargles missed + the four extras (case guide lists three of them).
    mg: {
      read: 'Discharge without follow-up was appropriate, and your advice was reasonable. One more measure would help.',
      well: [{ text: 'You sent him home without booking a follow-up, which fits a young, well man with strep on antibiotics.', at: [M.plan, M.home, M.nofu], activity: 'Planning discharge and follow-up' }],
      change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'All four of your pieces of advice make sense for a sore throat. The answer key also has warm saline gargles.', at: [M.gargle, ...M.recs],
          why: 'Fluids, rest, staying home and lozenges all help, and I agree with them; the answer key doesn’t score them. It scores one piece of advice, and that one was missing.',
          do: 'Add warm saline gargles, and keep the rest.' },
      ],
      next: 'Give advice he can act on at home, and tell him what should bring him back sooner.',
    },
    // [src] well: both medicines; change (unscored): frequency. Key: Penicillin V 300 mg three times a day; guide 500 mg
    // twice a day. [flag] why.
    tx: {
      read: 'The right antibiotic and something for the pain, both accepted.',
      well: [{ text: 'You treated the cause and the symptom: an antibiotic for the strep and acetaminophen for the pain and fever.', at: [M.pen, M.acet] }],
      change: [
        { text: 'You gave penicillin twice a day at 300 mg; the answer key gives it three times a day.', at: [M.pen], unscored: true,
          why: 'Too little antibiotic may not clear the strep, and clearing it prevents complications like rheumatic fever.',
          do: 'Check the dose and how often against the guide before you sign.' },
      ],
      next: 'Check the dose and how often for every antibiotic before you sign.',
    },
  },
}
const MUHANAD_COACHED: Coached = {
  takeaways: [
    'You found most of his sore throat story. Not asked: where the swollen glands are and whether they’re sore, when it started, anyone ill around him, a headache or blocked nose, and trouble breathing or swallowing.',
    'A thorough examination with the right special test. His nose wasn’t examined and percussion wasn’t used; weighing him wasn’t needed.',
    'No emergency care, the right differential and the right diagnosis. Two of the three tests this patient needed weren’t ordered.',
    'Sent home with no follow-up, as this patient needed. Your advice makes sense; the one piece the answer key looks for was missing.',
    MUHANAD_BREAKDOWN.comps[4].takeaway,
  ],
  // 19 Nov: History names what wasn't asked.
  hxCoach: MUHANAD_REVIEW.coach,
  professor: {
    visit: {
      ...MUHANAD_PROFESSOR.visit,
      chain: [
        { skill: 'hx', text: 'Not asked: the swollen glands, when it started, sick contacts and the warning signs.' },
        { skill: 'ex', text: 'A thorough exam with the right special test, but not his nose or percussion.' },
        { skill: 'dm', text: 'The right diagnosis, but two of the three tests this patient needed weren’t ordered.' },
        { skill: 'mg', text: 'Your advice was reasonable. One more measure would help.' },
        { skill: 'tx', text: 'The right antibiotic and pain relief.' },
        { skill: 'doc', text: 'The chart has no reasons, and a dose in it isn’t the one you ordered.' },
      ],
    },
    skills: {
      ...MUHANAD_PROFESSOR.skills,
      doc: { ...MUHANAD_PROFESSOR.skills.doc!, change: [
        { ...MUHANAD_PROFESSOR.skills.doc!.change[0], do: 'Before you finish, check every dose in the note against the order you placed.' },
        { ...MUHANAD_PROFESSOR.skills.doc!.change[1], do: 'For each choice, write one line naming the finding that led you to it.' },
        { ...MUHANAD_PROFESSOR.skills.doc!.change[2], text: 'Your history leaves out one finding he told you that your diagnosis leans on.', do: 'Go back through his answers and write each finding that pointed to your diagnosis.' },
      ] },
      // 19 Nov: the exam names what wasn't done.
      ex: { ...MUHANAD_PROFESSOR.skills.ex!, next: 'Examine everything the complaint touches before you order tests.' },
      dm: { ...MUHANAD_PROFESSOR.skills.dm!, change: [
        { activity: 'Choosing and reading tests', add: true, text: 'You ordered one of the three tests this patient needed.', at: [M.cbc, M.culture],
          why: 'A quick test can miss what it’s looking for, and one diagnosis on your list had nothing testing for it.',
          do: 'Go down your differential. For each one, ask which test would rule it in or out, and add one that confirms the quick test.' },
      ] },
      mg: { ...MUHANAD_PROFESSOR.skills.mg!, change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'All four of your pieces of advice make sense for a sore throat. The answer key looks for one more.', at: [M.gargle, ...M.recs],
          why: 'Fluids, rest, staying home and lozenges all help, and I agree with them. One more measure he can use at home would act on the throat directly.',
          do: 'Think of something he can do several times a day, with things from his kitchen, that soothes the throat itself.' },
      ] },
      // 19 Nov: Treatment names the right frequency.
      tx: MUHANAD_PROFESSOR.skills.tx!,
    },
  },
}
const MUHANAD: StudentAttempt = {
  patient: 'muhanad-kattan',
  date: '2026-11-17',
  time: '00:56:59',
  reportTotal: 84.2,
  happened: 'Muhanad Kattan, 20, woke yesterday with a sudden sore throat and fever, painful to swallow, with swollen glands in his neck and no cough. The rapid strep test was positive: streptococcal pharyngitis.',
  // Report components: Physical exam 92.3 · Emergent care 100, Differential 100, Lab tests 33.3, Working diagnosis 100 ·
  // Management plan 100, Hospital office management 100, Recommendations 0, Follow up 100 · Home orders 100, Medications 100.
  scores: { ex: 92, dm: 83, mg: 75, tx: 100 },
  review: MUHANAD_REVIEW,
  doc: chartReview(MUHANAD_CHART, MUHANAD_ITEMS, {
    yours: {
      cc: 'Bad sore throat and fever, started yesterday morning when he woke up, noticed suddenly when he woke up.',
      sum: 'No cough, experiencing chills, fatigued, low energy and does not feel good at all, dull achy pain 7/10 pain, no breathing difficulty or chest pain, worse with swallowing, no over the counter meds, help, no known allergies, no childhood illnesses, no taking any medications or herbal or alternative medications, no other medical history, up to date on vaccinations, no drug use, no smoking, no alcohol, no stress or social issues, gets headaches sometimes, no problems with eyes, ears, nose or sinuses, pt disclosed his nose is stuffy and blocked, no nasal discharge, no issues with teeth or gums and seeks regular dental care, painful to swallow solid food and liquids.',
      lab: 'White exudate on tonsils swabbed and positive for strep.',
      dis: 'Patient seen in clinic with sudden onset sore throat, fever and chills, upon examination patients tonsils red, swollen with white exudate, rapid strep test positive. Pt sent home with prescription for penicillin 600mg po bid for 10 days and acetaminophen 500-100mg every 4-6 hours as needed for pain for 5-7 days.',
    },
    given: { ddx: M.ddx, fdx: [M.ddx[0]], dec: [M.pen, M.acet] },
    flags: { dis: 'Penicillin 600 mg twice a day is written; you ordered 300 mg twice a day (Treatment).' },
    unmet: ['Accurate', 'Thorough', 'Organised', 'Succinct', 'Pulls the findings together'],
    takeaway: 'The complaint, the history and a discharge note are written, but none of the reasons are, and the antibiotic dose in the note isn’t the one you ordered.',
  }),
  breakdown: MUHANAD_BREAKDOWN,
  professor: MUHANAD_PROFESSOR,
  coached: MUHANAD_COACHED,
}

/* ===== Emiliano Paris · Chronic sinusitis · report of 29 Oct 2026 ===== */
const E = {
  vit: [...VIT, 'Weight'],
  head: [EXAM.nose, EXAM.throat, EXAM.ears, EXAM.eyes], touch: [EXAM.light, EXAM.deep, EXAM.perc, EXAM.ausc], trans: 'Transillumination',
  sin: 'Sinusitis', bron: 'Chronic bronchitis', pert: 'Pertussis infection', third: 'Gastro-oesophageal reflux disease (GERD)',
  cxr: 'Chest X-ray', ct: 'CT of the sinuses', ent: 'Otolaryngology (ear, nose and throat)',
  stop: 'Stop smoking', recs: ['Adhere to prescription', 'Adequate hydration', 'Cognitive behavioural therapy (CBT)', 'Clean surfaces that are touched often'],
  fu: 'Primary care provider in 2 days', fuKey: 'Primary care provider in 1 week', plan: 'Non-invasive', home: 'Send home',
  beclo: 'Beclomethasone nasal spray 50 mcg, twice a day', amox: 'Amoxicillin 500 mg, three times a day', ibu: 'Ibuprofen 400 mg, as needed',
}
const EMILIANO_REVIEW: HistoryReview = {
  patient: 'emiliano-paris',
  transcript: 'real',
  takeaway: 'You got the cough story and his smoking, and asked about blood and weight loss. You didn’t ask whether it comes and goes, whether it’s changed, how it started or about his breath.',
  turns: [
    T(1, 'Hello, my name is Amir, I’m the pharmacist on duty. How can I help you today?', 'Hi Amir, I’m Emiliano. I’m here because I’ve been having a cough and a stuffy nose.', 'required', 'good'),
    T(2, 'I can imagine that must be very difficult for you. I will help you to the best of my ability. Can I ask for your date of birth, please, and can I call you Emiliano?', 'Yes, you can call me Emiliano. My date of birth is October 15, 1993.', 'relevant', 'several'),
    T(3, 'Before we begin, I would like to assure you that everything we discuss today will be private and confidential. Would you like to take a seat in our private counselling area?', 'Thank you, I appreciate that. Yes, I would like to take a seat in the private counselling area.'),
    T(4, 'Okay, can you describe your symptoms to me, please?', 'I’ve been experiencing a cough and a stuffy nose. The cough started about 4 months ago after a cold, and it’s mostly a wet cough with yellowish, thick phlegm. I often clear my throat and sometimes cough up about a teaspoon of phlegm.', 'required', 'good'),
    T(5, 'Is there anything that makes your symptoms better?', 'No, I haven’t noticed anything that makes my symptoms better.', 'relevant'),
    T(6, 'And is there anything that makes your symptoms worse?', 'I haven’t noticed anything that makes my symptoms worse either.', 'relevant'),
    T(7, 'Have you made any changes to your lifestyle or diet in the last 4 months?', 'No, I haven’t made any changes to my lifestyle or diet in the last 4 months.', 'relevant'),
    T(8, 'Okay, I’m going to ask you a few questions about your medical history. Do you use any prescription medications?', 'No, I don’t use any prescription medications.', 'relevant', 'good'),
    T(9, 'Do you use any over-the-counter medications?', 'No, I don’t use any over-the-counter medications.', 'relevant'),
    T(10, 'Do you use any natural or herbal health products?', 'No, I don’t use any natural or herbal health products.', 'relevant'),
    T(11, 'Do you have any allergies?', 'No, I don’t have any known allergies.', 'relevant'),
    T(12, 'Do you have any other medical conditions other than the cough?', 'No, I don’t have any other medical conditions.', 'relevant'),
    T(13, 'Thank you for answering my questions. Do you have any shortness of breath?', 'No, I don’t have any shortness of breath.', 'required'),
    T(14, 'Have you ever coughed up blood?', 'No, I’ve never coughed up blood.', 'required', 'good'),
    T(15, 'Have you noticed any changes in your voice, or hoarseness?', 'No, I haven’t noticed any changes in my voice or hoarseness.', 'relevant'),
    T(16, 'I need to ask a few questions about your lifestyle. First, do you smoke?', 'Yes, I smoke and have for over 10 years, but I primarily vape now.', 'required', 'good'),
    T(17, 'Do you have any discomfort or pain while swallowing?', 'No, I don’t have any discomfort or pain while swallowing.', 'relevant'),
    T(18, 'Have you lost or gained weight without meaning to since the cough began?', 'No, I haven’t lost or gained weight unintentionally since the cough began.', 'relevant', 'good'),
    T(19, 'Do you have a fever?', 'No, I don’t have a fever.', 'required'),
    T(20, 'How many cigarettes do you think you were smoking a day, for the time you were smoking?', 'I used to smoke about half a pack of cigarettes a day.', 'relevant', 'good'),
    T(21, 'Is this the first time you’ve had symptoms like these?', 'No, I’ve had similar coughs before, but I haven’t been treated with antibiotics for it.', 'relevant'),
    T(22, 'Have you seen a doctor about these symptoms?', 'No, I haven’t seen a doctor to discuss these symptoms.', 'relevant'),
    T(23, 'Thank you for answering the questions. Based on the symptoms you’ve described, particularly the amount of phlegm you’re producing, I think it’s best that a doctor assesses you. They might want to do a chest X-ray to check for a serious underlying cause. As a pharmacist, I can’t recommend a product for your symptoms at the moment, and I’d recommend you see your doctor soon.', 'Thank you for your help. I understand and will see a doctor as soon as possible.', 'good'),
    T(24, 'Do you have any questions for me at the moment?', 'No, I don’t have any questions at the moment.', 'good'),
    T(25, 'Is it okay if I reach out to you in 3 days to ask how the assessment with the doctor went, and whether you’ve been prescribed any medications?', 'Yes, that’s okay. You can reach out to me in 3 days.', 'good'),
    T(26, 'Thank you for choosing our pharmacy, and please reach out to us if you have any questions or concerns.', 'Thank you! I will reach out if I have any questions.', 'good'),
  ],
  // [flag] the three required "No." answers are read as blood (14), breathlessness (13) and fever (19).
  key: [
    { area: 'Presenting complaint', text: 'Why he’s come in', got: 'got', turns: [1], note: 'A cough and a stuffy nose.' },
    { area: 'The current illness', text: 'When it started', got: 'got', turns: [4], note: 'About 4 months ago, after a cold.' },
    { area: 'The current illness', text: 'How it started', got: 'unclear', turns: [4], note: 'Gradually, after the cold. He said when, not how.' },
    { area: 'The current illness', text: 'What he was doing when it started', got: 'got', turns: [4], note: 'Nothing special; after a cold.' },
    { area: 'The current illness', text: 'Whether it has changed', got: 'missed', turns: [], note: 'No, the same. Never asked.' },
    { area: 'The current illness', text: 'Whether it comes and goes', got: 'missed', turns: [], note: 'Yes. Never asked.' },
    { area: 'The current illness', text: 'What the cough is like', got: 'got', turns: [4], note: 'Wet, with phlegm; he clears his throat.' },
    { area: 'The current illness', text: 'The colour of the phlegm', got: 'got', turns: [4], note: 'Yellowish.' },
    { area: 'The current illness', text: 'His breath', got: 'missed', turns: [], note: 'He’s been told it smells awful. Never asked.' },
    { area: 'Social history', text: 'Whether he smokes', got: 'got', turns: [16, 20], note: 'For over 10 years; vapes now.' },
    { area: 'Warning signs', text: 'Coughing up blood', got: 'got', turns: [14], note: 'No.' },
    { area: 'Warning signs', text: 'Breathlessness', got: 'got', turns: [13], note: 'No.' },
    { area: 'Warning signs', text: 'Fever', got: 'got', turns: [19], note: 'No.' },
  ],
  checks: [
    { id: 'introduce', met: true, turns: [1], note: '“My name is Amir, I’m the pharmacist on duty.”' },
    { id: 'consent', met: false, turns: [], note: 'You didn’t ask whether he was happy to answer some questions.' },
    { id: 'open', met: true, turns: [1, 4], note: '“Can you describe your symptoms to me?”' },
    { id: 'cone', met: true, turns: [4, 5, 6], note: 'Open first, then the details.' },
    { id: 'one', met: false, turns: [2], note: 'Date of birth and his name in one question.' },
    { id: 'plain', met: true, turns: [], note: 'Plain words throughout.' },
    { id: 'neutral', met: true, turns: [], note: 'No leading questions.' },
    { id: 'empathy', met: true, turns: [2], note: '“I can imagine that must be very difficult for you.”' },
    { id: 'ice', met: false, turns: [], note: 'You never asked what he thought was causing it, or what worried him.' },
    { id: 'signpost', met: true, turns: [8, 16], note: '“I’m going to ask you a few questions about your medical history.”' },
    { id: 'summary', met: false, turns: [], note: 'You never summed up what he’d told you.' },
    { id: 'closing', met: true, turns: [23, 24, 25], note: 'You asked for questions and said what happens next.' },
    { id: 'followup', met: true, turns: [16, 20], note: 'When he said he smokes, you asked how much.' },
    { id: 'order', met: true, turns: [4, 8, 13, 16], note: 'The cough, then his history, then warning signs, then his habits.' },
    { id: 'redflag', met: true, turns: [14, 18], note: 'You asked about blood and weight loss.' },
  ],
  // [src] well 1: followup (16, 20); well 2: redflag (14, 18). change 1: key items changed, comes and goes; change 2:
  // key item breath, and the nose never followed up.
  coach: {
    read: 'You asked the questions that exclude serious pathology in a smoker: haemoptysis, weight loss and breathlessness. The course of the cough over time was not asked about.',
    well: [
      { text: 'When he said he smokes, you asked how much, so you know how much he was exposed.', at: [16, 20] },
      { text: 'You asked about coughing up blood and losing weight, the two answers that would change everything for a smoker with a 4-month cough.', at: [14, 18] },
    ],
    change: [
      { add: true, text: 'You didn’t ask whether the cough comes and goes, or whether it’s changed since it began.', at: [], areas: ['The current illness'],
        why: 'How a cough behaves over months helps separate a cause in the nose and sinuses from one in the chest.',
        do: 'Ask “Does it come and go?” and “Has it changed since it started?”' },
      { add: true, text: 'You didn’t follow up the stuffy nose, or ask about his breath.', at: [], areas: ['The current illness'],
        why: 'A blocked nose and bad breath point to the sinuses, which is where this cough comes from.',
        do: 'When a cough comes with a stuffy nose, ask about the nose, the face and the breath too.' },
    ],
    next: 'For a long-standing symptom, ask how it has behaved over time as well as when it began.',
  },
}
const EMILIANO_BREAKDOWN: CaseBreakdown = {
  source: 'case',
  comps: [
    { takeaway: EMILIANO_REVIEW.takeaway, groups: [g('This visit', [])] },
    {
      takeaway: 'Every examination this patient needed, and nothing extra.',
      groups: [
        g('Base exams', [...E.vit, ...E.head, ...E.touch].map((t) => done(t, 'Correct'))),
        g('Special exams', [done(E.trans, 'Correct')]),
      ],
    },
    {
      takeaway: 'No emergency care, the right tests, referral and diagnosis. Pertussis took the place in the differential that reflux needed.',
      groups: [
        g('Emergent care', [done('Emergent care: not needed', 'Correct')]),
        g('Differential diagnosis', [done(E.sin, 'Correct'), done(E.bron, 'Correct'), { text: E.pert, mark: 'wrong', tag: 'Incorrect' }, missed(E.third)]),
        g('Lab tests', [done(E.cxr, 'Correct'), done(E.ct, 'Correct')]),
        g('Working diagnosis', [done(E.sin, 'Correct')]),
        g('Consultations', [done(E.ent, 'Correct')]),
      ],
    },
    {
      takeaway: 'Sent home, rightly. Two pieces of advice make sense, but the answer key’s one, stopping smoking, was missing, and the review was booked for 2 days, not 1 week.',
      groups: [
        g('Management plan', [done(E.plan, 'Correct')]),
        g('Hospital or office management', [done(E.home, 'Correct')]),
        g('Recommendations', [missed(E.stop), fair(E.recs[0]), fair(E.recs[1]), extra(E.recs[2]), extra(E.recs[3])]),
        g('Follow-up', [{ text: E.fu, mark: 'wrong', tag: 'Incorrect', should: E.fuKey }]),
      ],
    },
    {
      takeaway: 'No nasal steroid spray. Amoxicillin and ibuprofen were prescribed instead.',
      groups: [
        g('Medications', [missed(E.beclo), extra(E.amox), extra(E.ibu)]),
        g('Home orders', [done('Activity: as tolerated', 'Correct'), done('Diet: as tolerated, no restriction', 'Correct')]),
      ],
    },
  ],
}
// [flag] DRAFT. Exam findings beyond
// the vital signs are the case guide's.
const EMILIANO_CHART = chartFields({
  cc: 'Wet cough for 4 months, starting a week after a cold, with a stuffy nose.',
  sum: 'Cough since a cold 4 months ago; came on gradually, unchanged, comes and goes. Wet, thick yellow phlegm, about a teaspoon; clears his throat often. Stuffy nose; told his breath smells. No blood, no breathlessness, no fever, no weight change, no hoarseness. Smoked half a pack a day for over 10 years; mostly vapes now. No medicines or allergies.',
  hyp: '1. Chronic sinusitis: a cough with yellow phlegm and a stuffy nose since a cold, and bad breath. 2. Chronic bronchitis: a smoker with a wet cough. 3. Gastro-oesophageal reflux: a cough over months with frequent throat clearing.',
  pes: 'Vital signs normal: temperature 37.3, pulse 74, blood pressure 120/80, oxygen 100%. Tender over the cheeks; drainage at the back of the throat; transillumination of the sinuses; chest clear.',
  pe: 'No emergent care.',
  ddx: 'Sinusitis leads: a cough with yellow phlegm and a stuffy nose since a cold, and bad breath. Chronic bronchitis: he smokes, but the chest is clear. Reflux: no heartburn or sour taste asked about; less likely with a stuffy nose and yellow phlegm. Chest X-ray normal.',
  lab: 'Chest X-ray normal: rejects a cause in the chest. CT of the sinuses: polyps and retention cysts in both maxillary sinuses and a deviated septum: supports chronic sinusitis.',
  fdx: 'Chronic sinusitis: 4 months of cough with yellow phlegm and a stuffy nose after a cold, a normal chest X-ray and changes on the sinus CT.',
  mgmt: 'Home: well, normal vital signs. Ear, nose and throat referral for the polyps. Primary care in 1 week.',
  dec: 'Beclomethasone nasal spray twice a day for the inflamed sinuses. No antibiotic: no sign of a sudden bacterial flare. Stop smoking: it keeps the sinuses and chest inflamed.',
  dis: 'Chronic sinusitis with polyps on CT. Beclomethasone nasal spray twice a day. Stop smoking, with help offered. Ear, nose and throat referral. Primary care in 1 week. Come back for swelling around the eyes, changes in vision or a severe headache.',
})
const EMILIANO_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Cough for 4 months', /4 months|four months/i), el('cc', 'After a cold', /cold/i), el('sum', 'Wet, with yellow phlegm', /yellow|phlegm/i), el('sum', 'Stuffy nose', /stuffy|nose/i)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'Smoking and vaping', /smok|vap/i), el('sum', 'No blood or breathlessness', /blood|breath(less|ing)/i), el('sum', 'Bad breath', /breath smell|halitosis|bad breath/i), el('sum', 'Medicines and allergies', /medic|allerg/i)] },
  ...reasonItems({
    hyp: [el('hyp', 'Sinusitis', /sinus/i), el('hyp', 'Chronic bronchitis', /bronch/i), el('hyp', 'Reflux', /reflux|GERD|GORD/i)],
    exam: [el('pe', 'Vital signs', /temp|pulse|blood pressure/i), el('pe', 'Sinuses and nose', /sinus|cheek|nose/i), el('pe', 'Chest', /chest|lung/i)],
    ddx: [el('ddx', 'Why sinusitis leads', /sinus/i), el('ddx', 'Why not bronchitis', /bronch/i), el('ddx', 'Why not reflux', /reflux|GERD|GORD/i)],
    lab: [el('lab', 'Chest X-ray normal', /x-ray|xray/i), el('lab', 'Sinus CT changes', /ct|polyp|cyst/i)],
    fdx: [el('fdx', 'The story', /cold|phlegm|nose/i), el('fdx', 'The CT', /ct|polyp/i)],
    mgmt: [el('mgmt', 'Why home', /home|well/i), el('mgmt', 'Why the referral', /ent|ear, nose|referr/i)],
    tx: [el('dec', 'Nasal steroid and why', /steroid|beclomethasone|spray/i), el('dec', 'Why no antibiotic', /antibiotic/i), el('dec', 'Stopping smoking', /smok/i)],
  }),
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis', /sinus/i), el('dis', 'Treatment', /spray|steroid/i), el('dis', 'Follow-up in 1 week', /1 week|one week/i), el('dis', 'When to come back', /come back|return/i)] },
]
const EMILIANO_PROFESSOR: Professor = {
  // [src] chain: hx check followup/redflag; ex all done; dm Pertussis wrong; tx Beclomethasone missed + extras; mg Stop
  // smoking missed, follow-up wrong; doc dis empty. strength: ex 100.
  visit: {
    opening: 'You diagnosed chronic sinusitis with a complete examination and the appropriate imaging. The treatment should target the inflammation rather than infection.',
    chainKind: 'chain',
    chain: [
      { skill: 'hx', text: 'You got the cough story and ruled out blood and weight loss in a smoker.' },
      { skill: 'ex', text: 'A complete examination, sinuses included.' },
      { skill: 'dm', text: 'The right scans and diagnosis, though pertussis didn’t fit his story.' },
      { skill: 'tx', text: 'An antibiotic and a painkiller instead of a nasal steroid spray.' },
      { skill: 'mg', text: 'Advice that missed his smoking, and a review too soon for any treatment to work.' },
      { skill: 'doc', text: 'And no reasons or discharge note in the chart.' },
    ],
    oneThing: 'Match the treatment to the diagnosis: chronic sinusitis is inflammation, so treat the inflammation.',
    strength: 'Your strongest skill was the examination: everything this patient needed, and nothing extra.',
  },
  skills: {
    // [src] change 1: item dis missing; change 2: every reasons item missing; change 3: item bg missing.
    doc: {
      read: 'The chart has his complaint and a brief history. It needs the reasoning behind your decisions and a discharge note.',
      well: [{ text: 'Your history notes the phlegm, its colour and his smoking: the details your diagnosis rests on.', at: ['item:cc'] }],
      change: [
        { activity: 'Documentation', add: true, text: 'There’s no discharge note.', at: ['item:dis'],
          why: 'The next person won’t know what you found, what you prescribed or when he’s due back.',
          do: 'Before you finish, write the diagnosis, the treatment, the follow-up, and what should bring him back sooner.' },
        { activity: 'Documentation', add: true, text: 'None of the reasons are written.', at: REASONS,
          why: 'Your diagnosis was right; the chart doesn’t show how you got there.',
          do: 'One line per choice: “Sinusitis: yellow phlegm and a stuffy nose since a cold; CT shows polyps.”' },
        { activity: 'Documentation', add: true, text: 'Your history leaves out what rules out something serious: no blood, no breathlessness, no weight loss.', at: ['item:bg'],
          why: 'You asked these well. If the answers aren’t written, the next doctor has to ask again.',
          do: 'Write the important negatives too.' },
      ],
      next: 'Finish the chart before you finish the visit: the reasons and a discharge note.',
    },
    ex: {
      read: 'You examined Emiliano fully: vital signs, ears, nose, throat and chest, and the special test this patient needed.',
      well: [{ text: 'You looked in his nose and lit up his sinuses, so the exam reached where his symptoms come from.', at: [EXAM.nose, E.trans] }],
      change: [],
      next: 'Say what you expect each exam to show before you do it, so the findings test your thinking.',
    },
    // [src] well: the 2 tests; change: Pertussis (incorrect) in the place of GERD (missed): one swap. [flag] the why.
    dm: {
      read: 'You reached chronic sinusitis with the two scans that show it. The list it came from spent one of its three places on a cause that doesn’t fit his story.',
      well: [{ text: 'You ordered a chest X-ray and a CT of the sinuses: one to rule out the chest, one to show the sinuses. Nothing missing, nothing extra.', at: [E.cxr, E.ct], activity: 'Choosing and reading tests' }],
      change: [
        { activity: 'Building a differential', text: 'Pertussis took the place on your list that gastro-oesophageal reflux needed.', at: [E.pert, E.third],
          why: 'You choose three causes, so each place counts. Whooping cough comes in bouts, with a whoop or vomiting; his is a wet cough after a cold. Reflux is one of the common causes of a cough that lasts months, and his frequent throat clearing fits it.',
          do: 'Before you give a cause a place, name the finding that put it there. For a cough this old, ask about heartburn and a sour taste.' },
      ],
      next: 'Build the list from his story: each cause should have a finding behind it.',
    },
    // [src] well: plan, home; change 1: Stop smoking missed + the four extras; change 2: follow-up wrong.
    mg: {
      read: 'Discharge was appropriate. The advice and the timing of the review should reflect a cough of four months.',
      well: [{ text: 'You sent him home on a non-invasive plan, which fits a well man with a long-standing cough.', at: [E.plan, E.home], activity: 'Planning discharge and follow-up' }],
      change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'Drinking enough and taking his medicine as prescribed make sense, but the one piece of advice the answer key has, stop smoking, was missing.', at: [E.stop, ...E.recs],
          why: 'He’s smoked for over 10 years and vapes now, and stopping is the one change that helps both his sinuses and his chest. CBT and cleaning surfaces don’t fit a sinus problem that has lasted months.',
          do: 'When a patient smokes, advise stopping and offer help to do it, every time.' },
        { activity: 'Planning discharge and follow-up', text: 'You booked his review in 2 days; the answer key has 1 week.', at: [E.fu, E.fuKey],
          why: 'A spray for the sinuses takes days to work. A review in 2 days comes before anything could have changed.',
          do: 'Book the review for when the treatment should have had time to work.' },
      ],
      next: 'Tie the advice and the review to this patient: his habits, and how long his treatment takes.',
    },
    // [src] change 1: Beclomethasone missed; change 2: Amoxicillin extra; change 3: Ibuprofen extra.
    tx: {
      read: 'His sinus inflammation needed treating. Instead, an antibiotic and an analgesic were prescribed, neither of which was indicated.',
      well: [],
      change: [
        { add: true, text: 'Nothing treated the inflamed sinuses. The answer key gives a beclomethasone nasal spray twice a day.', at: [E.beclo],
          why: 'Four months of sinus trouble is inflammation, and a steroid spray treats it where it is.',
          do: 'For chronic sinusitis, start a nasal steroid spray, and tell him it takes a week or two to work.' },
        { text: 'You prescribed amoxicillin, an antibiotic, with no fever and nothing pointing to a fresh infection.', at: [E.amox],
          why: 'In chronic sinusitis, antibiotics are kept for a sudden bacterial flare-up. Without one, they add side effects and resistance for no gain.',
          do: 'Prescribe an antibiotic only for a finding that needs one, and say which.' },
        { text: 'Ibuprofen wasn’t needed, because he didn’t complain of pain and has no fever.', at: [E.ibu],
          why: 'Every extra medicine is one more thing to go wrong.',
          do: 'Prescribe only for something he has.' },
      ],
      next: 'For chronic sinus inflammation, consider topical treatment delivered intranasally.',
    },
  },
}
const EMILIANO_COACHED: Coached = {
  takeaways: [
    'You got the cough story and his smoking, and ruled out the warning signs. Not asked: whether the cough comes and goes, whether it has changed, more about the stuffy nose, and his breath.',
    EMILIANO_BREAKDOWN.comps[1].takeaway,
    'No emergency care, the right tests, referral and diagnosis. One place in your differential went to a cause that doesn’t fit.',
    'Sent home, rightly. Two pieces of advice make sense, but the one this patient needed was missing, and the review was booked too soon.',
    'Nothing treated the sinuses: the answer key gives a beclomethasone nasal spray twice a day. Amoxicillin and ibuprofen were prescribed instead.',
  ],
  // 19 Nov: History names what wasn't asked.
  hxCoach: EMILIANO_REVIEW.coach,
  professor: {
    visit: {
      ...EMILIANO_PROFESSOR.visit,
      chain: [
        EMILIANO_PROFESSOR.visit.chain[0], EMILIANO_PROFESSOR.visit.chain[1], EMILIANO_PROFESSOR.visit.chain[2],
        { skill: 'tx', text: 'An antibiotic and a painkiller, but no steroid nasal spray for the inflamed sinuses.' },
        { skill: 'mg', text: 'Advice that missed what he told you about his habits, and a review booked too soon.' },
        EMILIANO_PROFESSOR.visit.chain[5],
      ],
    },
    skills: {
      ...EMILIANO_PROFESSOR.skills,
      dm: { ...EMILIANO_PROFESSOR.skills.dm!, change: [
        { activity: 'Building a differential', text: 'Pertussis took one of your three places, and his story doesn’t fit it.', at: [E.pert, E.third],
          why: 'Whooping cough comes in fits of dry coughing, with a whoop as he breathes in or vomiting after, and it fades over weeks. His is a wet cough with yellow phlegm and a stuffy nose that has lasted 4 months. You choose three causes, so that place was taken from one that fits, and one common cause of a cough this long was left off.',
          do: 'For a cough this old, run through the common causes in the nose, the chest and the stomach, and give each place to one with a finding behind it.' },
      ] },
      doc: { ...EMILIANO_PROFESSOR.skills.doc!, change: [
        EMILIANO_PROFESSOR.skills.doc!.change[0],
        { ...EMILIANO_PROFESSOR.skills.doc!.change[1], do: 'For each choice, write one line naming the finding behind it.' },
        { ...EMILIANO_PROFESSOR.skills.doc!.change[2], text: 'Your history leaves out the answers that ruled out something serious.', do: 'You asked them well; write the important “no” answers too.' },
      ] },
      mg: { ...EMILIANO_PROFESSOR.skills.mg!, change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'Two of your pieces of advice make sense, but the one this patient needed was missing.', at: [E.stop, ...E.recs],
          why: 'Drinking enough and taking his medicine as prescribed make sense, and I agree with them. Cleaning surfaces is for stopping an infection spreading, and he has had this for months; CBT doesn’t touch what keeps his sinuses inflamed. The advice that fits him is in something he told you about his habits.',
          do: 'Go back to what he told you about smoking and vaping (History taking, questions 16 and 20). What would you ask him to change?' },
        { activity: 'Planning discharge and follow-up', text: 'A review in 2 days is too soon for his treatment.', at: [E.fu, E.fuKey],
          why: 'Treatment for the sinuses takes time to work. A review too soon comes before anything could have changed.',
          do: 'Book the review for when the right treatment should have had time to work.' },
      ] },
      // 19 Nov: Treatment names the medicine.
      tx: EMILIANO_PROFESSOR.skills.tx!,
    },
  },
}
const EMILIANO: StudentAttempt = {
  patient: 'emiliano-paris',
  date: '2026-10-29',
  time: '00:28:22',
  reportTotal: 77.2,
  happened: 'Emiliano Paris, 30, has had a wet cough with yellow phlegm and a stuffy nose for 4 months, since a cold. He has smoked for over 10 years and vapes now. A CT of the sinuses shows polyps and retention cysts: chronic sinusitis.',
  // Report components: Physical exam 100 · Emergent care 100, Differential 66.7, Lab tests 100, Working diagnosis 100,
  // Consultations 100 · Management plan 100, Hospital office management 100, Recommendations 0, Follow up 0 · Home
  // orders 100, Medications 0.
  scores: { ex: 100, dm: 93, mg: 50, tx: 50 },
  review: EMILIANO_REVIEW,
  doc: chartReview(EMILIANO_CHART, EMILIANO_ITEMS, {
    yours: {
      cc: 'Client has had a cough for 4 months after a cold.',
      sum: 'Client has a cough and stuffy nose. Wet cough and phlegm yellowish color and it is thick. 1 tsp amount of phlegm. Client is a smoker and vapes.',
    },
    given: { ddx: [E.sin, E.bron, E.pert], fdx: [E.sin], dec: [E.amox, E.ibu] },
    unmet: ['Thorough', 'Useful to the next doctor', 'Pulls the findings together', 'Up to date'],
    takeaway: 'The complaint and a short history are written. No reasons, no plan and no discharge note.',
  }),
  breakdown: EMILIANO_BREAKDOWN,
  professor: EMILIANO_PROFESSOR,
  coached: EMILIANO_COACHED,
}

/* ===== Melissa Moore · Migraine · report of 7 Nov 2026 ===== */
const L = {
  vit: ['Weight', ...VIT], head: [EXAM.ears, EXAM.eyes, EXAM.throat],
  neuro: ['Pupil light reflex', 'Eye movements', 'Tongue protrusion', 'Romberg test', 'Neck stiffness (nuchal rigidity)'],
  // The other 24 of the answer key's 29 neurological tests, as the case editor names them (Samyak, 17 Nov).
  neuroMore: ['Perceiving odours', 'Telling odours apart', 'Visual acuity', 'Visual fields', 'Pupil accommodation', 'Corneal reflex',
    'Face sensation', 'Face muscle strength', 'Palate inspection', 'Gag reflex', 'Tongue movements', 'Hearing',
    'Brudzinski sign', 'Kernig sign', 'Plantar reflex', 'Finger-to-finger test', 'Sternocleidomastoid strength', 'Trapezius strength',
    'Light touch: arms', 'Reflexes: arms', 'Elbow muscle strength', 'Light touch: legs', 'Reflexes: legs', 'Knee flexor and extensor strength'],
  ddx: ['Cluster headache', 'Tension headache', 'Migraine headache'],
  recs: ['Identify and avoid triggers', 'Increase physical activity', 'Stress rehabilitation', 'Cognitive rehabilitation'], monitor: 'Monitor for worsening symptoms',
  plan: 'Non-invasive', home: 'Send home', fu: 'Primary care provider in 2 weeks',
  acet: 'Acetaminophen 500 mg, as needed', nap: 'Naproxen 500 mg, as needed',
  prop: 'Propranolol 20 mg, twice a day', domp: 'Domperidone 10 mg, as needed',
}
const MELISSA_REVIEW: HistoryReview = {
  patient: 'melissa-moore',
  transcript: 'real',
  takeaway: 'You drew out a clear migraine story. You didn’t ask whether stress, noise or smells make it worse, whether she gets a warning before it, or the questions that rule out a dangerous sudden headache.',
  turns: [
    T(1, 'Hello, good morning. My name is Dr Amrita, the doctor on duty today. May I know your name, please?', 'Good morning, Dr. Amrita. My name is Melissa Moore.', 'relevant', 'good'),
    T(2, 'Thank you. How may I address you today?', 'You can call me Melissa.', 'relevant'),
    T(3, 'Okay, thank you, Melissa. Could you tell me what brings you to the clinic today?', 'I’ve had an annoying headache for the past 3 days.', 'required', 'good'),
    T(4, 'Oh, I’m so sorry to hear that. Could you describe the pain for me?', 'The pain feels deep and aching, with a pulsating sensation, usually starting on the side of my face up to my temple.', 'required', 'good'),
    T(5, 'Thanks for telling me. You said you’ve had this pain for the past 3 days. Is it continuous, or does it come and go?', 'It comes and goes, usually lasting about 1 to 2 hours each time.', 'relevant'),
    T(6, 'And what time of day is it, and what are you generally doing when this pain comes?', 'It doesn’t seem to be related to any particular time of day or activity; it just starts suddenly.', 'required', 'several'),
    T(7, 'Is it only the past 3 days, or have you had pain like this before?', 'I’ve experienced similar headaches before, around 3 or 4 times a month, but this one has been more annoying.', 'required', 'good'),
    T(8, 'You said you’ve had similar headaches before. Since when, how many months or years, have you had this problem?', 'I’ve been experiencing these headaches for the past few months.', 'relevant', 'good'),
    T(9, 'Did you take any medication for this headache?', 'I haven’t found any over-the-counter medications that actually work for the pain.', 'relevant'),
    T(10, 'Are you taking any other medication, for any other problem?', 'No, I’m not currently on any medication.', 'relevant'),
    T(11, 'May I know your age?', 'I am 28 years old.', 'relevant'),
    T(12, 'I ask this question of all my patients, so if you don’t feel comfortable you can skip it: are you using any birth control pills?', 'I’m not on birth control pills.', 'relevant'),
    T(13, 'Is there any history of similar headaches in your family: your parents, siblings or grandparents?', 'No, as far as I know, nobody in my family has had a similar problem.', 'relevant'),
    T(14, 'Have you had your blood pressure checked recently?', 'I don’t know; I haven’t had my blood pressure checked recently.', 'relevant'),
    T(15, 'Any history of high blood pressure in your family?', 'No, there’s no history of high blood pressure in my family.', 'relevant'),
    T(16, 'Does the pain come with any other symptom, like sweating, or does it move to any other part of the body?', 'No, the pain doesn’t move to any other part of my body, and I don’t experience sweating with it.', 'relevant', 'several'),
    T(17, 'Can you tell me how intense it is, on a scale of 1 to 10?', 'On a scale of 1 to 10, it’s about a 7 or 8.', 'required'),
    T(18, 'That is very intense. How does it affect your daily life? Do you have to stop what you’re doing, or rest? What do you do when you get this pain?', 'When I get this pain, I usually lie down with the curtains closed, which helps. It makes me want to stop what I’m doing.', 'required', 'good'),
    T(19, 'Do you also have any vomiting or nausea, or do you feel that light is too bright for you?', 'I feel nauseous but do not experience vomiting, and I do have sensitivity to light when the headache is really bad.', 'required', 'several'),
    T(20, 'Does anybody in your family have a history of migraines?', 'No, I don’t know of anyone in my family having a history of migraines.', 'repeat'),
    T(21, 'Do you think this pain happens more during your menstrual cycle?', 'I’m not sure if it’s related to my menstrual period, but I am on my period right now.', 'relevant'),
    T(22, 'Have you ever used recreational drugs?', 'No, I’ve never used recreational drugs.', 'relevant'),
    T(23, 'Do you drink or smoke?', 'I drink alcohol, usually a glass or two of wine on weekends, but I don’t smoke.', 'relevant'),
    T(24, 'When was your blood work last done?', 'I don’t know; I haven’t had blood work done recently.', 'relevant'),
    T(25, 'At home, do you live alone or with your family?', 'I live alone.', 'relevant'),
    T(26, 'Are you currently employed, or are you a student?', 'I’m currently employed as an actress.', 'relevant'),
    T(27, 'Is there any other complaint or problem that concerns you today?', 'No, the headache is my main concern today.', 'good'),
    T(28, 'Based on your history, I think this is most likely migraine. I’ll prescribe some medications and order some blood work, and we can meet after 2 weeks, if that’s okay.', 'That sounds good to me. Thank you!', 'good'),
    T(29, 'We also have a migraine support group in the community, where they teach you how to manage the condition and you can meet people with the same condition. Would you consider joining?', 'Yes, I would consider joining the migraine support group. Thank you for the suggestion!', 'good'),
    T(30, 'I’ll also give you a handout on how to manage your symptoms, what to avoid and what lifestyle changes you can make. Is that okay?', 'That sounds great! I would appreciate that.', 'good'),
  ],
  // [flag] "Yes, it does" is read as whether it stops her doing things (18); "Very definitely" as whether stress makes it
  // worse; "No, nothing really" as whether she gets a warning before it starts. Her chart says both of the last two.
  key: [
    { area: 'Presenting complaint', text: 'Why she’s come in', got: 'got', turns: [3], note: 'A headache for 3 days.' },
    { area: 'The current illness', text: 'When it started', got: 'got', turns: [3], note: '3 days ago.' },
    { area: 'The current illness', text: 'How it started', got: 'got', turns: [6], note: 'Suddenly.' },
    { area: 'The current illness', text: 'Whether she’s had it before', got: 'got', turns: [7], note: 'Yes, 3 or 4 times a month lately.' },
    { area: 'The current illness', text: 'Whether it stops her doing things', got: 'got', turns: [18], note: 'Yes.' },
    { area: 'The current illness', text: 'What helps', got: 'got', turns: [18], note: 'Lying down with the curtains closed.' },
    { area: 'The current illness', text: 'What makes it worse', got: 'unclear', turns: [19], note: 'Bright light, loud noise and strong smells. Only light came up.' },
    { area: 'The current illness', text: 'Whether stress makes it worse', got: 'missed', turns: [], note: 'Very definitely. Never asked.' },
    { area: 'The current illness', text: 'Where it is', got: 'got', turns: [4], note: 'The side of her face up to her temple.' },
    { area: 'The current illness', text: 'What the pain is like', got: 'got', turns: [4], note: 'Deep and aching.' },
    { area: 'The current illness', text: 'Whether it throbs', got: 'got', turns: [4], note: 'Pulsating.' },
    { area: 'The current illness', text: 'Whether she gets a warning before it starts', got: 'missed', turns: [], note: 'No. Never asked.' },
    { area: 'The current illness', text: 'How bad it is', got: 'got', turns: [17], note: '7 or 8 out of 10.' },
    { area: 'The current illness', text: 'Nausea', got: 'got', turns: [19], note: 'Yes.' },
    { area: 'The current illness', text: 'Vomiting or other symptoms', got: 'got', turns: [19], note: 'No, just the nausea.' },
  ],
  checks: [
    { id: 'introduce', met: true, turns: [1], note: '“My name is Dr Amrita, the doctor on duty today.”' },
    { id: 'consent', met: false, turns: [], note: 'You didn’t ask whether she was happy to answer some questions.' },
    { id: 'open', met: true, turns: [3], note: '“Could you tell me what brings you to the clinic today?”' },
    { id: 'cone', met: true, turns: [3, 4, 5], note: 'Open first, then the details of the pain.' },
    { id: 'one', met: false, turns: [6, 16, 19], note: 'Three questions asked two or three things at once.' },
    { id: 'plain', met: true, turns: [], note: 'Plain words throughout.' },
    { id: 'neutral', met: true, turns: [], note: 'No leading questions.' },
    { id: 'empathy', met: true, turns: [4, 18], note: '“I’m so sorry to hear that.” “That is very intense.”' },
    { id: 'ice', met: false, turns: [], note: 'You never asked what she thought was causing it, or what worried her.' },
    { id: 'signpost', met: false, turns: [13], note: 'You moved between topics without saying so.' },
    { id: 'summary', met: false, turns: [28], note: 'You gave your conclusion but never summed up what she’d told you.' },
    { id: 'closing', met: true, turns: [27, 28, 30], note: 'You asked if anything else concerned her and said what happens next.' },
    { id: 'followup', met: true, turns: [7, 8], note: 'When she said she’d had them before, you asked for how long.' },
    { id: 'order', met: false, turns: [13, 16, 20], note: 'Her family, then her symptoms again, then her family again.' },
    { id: 'redflag', met: false, turns: [6], note: 'She said it starts suddenly, and nothing ruled out a dangerous headache.' },
  ],
  // [src] well 1: key items where, what, throbs (4); well 2: followup (7, 8). change 1: redflag (6); change 2: key items
  // worse, stress, warning; change 3: check one (6, 16, 19). [flag] change 1's why.
  coach: {
    read: 'You elicited the defining features of migraine: unilateral, throbbing, with nausea and photophobia. For a sudden-onset headache, the history also needs the questions that exclude a secondary cause.',
    well: [
      { text: 'You asked her to describe the pain, and one answer gave you where it is, what it feels like and that it throbs.', at: [4] },
      { text: 'When she said she’d had these before, you asked how long, so you know it’s months of attacks, not a single new one.', at: [7, 8] },
    ],
    change: [
      { add: true, text: 'She said the pain starts suddenly, and you didn’t ask the questions that rule out a dangerous headache: the worst ever, a stiff neck, fever, changes in vision or weakness.', at: [6],
        why: 'A sudden headache can’t be called a migraine until bleeding and infection have been ruled out.',
        do: 'After any sudden headache, ask “Is this the worst headache you’ve ever had?”, then about neck stiffness, fever, vision and weakness.' },
      { add: true, text: 'You didn’t ask whether stress, noise or smells make it worse, or whether she gets any warning before it starts.', at: [19],
        why: 'Triggers and a warning are part of what makes the diagnosis, and triggers are what she can change.',
        do: 'Ask “What sets it off?” and “Do you get any warning before it starts?”' },
      { text: 'Several questions asked two or three things at once.', at: [6, 16, 19],
        why: 'She answered some parts and not others: light came up, noise and smells didn’t.',
        do: 'One question, one answer, then the next.' },
    ],
    next: 'With any headache, rule out the dangerous kind before you name the common one.',
  },
}
const MELISSA_BREAKDOWN: CaseBreakdown = {
  source: 'case',
  comps: [
    { takeaway: MELISSA_REVIEW.takeaway, groups: [g('This visit', [])] },
    {
      takeaway: 'Vital signs, the head and five neurological tests, all in the answer key. The rest of the neurological examination wasn’t done: 24 more special exams, and four base exams.',
      groups: [
        g('Base exams', [...[...L.vit, ...L.head].map((t) => done(t, 'Correct')), missed(EXAM.nose),
          done(EXAM.light, 'Correct'), missed(EXAM.deep), missed(EXAM.perc), missed(EXAM.ausc)]),
        g('Special exams', [...L.neuro.map((t) => done(t, 'Correct')), ...L.neuroMore.map((t) => missed(t))]),
      ],
    },
    {
      takeaway: 'The right differential and the right diagnosis.',
      groups: [
        g('Differential diagnosis', L.ddx.map((t) => done(t, 'Correct'))),
        g('Working diagnosis', [done(L.ddx[2], 'Correct')]),
      ],
    },
    {
      takeaway: 'Sent home with a review in 2 weeks. Watching for worse symptoms makes sense, but the answer key’s four pieces of advice were missing.',
      groups: [
        g('Management plan', [done(L.plan, 'Correct')]),
        g('Hospital or office management', [done(L.home, 'Correct')]),
        g('Recommendations', [...L.recs.map((t) => missed(t)), fair(L.monitor)]),
        g('Follow-up', [done(L.fu, 'Correct')]),
      ],
    },
    {
      takeaway: 'Pain relief was right. Nothing to prevent the attacks and nothing for the nausea: no propranolol and no domperidone.',
      groups: [
        g('Medications', [done(L.acet, 'Accepted'), done(L.nap, 'Accepted'),
          { ...missed(L.prop), note: 'Accepted in its place: metoprolol, amitriptyline or nortriptyline.' },
          { ...missed(L.domp), note: 'Accepted in its place: metoclopramide.' }]),
        g('Home orders', [done('Activity: as tolerated', 'Accepted'), done('Diet: as tolerated, no restriction', 'Correct')]),
      ],
    },
  ],
}
// [flag] DRAFT. Her case has no tests, so the results item asks why none were needed. The advice is general (the
// answer key's four aren't named in the export).
const MELISSA_CHART = chartFields({
  cc: 'Headache for 3 days, one-sided and throbbing, with nausea; similar headaches 3 to 4 times a month for months.',
  sum: 'Sudden onset 3 days ago at work. Starts at the side of the face and spreads to the temple; deep, aching and pulsating, 7 to 8 out of 10. Comes and goes, 1 to 2 hours at a time. Nausea without vomiting; light, noise and strong smells make it worse; stress makes it worse. No warning before it starts. Lying down in the dark helps; over-the-counter painkillers haven’t. Attacks 3 to 4 times a month, more often lately. No medicines; not on the pill. 1 to 2 glasses of wine at weekends; doesn’t smoke. No family history of migraine.',
  hyp: '1. Migraine: one-sided, throbbing, with nausea and light sensitivity, eased by a dark room. 2. Tension headache: stress makes it worse. 3. Cluster headache: one-sided, near the temple, attacks of 1 to 2 hours.',
  pes: 'Vital signs normal: temperature 37.2, pulse 72, blood pressure 115/75, oxygen 100%. Full neurological exam normal: cranial nerves, pupils, eye movements, fundi, power, tone, reflexes, sensation, coordination, gait and Romberg; no neck stiffness.',
  pe: 'No emergent care: normal exam, no fever, no neck stiffness.',
  ddx: 'Migraine leads: one-sided, throbbing, nausea, light sensitivity, and a dark room helps. Tension: usually both sides and pressing, not throbbing. Cluster: usually shorter, around one eye, with a red, watery eye.',
  lab: 'No tests or scan: a typical migraine with a normal neurological exam and no warning signs.',
  fdx: 'Migraine without aura: recurring one-sided, throbbing headaches with nausea and light sensitivity, no warning, and a normal neurological exam.',
  mgmt: 'Home: normal exam and no warning signs. Primary care in 2 weeks to review the preventive medicine and her headache diary.',
  dec: 'Ibuprofen as needed for attacks; domperidone for the nausea. Propranolol 20 mg twice a day to prevent attacks, at 3 to 4 a month. Advice: find and avoid her triggers, more physical activity, and stress and cognitive rehabilitation.',
  dis: 'Migraine without aura. Ibuprofen as needed, a few days a week at most; domperidone for nausea; propranolol twice a day to prevent attacks. Keep a headache diary and avoid her triggers. Primary care in 2 weeks. Come back at once for the worst headache of her life, a stiff neck, fever, weakness or changes in vision.',
}, { lab: ['Lab Tests', 'Why no tests'] })
const MELISSA_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Headache for 3 days', /3 days|three days/i), el('sum', 'One-sided and throbbing', /side|pulsat|throb/i), el('sum', 'Nausea', /nause/i), el('sum', 'How bad: 7 to 8', /7|8\/10/)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'Attacks 3 to 4 a month', /3-4|3 or 4|times (per|a) month/i), el('sum', 'What makes it worse', /stress|light|sound|noise/i), el('sum', 'Medicines and the pill', /medic|birth control|pill/i), el('sum', 'Alcohol and smoking', /wine|alcohol|smok/i)] },
  ...reasonItems({
    hyp: [el('hyp', 'Migraine', /migraine/i), el('hyp', 'Tension headache', /tension/i), el('hyp', 'Cluster headache', /cluster/i)],
    exam: [el('pe', 'Vital signs', /temp|pulse|blood pressure/i), el('pe', 'Neurological exam', /neuro|cranial|reflex/i), el('pe', 'No neck stiffness', /neck/i)],
    ddx: [el('ddx', 'Why migraine leads', /migraine/i), el('ddx', 'Why not tension', /tension/i), el('ddx', 'Why not cluster', /cluster/i)],
    lab: [el('lab', 'Why no tests or scan', /normal|no (scan|test|imaging)/i)],
    fdx: [el('fdx', 'The features', /side|throb|pulsat|nause|light/i), el('fdx', 'A normal exam', /normal/i)],
    mgmt: [el('mgmt', 'Why home', /home|normal/i), el('mgmt', 'Why review in 2 weeks', /2 weeks|two weeks/i)],
    tx: [el('dec', 'Treating the attack', /ibuprofen|naproxen|acetaminophen|pain/i), el('dec', 'The nausea', /nause|domperidone/i), el('dec', 'Preventing attacks', /prevent|propranolol/i)],
  }, 'Why no tests'),
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis', /migraine/i), el('dis', 'Medicines', /acetaminophen|naproxen|ibuprofen/i), el('dis', 'Follow-up in 2 weeks', /2 weeks|two weeks/i), el('dis', 'When to come back', /come back|return|worse/i)] },
]
const MELISSA_PROFESSOR: Professor = {
  // [src] chain: hx check redflag; ex neuro tests missed; dm all correct; tx Propranolol, Domperidone missed; mg recs
  // missed; doc reasons missing, dis partly. strength: dm 100.
  visit: {
    opening: 'You recognised migraine from a well-taken history. The next steps are to exclude a secondary cause and to address how often the attacks occur.',
    chainKind: 'chain',
    chain: [
      { skill: 'hx', text: 'You drew out a clear migraine story, but didn’t rule out a dangerous sudden headache.' },
      { skill: 'ex', text: 'Five neurological tests, where the case asks for the full neurological exam.' },
      { skill: 'dm', text: 'The right differential and the right diagnosis.' },
      { skill: 'tx', text: 'Pain relief, but nothing to prevent the attacks or ease the nausea.' },
      { skill: 'mg', text: 'Sent home with a review, but almost no advice for living with migraine.' },
      { skill: 'doc', text: 'And a chart with no reasons, and a discharge note that doesn’t name the diagnosis.' },
    ],
    oneThing: 'Before you call a headache a migraine, rule out the dangerous kind, in your questions and in your exam.',
    strength: 'Your strongest skill was decision making: the right differential and the right diagnosis.',
  },
  skills: {
    // [src] change 1: every reasons item missing; change 2: item dis partly (no diagnosis, no when to come back).
    doc: {
      read: 'The chart records her history in full. It needs the reasoning behind your decisions, and the discharge note needs to state the diagnosis.',
      well: [{ text: 'Your history is thorough: where it hurts, what it feels like, what comes with it, how often, and what helps.', at: ['item:cc', 'item:bg'] }],
      change: [
        { activity: 'Documentation', add: true, text: 'None of the reasons are written: hypotheses, exam, differential, diagnosis, plan or treatment.', at: REASONS,
          why: 'Your diagnosis was right, but nothing in the chart shows why it’s migraine and not something worse.',
          do: 'One line per choice: “Migraine: one-sided, throbbing, nausea and light sensitivity, normal neurological exam.”' },
        { activity: 'Documentation', add: true, text: 'Your discharge note never says it’s a migraine, or what should bring her back sooner.', at: ['item:dis'],
          why: 'The next doctor reads the discharge note first. Without the diagnosis and the warning signs, it can’t guide them or her.',
          do: 'Start the note with the diagnosis, and end it with what should bring her back sooner.' },
      ],
      next: 'Write the reason next to every choice, and name the diagnosis in the discharge note.',
    },
    // [src] well: the 5 neuro tests; change 1: the 24 unnamed neuro tests; change 2: nose, deep palpation, percussion,
    // auscultation. [flag] change 2's why.
    ex: {
      read: 'Everything you examined was relevant, and you checked for neck stiffness. For a headache, the neurological examination is central, and most of it was not done.',
      well: [{ text: 'You checked her pupils, eye movements, balance and neck stiffness: the start of the exam that rules out something serious behind a headache.', at: L.neuro }],
      change: [
        { add: true, text: 'Most of the neurological examination wasn’t done: 24 of the 29 tests in the answer key.', at: L.neuroMore,
          why: 'You can call this a migraine and send her home only if the neurological exam is normal. With five tests, you can’t say it is.',
          do: 'Work through it in order: cranial nerves, power, tone, reflexes, sensation, coordination and gait.' },
        { add: true, text: 'You didn’t look in her nose, or examine her chest and abdomen.', at: [EXAM.nose, EXAM.deep, EXAM.perc, EXAM.ausc],
          why: 'A complete examination identifies causes of headache outside the head.',
          do: 'Finish the base exams even when the problem seems to be in the head.' },
      ],
      next: 'For a headache, complete the full neurological examination.',
    },
    dm: {
      read: 'You named migraine and kept cluster and tension headaches on the list: the right three for her story.',
      well: [{ text: 'Your differential holds the three common headaches, and her story (one side, throbbing, nausea, light) points to the one you chose.', at: L.ddx, activity: 'Building a differential' }],
      change: [],
      next: 'Add the one dangerous cause you’re ruling out, and say what rules it out.',
    },
    // [src] well: home, follow-up; change: the 4 recommendations missed + Monitor extra.
    mg: {
      read: 'Discharge with a review in two weeks was appropriate. She needs more advice for managing migraine at home.',
      well: [{ text: 'You sent her home and booked her back with her primary care provider in two weeks.', at: [L.plan, L.home, L.fu], activity: 'Planning discharge and follow-up' }],
      change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'Watching for worse symptoms makes sense; the answer key also has four more pieces of advice.', at: [...L.recs, L.monitor],
          why: 'I agree she should watch for worse symptoms. But migraines that come 3 or 4 times a month are managed at home, between attacks. What she does there matters as much as the medicine.',
          do: 'Add the four: find and avoid her triggers (her period, wine and cheese), more physical activity, and rehabilitation for stress and for how she thinks about the pain.' },
      ],
      next: 'Send every patient home with what to do, what to avoid and what should bring them back sooner.',
    },
    // [src] well: acetaminophen, naproxen; change 1: Propranolol; change 2: Domperidone; change 3 (unscored): two pain
    // relievers with no limit (case objective: "preventing excessive use of medications"). [flag] change 3.
    tx: {
      read: 'Her analgesia was appropriate. The frequency of her migraines (3 or 4 a month) and the associated nausea were not treated.',
      well: [{ text: 'You gave her pain relief that works for migraine, and both were accepted.', at: [L.acet, L.nap] }],
      change: [
        { add: true, text: 'Nothing to prevent the attacks. The answer key gives propranolol 20 mg twice a day.', at: [L.prop],
          why: 'At 3 or 4 attacks a month, and getting more frequent, she needs treatment that reduces the attacks as well as relief when they come.',
          do: 'When attacks come several times a month, start a preventive medicine, and say how long it takes to work.' },
        { add: true, text: 'Nothing for the nausea. The answer key gives domperidone 10 mg as needed.', at: [L.domp],
          why: 'She feels sick with every attack, and nausea can stop pain tablets from working.',
          do: 'Treat each symptom she told you about.' },
        { text: 'Acetaminophen and naproxen were both prescribed for the same pain, with no limit.', at: [L.acet, L.nap], unscored: true,
          why: 'Two pain relievers as needed, with no plan for which first, is how people end up taking too much, and too much can turn migraines into daily headaches.',
          do: 'Choose one, give the most she can take in a day, and limit it to a few days a week.' },
      ],
      next: 'For a headache that keeps coming back, treat the attack, the symptoms that come with it, and how often it comes.',
    },
  },
}
const MELISSA_COACHED: Coached = {
  takeaways: [
    'You drew out most of her headache story. Not asked: the worst ever, a stiff neck, fever, vision changes or weakness after a sudden start; what sets it off; and any warning before it.',
    'Everything you examined was right. Most of the neurological examination wasn’t done, and neither were her nose, chest and abdomen.',
    MELISSA_BREAKDOWN.comps[2].takeaway,
    'Sent home with a review in 2 weeks. Watching for worse symptoms makes sense, but the four pieces of advice this patient needed were missing.',
    'Pain relief was right. Not prescribed: propranolol 20 mg twice a day to prevent the attacks, and domperidone 10 mg as needed for the nausea.',
  ],
  // 19 Nov: History names what wasn't asked.
  hxCoach: { ...MELISSA_REVIEW.coach, change: [
    MELISSA_REVIEW.coach.change[0], MELISSA_REVIEW.coach.change[1],
    { ...MELISSA_REVIEW.coach.change[2], why: 'She answered some parts and not others, so part of what you asked never came back.' },
  ] },
  professor: {
    visit: {
      ...MELISSA_PROFESSOR.visit,
      chain: [
        MELISSA_PROFESSOR.visit.chain[0],
        { skill: 'ex', text: 'A start on the neurological exam; cranial nerves, power, tone, reflexes, sensation and gait weren’t done.' },
        MELISSA_PROFESSOR.visit.chain[2],
        { skill: 'tx', text: 'Pain relief, but no propranolol to prevent the attacks and no domperidone for the nausea.' },
        MELISSA_PROFESSOR.visit.chain[4], MELISSA_PROFESSOR.visit.chain[5],
      ],
    },
    skills: {
      ...MELISSA_PROFESSOR.skills,
      doc: { ...MELISSA_PROFESSOR.skills.doc!, change: [
        { ...MELISSA_PROFESSOR.skills.doc!.change[0], do: 'For each choice, write one line naming the finding behind it.' },
        { ...MELISSA_PROFESSOR.skills.doc!.change[1], text: 'Your discharge note leaves out two things the next doctor reads first.', do: 'Check your note says what she has, and what should bring her back sooner.' },
      ] },
      // 19 Nov: the exam names what wasn't done.
      ex: MELISSA_PROFESSOR.skills.ex!,
      mg: { ...MELISSA_PROFESSOR.skills.mg!, change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'Watching for worse symptoms makes sense, but the four pieces of advice this patient needed were missing.', at: [...L.recs, L.monitor],
          why: 'I agree she should watch for worse symptoms. But migraines this frequent are managed at home, between attacks.',
          do: 'Go back to what she told you about her period and about alcohol (History taking, questions 21 and 23) for what might set her attacks off. Then think about what she could add to her week, and what support would help her cope with the attacks and what drives them.' },
      ] },
      // 19 Nov: Treatment names the medicines.
      tx: MELISSA_PROFESSOR.skills.tx!,
    },
  },
}
const MELISSA: StudentAttempt = {
  patient: 'melissa-moore',
  date: '2026-11-07',
  time: '01:06:33',
  reportTotal: 79.9,
  happened: 'Melissa Moore, 28, has had a sudden, one-sided, throbbing headache for 3 days, with nausea and light sensitivity, and similar attacks 3 or 4 times a month: migraine.',
  // Report components: Physical exam 44.3 · Differential 100, Working diagnosis 100 · Management plan 100, Hospital
  // office management 100, Recommendations 0, Follow up 100 · Home orders 100, Medications 33.3.
  scores: { ex: 44, dm: 100, mg: 75, tx: 67 },
  review: MELISSA_REVIEW,
  doc: chartReview(MELISSA_CHART, MELISSA_ITEMS, {
    yours: {
      cc: 'Patient presents to clinic complaining of annoying headache that started 3 days ago while at work.',
      sum: 'Patient presents to clinic with symptoms of a 7-8/10 pain, non radiating, no vision changes. The headache started 3 days ago while she was at work as an actress. She reports the headache started suddenly, the pain starts on the side of her face and moves to the temporal region and progresses to all of head pain. She experiences nausea with no vomiting, she has no neck stiffness, no dizziness, no LOC, no loss of sensation, no body tremors or shaking, no fever or chills, sensitivity to light, sound and strong smells. She does not experience any warning signs before the headache starts. Patient states the headaches come and go and usually last for 1-2 hours. The headaches do not get worse with coughing, sneezing or change in positioning of head or neck. She has tried over the counter medication but has found no relief. Stress makes the headache worse and disclosed she is not currently experiencing any stressors at the moment. No history of head injuries, no past medical history, no taking any medications or using herbal supplements, no known allergies, up to date on vaccinations, no family medical history was disclosed. She does not smoke or use recreational drugs. She does drink 1-2 glasses of wine per week on the weekends. She disclosed that she did drink wine and ate a lot of cheese a few days prior to the start of her headache. She also disclosed the headaches have been happening 3-4 times per month. She has not noticed any correlation with her headaches to her menstrual cycle but is currently menstruating and has regular menstrual periods.',
      dis: 'Melissa is a pleasant 28 year old actress that has been experiencing 7-8/10 non radiating headaches with photophobia, phonophobia and nausea without vomiting for 3 days. Her physical examination was unremarkable with no signs of infection or intracranial irritation. She has been discharged with prescription for acetaminophen 500mg Q 4-6 hours and naproxen 500mg every 8 hours for pain management. She was instructed to follow up with her primary care provider in 2 weeks.',
    },
    given: { ddx: L.ddx, fdx: [L.ddx[2]], dec: [L.acet, L.nap] },
    unmet: ['Succinct', 'Organised', 'Pulls the findings together'],
    takeaway: 'A thorough history and a discharge note, but no reasons for any choice, and the note never names the diagnosis.',
  }),
  breakdown: MELISSA_BREAKDOWN,
  professor: MELISSA_PROFESSOR,
  coached: MELISSA_COACHED,
}

/* ---------- Two written attempts (17 Nov, Samyak: "can you make 2 more debrief for 2 differnet patients where the
   overall score for one case is 100% or close to it and the second one where its around 80%. for the full score it
   should have a good documentation as well"). Not real students: the conversations, selections and charts were
   written for the prototype to show a strong visit (Adha Hunt, 99%) and a good one with gaps (Peter White, 80%). The
   answer keys are the cases' own; the professor's feedback is written to the oncall-professor-feedback skill.
   - Adha Hunt: every answer-key name comes from her full export (reference/data/Adha-Hunt-case.json, with catalogue
     names). Her lab values, colonoscopy and biopsy are the case's.
   - Peter White: his export gives ids only for the diagnoses, the 10 neurological tests and the 4 recommendations.
     [flag] Names are our reading, to confirm on the case editor: diagnoses and recommendations from the catalogue's
     alphabetical id order (Melissa's named ones fit it: cluster, migraine, tension; her four recommendations), so
     656e77cc…ee55 = Brain tumour (correct), …f06b = Temporal arteritis (incorrect); 656a7f8c…2cd6 = Increase
     physical activity, …2d15 = Reduce alcohol intake, …2da5 = Stop smoking, …2dcc = Track headache triggers. The
     neurological tests from the id order of Melissa's 29 (cranial nerves first): visual acuity, visual fields, pupil
     light reflex, pupil accommodation, then neck stiffness, Brudzinski, Kernig, plantar reflex, finger-to-finger,
     Romberg. The case file holds no exam results, so his charts say the exam was normal, as Melissa's do. */

/* ===== Adha Hunt · Crohn’s disease · written attempt, 99% ===== */
const A = {
  vit: ['Pulse', 'Blood pressure', 'Respiratory rate', 'Temperature', 'Weight', 'Oxygen saturation'],
  head: [EXAM.nose, EXAM.throat], belly: [EXAM.light, EXAM.deep, EXAM.perc, EXAM.ausc],
  organs: ['Liver percussion', 'Liver palpation', 'Spleen palpation'], dre: 'Digital rectal examination', nodes: 'Inguinal lymph nodes',
  ddx: ['Crohn’s disease', 'Ulcerative colitis', 'Infection of the small intestine or colon'],
  labs: ['CBC and differential', 'Kidney function tests', 'Coagulation tests', 'Electrolyte panel', 'Liver function tests', 'Acute phase reactants', 'Rheumatology profile', 'Stool analysis', 'Colonoscopy with biopsy'],
  gi: 'Gastroenterology', home: 'Send home', fu: 'Primary care provider in 1 month',
  bud: 'Budesonide 9 mg, once a day', sulfa: 'Sulfasalazine 500 mg enteric-coated, three times a day',
}
const ADHA_REVIEW: HistoryReview = {
  patient: 'adha-hunt',
  transcript: 'sample',
  takeaway: 'You found everything the case needed: the pain, the change in her bowels, the night-time diarrhoea, the weight loss and the tiredness.',
  turns: [
    T(1, 'Hello, I’m one of the doctors in the clinic today. Is it all right if I ask you some questions about what’s brought you in?', 'Yes, of course.', 'relevant', 'good'),
    T(2, 'Thank you. What seems to be the problem today?', 'I’ve been suffering from pain in my stomach for a long time.', 'required', 'good'),
    T(3, 'I’m sorry to hear that. When did the pain start?', 'It started a couple of months ago.', 'required'),
    T(4, 'Did it come on suddenly, or gradually?', 'When it started, it was gradually.', 'required'),
    T(5, 'Where in your belly is it?', 'On my right side and lower down on my belly.', 'relevant'),
    T(6, 'Can you describe what the pain feels like?', 'It feels like a crampy and severe dull pain. Sometimes it is more sharp.', 'required'),
    T(7, 'Does it come and go?', 'Yes.', 'required'),
    T(8, 'When it comes, how long does it last?', 'It usually lasts for a couple of hours.', 'relevant', 'good'),
    T(9, 'Do you have any pain at the moment?', 'I don’t have any pain now.', 'required'),
    T(10, 'When it’s there, how bad is it, from 1 to 10, where 10 is the worst pain you’ve ever had?', 'It is not too bad right now, but it varies from 4 to 8.', 'required'),
    T(11, 'Has it changed since it first started?', 'Yes, recently it has gotten more severe and painful.', 'relevant'),
    T(12, 'Do meals make it worse?', 'Sometimes.', 'relevant'),
    T(13, 'Thank you. I’d like to ask about your bowels now. Have you noticed any change in your bowel habits?', 'Yes, I am going more frequently these days.', 'required', 'good'),
    T(14, 'How often are you going?', 'At least three times a day.', 'required'),
    T(15, 'Do you have diarrhoea?', 'Yes, and sometimes constipation too. This has also been going on for weeks now.', 'required'),
    T(16, 'Does it stay the same, or come and go?', 'Yes, it varies with the diarrhea.', 'required'),
    T(17, 'What is the stool like when it’s loose: soft, watery, greasy?', 'Yes, loose and watery sometimes when I have diarrhea.', 'required'),
    T(18, 'Do you ever have diarrhoea at night?', 'Sometimes.', 'required', 'good'),
    T(19, 'Have you seen any blood in the stool?', 'No.', 'required'),
    T(20, 'Any mucus?', 'No.', 'required'),
    T(21, 'Do you get cramps when you open your bowels?', 'No, mostly before or after but not during pooping.', 'required'),
    T(22, 'How has your weight been, and your appetite?', 'I have lost a couple pounds, and my appetite is not good at the moment.', 'required', 'several'),
    T(23, 'Do you feel tired?', 'Yes. My energy is lower than before.', 'required'),
    T(24, 'Have you had a fever?', 'No.', 'relevant'),
    T(25, 'Have you travelled anywhere recently?', 'No.', 'relevant'),
    T(26, 'Are you taking any medicines at the moment?', 'No.', 'relevant'),
    T(27, 'Has anyone in your family had a similar problem?', 'No.', 'relevant'),
    T(28, 'Do you smoke?', 'No.', 'relevant'),
    T(29, 'What do you think might be going on? Is there anything you’re worried about?', 'I don’t really know. I’m worried it’s something serious, because it has gone on so long.', 'good'),
    T(30, 'That’s understandable after this long, and we’ll find out. Let me check I have it right: for a couple of months, crampy pain low on the right that comes and goes, 4 to 8 out of 10 and worse lately; going at least three times a day, loose at times, sometimes at night, no blood; a couple of pounds lost, and you feel tired. Is that right?', 'Yes, that’s right.', 'good'),
    T(31, 'Thank you. I’d like to examine you now, then run some blood and stool tests and arrange a look inside your bowel. Is there anything else you want to ask before we start?', 'No, thank you.', 'good'),
  ],
  // The case's 18 required items, in its own order. Wording is ours; the export gives each question's text.
  key: [
    { area: 'Presenting complaint', text: 'Why she’s come in', got: 'got', turns: [2], note: 'Abdominal pain for a long time.' },
    { area: 'The current illness', text: 'When it started', got: 'got', turns: [3], note: 'A couple of months ago.' },
    { area: 'The current illness', text: 'Whether she has pain now', got: 'got', turns: [9], note: 'Not right now.' },
    { area: 'The current illness', text: 'How it started', got: 'got', turns: [4], note: 'Gradually.' },
    { area: 'The current illness', text: 'Whether the pain comes and goes', got: 'got', turns: [7], note: 'Yes.' },
    { area: 'The current illness', text: 'What the pain is like', got: 'got', turns: [6], note: 'Crampy and dull, sometimes sharp.' },
    { area: 'The current illness', text: 'How bad it is', got: 'got', turns: [10], note: '4 to 8 out of 10.' },
    { area: 'The current illness', text: 'Whether her bowel habits have changed', got: 'got', turns: [13], note: 'Going more often.' },
    { area: 'The current illness', text: 'How often she goes', got: 'got', turns: [14], note: 'At least three times a day.' },
    { area: 'The current illness', text: 'Diarrhoea', got: 'got', turns: [15], note: 'Yes, sometimes with constipation.' },
    { area: 'The current illness', text: 'Whether the bowel symptoms come and go', got: 'got', turns: [16], note: 'They vary with the diarrhoea.' },
    { area: 'The current illness', text: 'What the stool is like', got: 'got', turns: [17], note: 'Loose and watery at times.' },
    { area: 'The current illness', text: 'Mucus in the stool', got: 'got', turns: [20], note: 'No.' },
    { area: 'The current illness', text: 'Cramps with bowel movements', got: 'got', turns: [21], note: 'Before or after, not during.' },
    { area: 'Warning signs', text: 'Diarrhoea at night', got: 'got', turns: [18], note: 'Sometimes.' },
    { area: 'Warning signs', text: 'Blood in the stool', got: 'got', turns: [19], note: 'No.' },
    { area: 'Warning signs', text: 'Tiredness', got: 'got', turns: [23], note: 'Yes.' },
    { area: 'Warning signs', text: 'Weight change', got: 'got', turns: [22], note: 'A couple of pounds lost.' },
  ],
  checks: [
    { id: 'introduce', met: true, turns: [1], note: '“I’m one of the doctors in the clinic today.”' },
    { id: 'consent', met: true, turns: [1], note: '“Is it all right if I ask you some questions?”' },
    { id: 'open', met: true, turns: [2], note: '“What seems to be the problem today?”' },
    { id: 'cone', met: true, turns: [2, 3, 4, 5, 6], note: 'Open first, then the details of the pain.' },
    { id: 'one', met: false, turns: [22], note: 'Weight and appetite in one question.' },
    { id: 'plain', met: true, turns: [], note: 'Plain words throughout.' },
    { id: 'neutral', met: true, turns: [], note: 'No leading questions.' },
    { id: 'empathy', met: true, turns: [3, 30], note: '“I’m sorry to hear that.” “That’s understandable after this long.”' },
    { id: 'ice', met: true, turns: [29], note: 'You asked what she thought was going on and what worried her.' },
    { id: 'signpost', met: true, turns: [13], note: '“I’d like to ask about your bowels now.”' },
    { id: 'summary', met: true, turns: [30], note: 'You summed up only what she’d told you and checked it back.' },
    { id: 'closing', met: true, turns: [31], note: 'You said what happens next and asked if she had questions.' },
    { id: 'followup', met: true, turns: [7, 8], note: 'When she said it comes and goes, you asked how long it lasts.' },
    { id: 'order', met: true, turns: [2, 13, 24], note: 'The pain, then her bowels, then the rest of her history.' },
    { id: 'redflag', met: true, turns: [18, 19, 22], note: 'Night-time diarrhoea, blood and weight loss: the signs that point to an inflammatory cause.' },
  ],
  // [src] well 1: the pain items (3–10); well 2: redflag (18, 19, 22). change: check one (22).
  coach: {
    read: 'You turned a vague, months-long history of abdominal pain into a clear account: where, how long, what her bowels are doing, and the features that make a simple gastroenteritis unlikely.',
    well: [
      { text: 'You took the pain apart one question at a time: when, how it started, where, what it feels like, how long, how bad.', at: [3, 4, 5, 6, 8, 10] },
      { text: 'You asked about diarrhoea at night, blood and weight, the answers that told you this needed investigating.', at: [18, 19, 22] },
    ],
    change: [
      { text: 'You asked about her weight and her appetite in one question.', at: [22],
        why: 'She answered both this time. With a patient who answers less, the weight, the warning sign, is the half that gets lost.',
        do: 'Ask about weight on its own: “Have you lost any weight without trying?”' },
    ],
    next: 'You have the whole story. Try reaching it in fewer questions, letting your likeliest causes choose the next one.',
  },
}
const ADHA_BREAKDOWN: CaseBreakdown = {
  source: 'case',
  comps: [
    { takeaway: ADHA_REVIEW.takeaway, groups: [g('This visit', [])] },
    {
      takeaway: 'Vital signs, the whole abdomen with her liver and spleen, the rectal examination and her groin lymph nodes: everything in the answer key, nothing extra.',
      groups: [
        g('Base exams', [...A.vit, ...A.head, ...A.belly].map((t) => done(t, 'Correct'))),
        g('Special exams', [...A.organs, A.dre, A.nodes].map((t) => done(t, 'Correct'))),
      ],
    },
    {
      takeaway: 'No emergency care, the right differential, all nine tests, the right diagnosis and the right referral.',
      groups: [
        g('Emergent care', [done('Emergent care: not needed', 'Correct')]),
        g('Differential diagnosis', A.ddx.map((t) => done(t, 'Correct'))),
        g('Lab tests', A.labs.map((t) => done(t, 'Correct'))),
        g('Working diagnosis', [done(A.ddx[0], 'Correct')]),
        g('Consultations', [done(A.gi, 'Correct')]),
      ],
    },
    {
      takeaway: 'Sent home with her primary care provider in a month, as the answer key asks.',
      groups: [
        g('Hospital or office management', [done(A.home, 'Correct')]),
        g('Follow-up', [done(A.fu, 'Correct')]),
      ],
    },
    {
      takeaway: 'Both medicines in the answer key, and the right orders.',
      groups: [
        g('Medications', [{ ...done(A.bud, 'Correct'), note: 'Also accepted: prednisolone 50 mg once a day.' }, done(A.sulfa, 'Correct')]),
        g('Home orders', [done('Activity: as tolerated', 'Correct'), done('Diet: as tolerated, no restriction', 'Correct')]),
      ],
    },
  ],
}
// [flag] DRAFT gold standard, awaiting a doctor. History, vital signs, results, colonoscopy and biopsy are the case's;
// the exam names what was examined, not findings (the export records none).
const ADHA_CHART = chartFields({
  cc: 'Crampy right lower belly pain for a couple of months, coming and going, with diarrhoea at least three times a day.',
  sum: 'Came on gradually. Crampy, dull, sometimes sharp pain low on the right, 4 to 8 out of 10, lasting a couple of hours, worse lately and sometimes after meals; none right now. Going at least three times a day, loose and watery at times, alternating with constipation, sometimes at night. No blood or mucus. Tired, poor appetite, a couple of pounds lost. No fever. No travel, no medicines, no previous illness or surgery. No family history of bowel disease. Doesn’t smoke or drink.',
  hyp: '1. Crohn’s disease: months of right lower pain, diarrhoea at night and weight loss. 2. Ulcerative colitis: chronic diarrhoea in a young adult, though no blood. 3. Infection of the small intestine or colon: diarrhoea, though too long-lasting and no travel.',
  pes: 'Temperature 37.8, pulse 92, blood pressure 105/82, oxygen 100%. Weight 54 kg at 173 cm, BMI about 18. Abdomen examined: look, listen, tap and feel, with the liver and spleen; rectal examination and groin lymph nodes.',
  pe: 'No emergent care: vital signs stable.',
  ddx: 'Crohn’s leads: right lower pain, diarrhoea at night and weight loss over months. Ulcerative colitis: less likely with no blood or mucus. Infection: less likely after months with no travel; stool tests to check.',
  lab: 'Haemoglobin 106: anaemia. CRP 24: inflammation. Stool white and red cells raised; C. difficile, ova and parasites negative, culture no growth: inflammation, not the infections tested. Colonoscopy: patchy colonic inflammation and deep longitudinal ulcers in the terminal ileum; biopsy: granulomas, compatible with Crohn’s. Liver, kidney and clotting tests normal.',
  fdx: 'Crohn’s disease: deep ulcers in the terminal ileum with granulomas on biopsy, after months of pain, diarrhoea and weight loss, with anaemia and a raised CRP.',
  mgmt: 'Home: vital signs stable. Gastroenterology referral for the new diagnosis. Primary care in 1 month to review her symptoms and blood count.',
  dec: 'Budesonide 9 mg once a day for the inflammation in the ileum, for 7 days as the case gives it, then review. Sulfasalazine 500 mg three times a day for the colonic inflammation. Activity and diet as tolerated.',
  dis: 'Crohn’s disease of the terminal ileum and colon, confirmed on biopsy. Budesonide 9 mg once a day and sulfasalazine 500 mg three times a day. Referred to gastroenterology. Primary care in 1 month. Come back sooner for blood in the stool, worse pain, fever or vomiting.',
})
const ADHA_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Abdominal pain', /pain/i), el('cc', 'For months', /month/i), el('cc', 'Low on the right', /right/i), el('cc', 'Diarrhoea', /diarrh/i)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'Diarrhoea at night', /night/i), el('sum', 'Weight loss and tiredness', /pound|weight|tired/i), el('sum', 'No blood or mucus', /blood/i), el('sum', 'Travel, medicines and family', /travel|medicine|family/i)] },
  ...reasonItems({
    hyp: [el('hyp', 'Crohn’s disease', /crohn/i), el('hyp', 'Ulcerative colitis', /ulcerative/i), el('hyp', 'Infection', /infect/i)],
    exam: [el('pe', 'Vital signs', /temperature|pulse|blood pressure/i), el('pe', 'Her low weight', /BMI|54 kg/i), el('pe', 'Rectal examination', /rectal/i)],
    ddx: [el('ddx', 'Why Crohn’s leads', /crohn/i), el('ddx', 'Why not ulcerative colitis', /ulcerative/i), el('ddx', 'Why not infection', /infect/i)],
    lab: [el('lab', 'Anaemia', /haemoglobin|hemoglobin|anaemi|anemi/i), el('lab', 'Inflammation: CRP', /CRP/), el('lab', 'Stool infection tests negative', /difficile|culture|parasite/i), el('lab', 'Colonoscopy and biopsy', /colonoscopy|biopsy/i)],
    fdx: [el('fdx', 'The ileal ulcers', /ileum|ileal/i), el('fdx', 'Granulomas on biopsy', /granulom/i)],
    mgmt: [el('mgmt', 'Why home', /home|stable/i), el('mgmt', 'The referral', /gastroenterolog/i), el('mgmt', 'Why review in a month', /1 month|one month|a month/i)],
    tx: [el('dec', 'Budesonide', /budesonide/i), el('dec', 'Sulfasalazine', /sulfasalazine/i)],
  }),
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis', /crohn/i), el('dis', 'Medicines', /budesonide|sulfasalazine/i), el('dis', 'The referral', /gastroenterolog/i), el('dis', 'Follow-up in a month', /month/i), el('dis', 'When to come back', /come back|sooner|return/i)] },
]
const ADHA_PROFESSOR: Professor = {
  // [src] every skill at or near 100; chain is skill by skill (nothing carried through). strength: dm.
  visit: {
    opening: 'You took a vague, months-long history of abdominal pain to a biopsy-confirmed diagnosis, and each step was justified.',
    chainKind: 'gaps',
    chain: [
      { skill: 'hx', text: 'Everything the case needed, including the night-time diarrhoea and the weight loss.' },
      { skill: 'ex', text: 'The whole abdomen, the rectal examination and her lymph nodes.' },
      { skill: 'dm', text: 'Three causes kept open until the colonoscopy and biopsy settled it.' },
      { skill: 'mg', text: 'Home, with her primary care provider in a month.' },
      { skill: 'tx', text: 'The two medicines the case asks for, and nothing extra.' },
      { skill: 'doc', text: 'A chart that shows your reasoning, from her story to the biopsy.' },
    ],
    oneThing: 'Keep tying every choice to a finding. Next, say which finding would have changed your plan.',
    strength: 'Your strongest skill was decision making: the right tests turned three possible causes into one.',
  },
  skills: {
    // [src] well 1: items cc, bg, dis met; well 2: REASONS (every reasons item met). Quality: Succinct not met (shown in How it
    // reads), not raised: nothing in the content needs changing first.
    doc: {
      read: 'The chart reads as a clear line of reasoning: her history, the results that narrowed the differential, and the biopsy that confirmed it.',
      // 17 Nov (Samyak: "if they are both done well, why does one of them ahve feedback,the other ones dont?"): two
      // did-well points at most, so the second covers both ends of the chart, the story and the discharge note, and
      // every part has his note.
      well: [
        { text: 'Your story and your discharge note bracket the visit: what she told you, in full, and what happens next, with what should bring her back sooner.', at: ['item:cc', 'item:bg', 'item:dis'] },
        { text: 'Every reason names its finding: CRP 24 for inflammation, the ulcers in the ileum and the granulomas for Crohn’s.', at: REASONS },
      ],
      change: [],
      next: 'Keep it this tight: one line per choice, each with the finding behind it.',
    },
    // [src] well 1: liver, spleen, rectal, nodes; well 2: weight row (case facts: 54 kg, 173 cm).
    ex: {
      read: 'You examined Adha the way the case needs: vital signs, the whole abdomen with the liver and spleen, the rectal examination and her groin lymph nodes.',
      well: [
        { text: 'You examined beyond the abdominal wall: liver, spleen, rectal examination and inguinal nodes, as this patient needed.', at: [...A.organs, A.dre, A.nodes] },
        { text: 'You weighed her. At 54 kg and 173 cm she’s underweight, which fits the pounds she told you she’d lost.', at: ['Weight'] },
      ],
      change: [],
      next: 'Say what you’re looking for before each part of the exam, so a normal finding means something in your chart.',
    },
    // [src] well 1: the 9 tests; well 2: Working diagnosis row. No change.
    dm: {
      read: 'You kept three causes open, chose tests that could tell them apart, and let the colonoscopy and biopsy decide.',
      well: [
        { text: 'Each test answered a question: the blood count and CRP for anaemia and inflammation, the stool tests for infection, the colonoscopy and biopsy for the cause.', at: A.labs, activity: 'Choosing and reading tests' },
        { text: 'You named Crohn’s from the ulcers in the ileum and the biopsy, not from her story alone.', at: [rowRef('Working diagnosis', A.ddx[0])], activity: 'Building a differential' },
      ],
      change: [],
      next: 'Say which result would have changed your mind: what would have pointed to ulcerative colitis instead?',
    },
    mg: {
      read: 'You sent Adha home with a review in a month, as the case asks.',
      well: [{ text: 'You booked her back with her primary care provider, so someone checks how she’s doing on the new medicines.', at: [A.home, A.fu], activity: 'Planning discharge and follow-up' }],
      change: [],
      next: 'Say what the review is for: what you’ll check, and what would change her plan.',
    },
    // [src] case note: the export's steroid course (7 days) has no plan after it; the stretch asks the learner to say one,
    // without naming one.
    tx: {
      read: 'Both medicines the case asks for, and nothing extra.',
      well: [{ text: 'You chose budesonide and sulfasalazine and stopped there: two medicines, each with its own job.', at: [A.bud, A.sulfa] }],
      change: [],
      next: 'Say how long the budesonide runs and what happens after it. A plan should say what comes next.',
    },
  },
}
// Nothing she missed to hide: the hint version is the same feedback.
const ADHA_COACHED: Coached = {
  takeaways: [ADHA_REVIEW.takeaway, ...ADHA_BREAKDOWN.comps.slice(1).map((c) => c.takeaway)],
  hxCoach: ADHA_REVIEW.coach,
  professor: ADHA_PROFESSOR,
}
const ADHA: StudentAttempt = {
  patient: 'adha-hunt',
  date: '2026-11-16',
  time: '00:58:12',
  reportTotal: 99,
  happened: 'Adha Hunt, 29, has had crampy right lower abdominal pain for a couple of months, with diarrhoea at least three times a day, sometimes at night, and a few pounds lost. Colonoscopy and biopsy: Crohn’s disease.',
  scores: { ex: 100, dm: 100, mg: 100, tx: 100 },
  review: ADHA_REVIEW,
  doc: chartReview(ADHA_CHART, ADHA_ITEMS, {
    yours: {
      cc: 'Crampy right lower abdominal pain for a couple of months, coming and going, with diarrhoea at least three times a day.',
      sum: 'Gradual onset a couple of months ago. Crampy, dull pain, sometimes sharp, in the right lower abdomen, 4 to 8 out of 10, lasting a couple of hours at a time, worse recently and sometimes after meals; no pain today. Bowels open at least three times a day, loose and watery at times and alternating with constipation, sometimes at night. No blood or mucus in the stool. Cramps before or after bowel movements, not during. Feels tired, appetite poor, has lost a couple of pounds. No fever. No recent travel, takes no medicines, no previous illness or surgery. No family history of bowel disease. Doesn’t smoke or drink alcohol. Works as a bank teller and jogs every day.',
      hyp: '1. Crohn’s disease: months of right lower pain, diarrhoea at night and weight loss. 2. Ulcerative colitis: chronic diarrhoea in a young adult, though no blood. 3. Infection of the small intestine or colon: diarrhoea, though it has gone on for months with no travel.',
      pes: 'Temperature 37.8, pulse 92, blood pressure 105/82, oxygen 100%. Weight 54 kg at 173 cm, BMI about 18, which fits her weight loss. Abdomen examined: inspection, auscultation, percussion and palpation, with liver and spleen; rectal examination and inguinal lymph nodes.',
      pe: 'No emergent care: vital signs stable.',
      ddx: 'Crohn’s leads: right lower pain, diarrhoea at night and weight loss over months. Ulcerative colitis less likely with no blood or mucus. Infection less likely after months with no travel; stool tests to check.',
      lab: 'Haemoglobin 106: anaemia. CRP 24: inflammation. Stool white and red cells raised, with C. difficile, ova and parasites negative and culture no growth: inflammation rather than the infections tested. Colonoscopy: patchy colonic inflammation and deep longitudinal ulcers in the terminal ileum; biopsy shows granulomas, compatible with Crohn’s. Liver, kidney and clotting tests normal.',
      fdx: 'Crohn’s disease: deep ulcers in the terminal ileum with granulomas on biopsy, after months of pain, diarrhoea and weight loss, with anaemia and a raised CRP.',
      mgmt: 'Home: vital signs stable. Referred to gastroenterology for the new diagnosis. Primary care in 1 month to review her symptoms and blood count.',
      dec: 'Budesonide 9 mg once a day for the ileal inflammation, 7 days, then review. Sulfasalazine 500 mg three times a day for the colonic inflammation. Activity and diet as tolerated.',
      dis: 'Crohn’s disease of the terminal ileum and colon, confirmed on biopsy. Started budesonide 9 mg once a day and sulfasalazine 500 mg three times a day. Referred to gastroenterology. Follow up with primary care in 1 month. Come back sooner for blood in the stool, worsening pain, fever or vomiting.',
    },
    given: { ddx: A.ddx, fdx: [A.ddx[0]], dec: [A.bud, A.sulfa] },
    unmet: ['Succinct'],
    takeaway: 'A complete chart: her story, a reason for every choice with the finding behind it, and a discharge note the next doctor can act on.',
  }),
  breakdown: ADHA_BREAKDOWN,
  professor: ADHA_PROFESSOR,
  coached: ADHA_COACHED,
}

/* ===== Peter White · Cluster headache · written attempt, 80% ===== */
const P = {
  vit: ['Weight', ...VIT], head: [EXAM.nose, EXAM.throat, EXAM.ears, EXAM.eyes],
  eye: ['Visual acuity', 'Visual fields', 'Pupil light reflex', 'Pupil accommodation'],
  neck: 'Neck stiffness (nuchal rigidity)', brud: 'Brudzinski sign', kern: 'Kernig sign', plantar: 'Plantar reflex', coord: ['Finger-to-finger test', 'Romberg test'],
  ddx: ['Cluster headache', 'Migraine headache'], tumour: 'Brain tumour', ta: 'Temporal arteritis',
  plan: 'Non-invasive', home: 'Send home', fu: 'Primary care provider in 2 weeks',
  smoke: 'Stop smoking', recs: ['Reduce alcohol intake', 'Increase physical activity', 'Track headache triggers'], monitor: 'Monitor for worsening symptoms',
  trex: 'Naproxen with sumatriptan 500/85 mg, as needed', vera: 'Verapamil 240 mg, twice a day', acet: 'Acetaminophen 500 mg, as needed',
}
const PETER_REVIEW: HistoryReview = {
  patient: 'peter-white',
  transcript: 'sample',
  takeaway: 'You drew out a clear cluster story: one-sided pain behind the eye, a red, watering eye, attacks at night. You didn’t find out how long each attack lasts.',
  turns: [
    T(1, 'Hi, I’m one of the doctors here today. What brings you in?', 'I have had a severe headache for the past week and it’s making me feel terrible.', 'required', 'good'),
    T(2, 'I’m sorry, that sounds rough. When did it start?', 'It started a month ago, but it has gotten a lot worse this week.', 'required', 'good'),
    T(3, 'Where is the pain?', 'The pain was mostly on the left side of my head, especially behind my left eye. Also, my left eye has been red and teary.', 'required', 'good'),
    T(4, 'Is it always in the same place?', 'It’s in the same place, mostly my left side.', 'required'),
    T(5, 'Did it come on suddenly, or gradually?', 'It started suddenly but has gotten worse gradually.', 'required'),
    T(6, 'Does it come in attacks?', 'Yes, mostly.', 'required'),
    T(7, 'Is there a time of day when it comes?', 'Yes, it’s been happening every night for the past week, usually starting in the middle of the night.', 'required', 'good'),
    T(8, 'What does the pain feel like?', 'Like a sharp stabbing pain.', 'required'),
    T(9, 'How bad is it, out of 10?', 'It’s a 7 or 8.', 'required'),
    T(10, 'Does it stop you doing things?', 'Yes, I feel terrible when my head hurts like this. I don’t want to do anything.', 'required'),
    T(11, 'Is this the worst headache you’ve ever had?', 'No, it’s really bad but I have had worse before.', 'relevant', 'good'),
    T(12, 'Have you had headaches like this before?', 'I had a headache like this last year during the summer.', 'relevant'),
    T(13, 'Does anything help?', 'Walking around actually helps.', 'relevant'),
    T(14, 'And does anything make it worse?', 'Drinking alcohol and smoking makes me feel worse.', 'relevant'),
    T(15, 'Does anything else happen when it comes on?', 'I’m not sure if it’s related, but my nose gets stuffed and inflamed whenever the headache starts.', 'relevant', 'good'),
    T(16, 'Does the pain spread anywhere?', 'Yes, it radiates to my jaw.', 'relevant'),
    T(17, 'Have you taken anything for it?', 'I have tried a few painkillers for my head but they don’t help.', 'relevant'),
    T(18, 'Now a few questions about your habits. Do you smoke?', 'Yes I do.', 'relevant', 'good'),
    T(19, 'How much?', 'Probably 8 cigarettes a day.', 'relevant', 'good'),
    T(20, 'And alcohol?', 'Sometimes 2 or 3 cans of beer every weekend.', 'relevant'),
    T(21, 'What do you do for work?', 'I am a laborer in construction.', 'relevant'),
    T(22, 'Has anyone in your family had headaches like this?', 'No, not that I know of.', 'relevant'),
    T(23, 'Is there anything else you want to tell me before I examine you? After that we’ll talk about what this is and what we can do.', 'No, that’s everything.', 'good'),
  ],
  // The case's 11 required items. Wording is ours: the export gives the answers, not the questions.
  // [flag] "Yes, mostly." is read as whether it comes in attacks.
  key: [
    { area: 'Presenting complaint', text: 'Why he’s come in', got: 'got', turns: [1], note: 'A severe headache for a week.' },
    { area: 'The current illness', text: 'When it started', got: 'got', turns: [2], note: 'A month ago, much worse this week.' },
    { area: 'The current illness', text: 'Where it is', got: 'got', turns: [3], note: 'Left side, behind the left eye; the eye red and teary.' },
    { area: 'The current illness', text: 'Whether it’s always in the same place', got: 'got', turns: [4], note: 'Yes, the left side.' },
    { area: 'The current illness', text: 'How it started', got: 'got', turns: [5], note: 'Suddenly, then worse gradually.' },
    { area: 'The current illness', text: 'Whether it comes in attacks', got: 'got', turns: [6], note: 'Yes, mostly.' },
    { area: 'The current illness', text: 'How long each attack lasts', got: 'missed', turns: [], note: '20 to 30 minutes. Never asked.' },
    { area: 'The current illness', text: 'When the attacks come', got: 'got', turns: [7], note: 'Every night this week, in the middle of the night.' },
    { area: 'The current illness', text: 'What the pain is like', got: 'got', turns: [8], note: 'Sharp and stabbing.' },
    { area: 'The current illness', text: 'Whether it stops him doing things', got: 'got', turns: [10], note: 'Yes.' },
    { area: 'The current illness', text: 'How bad it is', got: 'got', turns: [9], note: '7 or 8 out of 10.' },
  ],
  checks: [
    { id: 'introduce', met: true, turns: [1], note: '“I’m one of the doctors here today.”' },
    { id: 'consent', met: false, turns: [], note: 'You started the questions without asking if that was all right.' },
    { id: 'open', met: true, turns: [1], note: '“What brings you in?”' },
    { id: 'cone', met: true, turns: [1, 2, 3], note: 'Open first, then the details.' },
    { id: 'one', met: true, turns: [], note: 'One question at a time.' },
    { id: 'plain', met: true, turns: [], note: 'Plain words throughout.' },
    { id: 'neutral', met: true, turns: [15], note: '“Does anything else happen when it comes on?” let him tell you about his nose.' },
    { id: 'empathy', met: true, turns: [2], note: '“I’m sorry, that sounds rough.”' },
    { id: 'ice', met: false, turns: [], note: 'You never asked what he thought it was, or what worried him.' },
    { id: 'signpost', met: true, turns: [18], note: '“Now a few questions about your habits.”' },
    { id: 'summary', met: false, turns: [23], note: 'You moved to the exam without summing up what he’d told you.' },
    { id: 'closing', met: true, turns: [23], note: 'You asked if there was anything else and said what happens next.' },
    { id: 'followup', met: true, turns: [18, 19], note: 'When he said he smokes, you asked how much.' },
    { id: 'order', met: true, turns: [1, 11, 18], note: 'The headache, then the warning signs, then his habits.' },
    { id: 'redflag', met: true, turns: [11], note: '“Is this the worst headache you’ve ever had?”' },
  ],
  // [src] well 1: key items where and when (3, 7) and turn 15; well 2: redflag (11). change 1: key item "How long each
  // attack lasts"; change 2: check summary (23). [flag] change 1's why.
  coach: {
    read: 'You elicited the defining features: unilateral, retro-orbital, with a red, watering eye, at night. The duration of each attack was not asked about.',
    well: [
      { text: 'You asked where and when, then what else happens, and his answers gave you the eye, the blocked nose and the night-time attacks.', at: [3, 7, 15] },
      { text: 'You asked whether it was the worst headache of his life before settling on a cause.', at: [11] },
    ],
    change: [
      { add: true, text: 'You didn’t ask how long each attack lasts.', at: [], areas: ['The current illness'],
        why: 'It’s what separates the headaches on your list: cluster attacks last minutes, a migraine lasts hours.',
        do: 'Ask “When it comes on, how long does it last?”' },
      { add: true, text: 'You went to the exam without summing up what he’d told you.', at: [23],
        why: 'A summary is where you’d have noticed the missing attack length, and it lets him correct you.',
        do: 'Before the exam, sum up in two sentences and ask “Did I get that right?”' },
    ],
    next: 'For a headache that comes in attacks, get the attack itself: where, how long, how often and what comes with it.',
  },
}
const PETER_BREAKDOWN: CaseBreakdown = {
  source: 'case',
  comps: [
    { takeaway: PETER_REVIEW.takeaway, groups: [g('This visit', [])] },
    {
      takeaway: 'Vital signs, the head, his eyes and pupils, neck stiffness and coordination. Two signs that go with neck stiffness, the plantar reflex and percussion weren’t done.',
      groups: [
        g('Base exams', [...[...P.vit, ...P.head].map((t) => done(t, 'Correct')), done(EXAM.light, 'Correct'), missed(EXAM.perc), done(EXAM.ausc, 'Correct')]),
        g('Special exams', [...P.eye.map((t) => done(t, 'Correct')), done(P.neck, 'Correct'), missed(P.brud), missed(P.kern), missed(P.plantar), ...P.coord.map((t) => done(t, 'Correct'))]),
      ],
    },
    {
      takeaway: 'No emergency care and the right diagnosis. Temporal arteritis took the place in the differential that a brain tumour needed.',
      groups: [
        g('Emergent care', [done('Emergent care: not needed', 'Correct')]),
        g('Differential diagnosis', [...P.ddx.map((t) => done(t, 'Correct')), { text: P.ta, mark: 'wrong', tag: 'Incorrect' }, missed(P.tumour)]),
        g('Working diagnosis', [done(P.ddx[0], 'Correct')]),
      ],
    },
    {
      takeaway: 'Sent home with a review in 2 weeks. Stopping smoking was right, and watching for worse symptoms makes sense; three more pieces of advice were missing.',
      groups: [
        g('Management plan', [done(P.plan, 'Correct')]),
        g('Hospital or office management', [done(P.home, 'Correct')]),
        g('Recommendations', [done(P.smoke, 'Correct'), ...P.recs.map((t) => missed(t)), fair(P.monitor)]),
        g('Follow-up', [done(P.fu, 'Correct')]),
      ],
    },
    {
      takeaway: 'The right treatment for the attacks. Nothing to prevent them, and acetaminophen added.',
      groups: [
        g('Medications', [done(P.trex, 'Correct'), missed(P.vera), extra(P.acet)]),
        g('Home orders', [done('Activity: as tolerated', 'Correct'), done('Diet: as tolerated, no restriction', 'Correct')]),
      ],
    },
  ],
}
// [flag] DRAFT gold standard, awaiting a doctor. History and vital signs are the case's; the case file holds no exam
// results, so "normal" is our reading of a cluster headache with nothing else found.
const PETER_CHART = chartFields({
  cc: 'Severe left-sided headache behind the left eye for a week, with a red, watering left eye; started a month ago, much worse this week.',
  sum: 'Sudden onset, worse gradually. Sharp, stabbing pain behind the left eye, spreading to the jaw, 7 to 8 out of 10, in attacks of 20 to 30 minutes, every night this week, waking him. Red, watering left eye and a blocked nose with each attack. Walking around helps; alcohol and smoking make it worse; painkillers haven’t helped. A similar headache last summer. Not the worst headache of his life. Smokes about 8 a day; 2 to 3 beers at weekends. Construction labourer. No family history of headaches.',
  hyp: '1. Cluster headache: one-sided pain behind the eye with a red, watering eye and a blocked nose, in short attacks at night. 2. Migraine: severe and one-sided, but no nausea and the attacks are short. 3. Brain tumour: a new, severe headache, kept on the list until the exam rules it out.',
  pes: 'Vital signs normal: temperature 37.2, pulse 72, blood pressure 120/75, oxygen 100%. Visual acuity, visual fields and pupils normal. No neck stiffness; Brudzinski and Kernig signs negative. Plantar reflexes, coordination and Romberg normal.',
  pe: 'No emergent care: stable, not the worst headache of his life, no meningeal signs.',
  ddx: 'Cluster headache leads: short attacks behind one eye at night with a red, watering eye and a blocked nose. Migraine: usually lasts hours, with nausea and light sensitivity, which he doesn’t have. Brain tumour: a normal neurological exam makes it unlikely.',
  lab: 'No tests or scan: typical cluster attacks with a normal neurological exam and no warning signs.',
  fdx: 'Cluster headache: nightly attacks of 20 to 30 minutes of sharp pain behind the left eye with a red, watering eye and a blocked nose, and a normal exam.',
  mgmt: 'Home: stable, normal exam, no warning signs. Primary care in 2 weeks to see whether the attacks settle on the preventive medicine.',
  dec: 'Naproxen with sumatriptan as needed for each attack. Verapamil 240 mg twice a day to prevent them, as they come every night. Advice: stop smoking, cut down alcohol, more physical activity, and track what sets the attacks off.',
  dis: 'Cluster headache. Naproxen with sumatriptan as needed for attacks; verapamil twice a day to prevent them. Stop smoking and avoid alcohol while the attacks are coming. Primary care in 2 weeks. Come back at once for the worst headache of his life, a stiff neck, fever, weakness or changes in vision.',
}, { lab: ['Lab Tests', 'Why no tests'] })
const PETER_ITEMS: ItemDef[] = [
  { id: 'cc', name: 'Chief complaint and history of the illness', fields: ['cc', 'sum'], kind: 'coverage', elements: [
    el('cc', 'Severe headache for a week', /week/i), el('cc', 'Behind the left eye', /eye/i), el('sum', 'Red, watering eye', /red|tear|water/i), el('sum', 'How bad: 7 to 8', /7|8/)] },
  { id: 'bg', name: 'Background that bears on the complaint', fields: ['sum'], kind: 'coverage', elements: [
    el('sum', 'Attacks at night', /night/i), el('sum', 'How long each attack lasts', /minute/i), el('sum', 'What makes it worse: alcohol and smoking', /alcohol|smok/i), el('sum', 'A similar headache before', /last (summer|year)/i)] },
  ...reasonItems({
    hyp: [el('hyp', 'Cluster headache', /cluster/i), el('hyp', 'Migraine', /migraine/i), el('hyp', 'A dangerous cause kept in', /tumou?r|mass|haemorrhage|hemorrhage/i), el('hyp', 'Each from a finding', /eye|night|side|nause/i)],
    exam: [el('pe', 'Vital signs', /vital|temperature|pulse/i), el('pe', 'Eyes and pupils', /pupil|visual/i), el('pe', 'Meningeal signs', /kernig|brudzinski/i), el('pe', 'Why no emergent care', /emergent|worst/i)],
    ddx: [el('ddx', 'Why cluster leads', /cluster/i), el('ddx', 'Why not migraine', /migraine/i), el('ddx', 'What rules out a dangerous cause', /tumou?r|mass/i)],
    lab: [el('lab', 'Why no tests or scan', /normal|no (labs|tests|imaging|scan)/i)],
    fdx: [el('fdx', 'The features', /eye|night|orbital|tear/i), el('fdx', 'A normal exam', /normal/i)],
    mgmt: [el('mgmt', 'Why home', /home|stable/i), el('mgmt', 'Why review in 2 weeks', /2 weeks|two weeks/i)],
    tx: [el('dec', 'Treating the attack', /sumatriptan|naproxen/i), el('dec', 'Preventing attacks', /prevent|verapamil/i), el('dec', 'Advice from his history', /smok|alcohol/i)],
  }, 'Why no tests'),
  { id: 'dis', name: 'Discharge summary', fields: ['dis'], kind: 'coverage', elements: [
    el('dis', 'Diagnosis', /cluster/i), el('dis', 'Medicines', /sumatriptan|naproxen/i), el('dis', 'Follow-up in 2 weeks', /2 weeks|two weeks/i), el('dis', 'When to come back', /come back|return|sooner/i)] },
]
const PETER_PROFESSOR: Professor = {
  // [src] chain: hx attack length missed; ex Brudzinski, Kernig, plantar, percussion missed; dm temporal arteritis in
  // the place of brain tumour; tx verapamil missed; mg 3 recommendations missed; doc no dangerous-cause reasons, dis
  // partly. strength: dm (89).
  visit: {
    opening: 'You recognised cluster headache from a well-taken history. The next steps are preventive treatment and documenting how the dangerous causes were excluded.',
    chainKind: 'chain',
    chain: [
      { skill: 'hx', text: 'A clear cluster story, but not how long each attack lasts.' },
      { skill: 'ex', text: 'His eyes and neck, but not the rest of the checks for meningitis.' },
      { skill: 'dm', text: 'The right diagnosis, with a third place that didn’t fit his age.' },
      { skill: 'tx', text: 'The right treatment for each attack, and nothing to stop them coming every night.' },
      { skill: 'mg', text: 'Home with a review, and only one piece of the advice he needed.' },
      { skill: 'doc', text: 'A good story in the chart, but no line on what rules out the dangerous causes.' },
    ],
    oneThing: 'When attacks come every night, treat how often they come as well as each attack.',
    strength: 'Your strongest skill was decision making. You named cluster headache from the right features.',
  },
  skills: {
    // [src] well: item cc met. change 1: items hyp, exam, ddx partly (no dangerous cause, no meningeal signs); change 2:
    // item tx partly (no prevention); change 3: item dis partly (no when to come back).
    doc: {
      read: 'Peter’s chart tells his story well and gives a reason for most choices. It never says what rules out a dangerous headache, and the discharge note gives his follow-up but not what should bring him back before it.',
      well: [{ text: 'Your chief complaint is clear, and your summary gives where it is, when it comes, what comes with it and what makes it worse.', at: ['item:cc'] }],
      change: [
        { activity: 'Documentation', add: true, text: 'Your hypotheses, exam and differential don’t say why this isn’t something dangerous.', at: ['item:hyp', 'item:exam', 'item:ddx'],
          why: 'What you found, and what he told you, lets you send him home. If it isn’t written, the next doctor can’t see that you checked.',
          do: 'Add one line from what you actually found: “No neck stiffness, pupils and coordination normal, not the worst headache of his life.”' },
        { activity: 'Documentation', add: true, text: 'Your treatment reasons cover each attack, not how often they come.', at: ['item:tx'],
          why: 'The chart should show the plan for both, so whoever sees him in 2 weeks knows what to review.',
          do: 'Write one line for the attack and one for prevention.' },
        { activity: 'Documentation', add: true, text: 'The discharge note books his follow-up, but doesn’t say what should bring him back before it.', at: ['item:dis'],
          why: 'He goes home with a severe headache, and the note tells him and the next doctor which change can’t wait.',
          do: 'After the follow-up, add one line on what should bring him back before then.' },
      ],
      next: 'For every patient you send home, write what you ruled out and what should bring them back sooner.',
    },
    // [src] well: the 4 eye tests + neck stiffness; change 1: Brudzinski, Kernig; change 2: plantar reflex, percussion.
    // [flag] change 1's why.
    ex: {
      read: 'Your eye examination was thorough, and you checked for neck stiffness. The remaining meningeal signs and the plantar reflex were not done.',
      well: [{ text: 'You tested his vision, visual fields and pupils: the right place to start when the pain sits behind one eye.', at: P.eye }],
      change: [
        { add: true, text: 'You checked his neck for stiffness, but not Brudzinski’s or Kernig’s sign.', at: [P.neck, P.brud, P.kern],
          why: 'With a new, severe headache, these three together rule out meningitis before sending him home.',
          do: 'Do them as a set: neck stiffness, Brudzinski’s, Kernig’s.' },
        { add: true, text: 'You didn’t check his plantar reflexes or percuss.', at: [P.plantar, EXAM.perc],
          why: 'Together they exclude meningeal irritation, and the plantar response is part of showing the neurological examination is normal.',
          do: 'Finish the neurological exam with the reflexes, plantar response included.' },
      ],
      next: 'For a severe headache, a complete neurological and meningeal examination is what supports a safe discharge.',
    },
    // [src] well: Working diagnosis row; change: Temporal arteritis (incorrect) in the place of Brain tumour (missed).
    // [flag] the why.
    dm: {
      read: 'You named cluster headache and kept migraine on the list. The third place went to a cause that doesn’t fit his age.',
      well: [{ text: 'You named cluster headache from pain behind one eye, a red, watering eye and attacks at night.', at: [rowRef('Working diagnosis', P.ddx[0])], activity: 'Building a differential' }],
      change: [
        { activity: 'Building a differential', text: 'Temporal arteritis took the place on your list that a brain tumour needed.', at: [P.ta, P.tumour],
          why: 'Temporal arteritis is a disease of people over 50, and he’s 37. A new, severe headache in one place needs a mass ruled out.',
          do: 'Give your third place to the dangerous cause you’d hate to miss, and say what makes it unlikely.' },
      ],
      next: 'With any new headache, keep one dangerous cause on the list, and name what rules it out.',
    },
    // [src] well: plan, home, follow-up, smoking; change: 3 recommendations missed + Monitor fair. Case facts: turn 14.
    mg: {
      read: 'Discharge with a review in two weeks was appropriate, as was the smoking cessation advice. He needs more advice than that.',
      well: [{ text: 'You sent him home, booked him back in two weeks and told him to stop smoking, which he said makes it worse.', at: [P.plan, P.home, P.fu, P.smoke], activity: 'Planning discharge and follow-up' }],
      change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'Watching for worse symptoms makes sense; the answer key also has three more: cut down alcohol, more physical activity, and tracking what sets the attacks off.', at: [...P.recs, P.monitor],
          why: 'He told you alcohol makes it worse. He can act on that advice immediately.',
          do: 'Turn each thing that makes it worse into a piece of advice.' },
      ],
      next: 'Send every patient home with what to change, built from what they told you.',
    },
    // [src] well: Treximet; change 1: Verapamil; change 2 (unscored): acetaminophen extra. Case objective: "preventing
    // excessive use of medications".
    tx: {
      read: 'Your acute treatment was appropriate. The attacks occur nightly, so he also needs preventive treatment.',
      well: [{ text: 'You chose sumatriptan with naproxen for the attacks.', at: [P.trex] }],
      change: [
        { add: true, text: 'Nothing to prevent the attacks. The answer key gives verapamil 240 mg twice a day.', at: [P.vera],
          why: 'He’s having one every night. Treating each attack isn’t enough when they come that often.',
          do: 'When attacks come daily, start a preventive medicine alongside the one for each attack.' },
        { text: 'You added acetaminophen as needed.', at: [P.acet], unscored: true,
          why: 'He told you painkillers haven’t helped, and another pain medicine raises the risk of taking too much.',
          do: 'Prescribe what treats the attack, and leave out what he’s already tried.' },
      ],
      next: 'For a headache that keeps coming back, treat the attack and how often it comes.',
    },
  },
}
/* Peter in hint mode: the same rows. Since 19 Nov History, Physical exam and Treatment name what was missed (attack
   length, Brudzinski and Kernig, plantar reflexes, percussion, verapamil); Decision making and Management still don't
   (no brain tumour, no named advice). */
const PETER_COACHED: Coached = {
  takeaways: [
    'You drew out most of his headache story, but not how long each attack lasts.',
    'His eyes, neck and coordination were examined. Not done: Brudzinski’s and Kernig’s signs, the plantar reflexes and percussion.',
    'No emergency care and the right diagnosis. One place in your differential went to a cause that doesn’t fit.',
    'Sent home with a review in 2 weeks. Stopping smoking was right; three more pieces of advice were missing.',
    'The right treatment for each attack. Verapamil 240 mg twice a day to prevent them was missing, and acetaminophen was added.',
  ],
  // 19 Nov: History names what wasn't asked.
  hxCoach: { ...PETER_REVIEW.coach, change: [
    PETER_REVIEW.coach.change[0],
    { ...PETER_REVIEW.coach.change[1], why: 'A summary is where you’d have noticed what was missing, and it lets him correct you.' },
  ] },
  professor: {
    visit: {
      ...PETER_PROFESSOR.visit,
      chain: [
        PETER_PROFESSOR.visit.chain[0],
        { skill: 'ex', text: 'His eyes and neck, but not Brudzinski’s, Kernig’s or the plantar reflexes.' },
        PETER_PROFESSOR.visit.chain[2],
        { skill: 'tx', text: 'The right treatment for each attack, but no verapamil to stop them coming every night.' },
        PETER_PROFESSOR.visit.chain[4], PETER_PROFESSOR.visit.chain[5],
      ],
    },
    skills: {
      ...PETER_PROFESSOR.skills,
      // 19 Nov: the exam names what wasn't done.
      ex: PETER_PROFESSOR.skills.ex!,
      dm: { ...PETER_PROFESSOR.skills.dm!, change: [
        { activity: 'Building a differential', text: 'Temporal arteritis took one of your three places, and it doesn’t fit his age.', at: [P.ta, P.tumour],
          why: 'Temporal arteritis is a disease of people over 50, and he’s 37. That place was taken from a cause that has to be ruled out with a new, severe headache.',
          do: 'Ask what the most dangerous thing behind a new, one-sided headache could be, and give it that place.' },
      ] },
      mg: { ...PETER_PROFESSOR.skills.mg!, change: [
        { activity: 'Planning discharge and follow-up', add: true, text: 'Watching for worse symptoms makes sense, but three pieces of advice this patient needed were missing.', at: [...P.recs, P.monitor],
          why: 'He told you what makes it worse. He can act on that advice immediately.',
          do: 'Go back to what he told you makes it worse (History taking, question 14), and think about what he could add to his week and how he could learn what sets it off.' },
      ] },
      // 19 Nov: Treatment names the medicine.
      tx: PETER_PROFESSOR.skills.tx!,
    },
  },
}
const PETER: StudentAttempt = {
  patient: 'peter-white',
  date: '2026-11-15',
  time: '00:41:05',
  reportTotal: 80,
  happened: 'Peter White, 37, has had a week of sharp attacks behind his left eye every night, with a red, watering eye and a blocked nose, and a similar spell last summer: cluster headache.',
  // Written: Physical exam 80 · Emergent care 100, Differential 66.7, Working diagnosis 100 · Management plan 100,
  // Hospital office management 100, Recommendations 25, Follow up 100 · Medications 50, Home orders 100.
  scores: { ex: 80, dm: 89, mg: 81, tx: 75 },
  review: PETER_REVIEW,
  doc: chartReview(PETER_CHART, PETER_ITEMS, {
    yours: {
      cc: 'Severe left-sided headache for one week behind the left eye, with a red teary eye. Started a month ago, worse this week.',
      sum: 'Sudden onset, worsening gradually. Sharp stabbing pain behind L eye radiating to the jaw, 7-8/10. Comes every night this week, wakes him from sleep. L eye red and teary, nose stuffy during attacks. Walking helps. Alcohol and smoking make it worse. OTC painkillers not helping. Similar headache last summer. Not the worst headache of his life. Smokes 8 cig/day, 2-3 beers on weekends. Construction worker. No FHx of headaches.',
      hyp: '1. Cluster headache. 2. Migraine. 3. Temporal arteritis.',
      pes: 'Vitals normal. Visual acuity, visual fields and pupils normal. No neck stiffness. Coordination and Romberg normal.',
      pe: '',
      ddx: 'Cluster: unilateral pain behind the eye with tearing, at night. Migraine less likely, no nausea or photophobia.',
      lab: 'No labs or imaging needed: typical presentation and normal exam.',
      fdx: 'Cluster headache: nightly attacks of unilateral orbital pain with a red teary eye and nasal congestion, normal exam.',
      mgmt: 'Sent home as stable with a normal exam. Follow up with primary care in 2 weeks.',
      dec: 'Naproxen/sumatriptan as needed for the attacks, acetaminophen as needed. Advised to stop smoking.',
      dis: 'Cluster headache. Naproxen/sumatriptan and acetaminophen as needed. Advised to quit smoking. Follow up with PCP in 2 weeks.',
    },
    given: { ddx: [...P.ddx, P.ta], fdx: [P.ddx[0]], dec: [P.trex, P.acet] },
    unmet: ['Thorough', 'Easy to understand', 'Pulls the findings together'],
    takeaway: 'A complete story and a reason for most choices, but nothing on what rules out a dangerous headache, and no return advice in the discharge note.',
  }),
  breakdown: PETER_BREAKDOWN,
  professor: PETER_PROFESSOR,
  coached: PETER_COACHED,
}

export const STUDENT_ATTEMPTS: StudentAttempt[] = [SHADI, MUHANAD, EMILIANO, MELISSA, ADHA, PETER]
export const studentAttemptFor = (id: string): StudentAttempt | null => STUDENT_ATTEMPTS.find((a) => a.patient === id) ?? null
