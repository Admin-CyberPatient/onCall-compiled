// Written content: debriefs, reading, the nurse's lines. Illustrative copy for the prototype;
// clinical statements were checked against common UK/Canadian guidance and still need faculty review.
import type { CertificateWording, Material, Patient, PatientId, Rotation, RotationId } from '../types'
import { ADMIN_CERTIFICATE, ADMIN_TOUR, ADMIN_DEBRIEFS, ADMIN_MATERIALS, ADMIN_ONBOARDING, COMPETENCIES, honorific, rotation, targetFor } from './catalog'
import type { KeyEdit } from './breakdowns'
import type { Phase } from '../types'

/** 3 Dec (Samyak: "if you haven't seen what the nurse does, you would be confused"): what each phase means, in the "i"
 *  beside its name on Your path (Rotations). Short; the same rules as 01 §7 and the patient page. */
export const PHASE_ABOUT: Record<Phase, string> = {
  Baseline: 'Your first patient shows what you already know. Your professor helps with how OnCall works, not the medicine. One try at each answer.',
  Guided: 'Your professor helps with the medicine: hints about what to ask, examine and prescribe, and a short briefing on each part. Three tries at each answer.',
  Supervised: 'Less help. Your professor still shows you where to go next, but there are no hints: the decisions are yours. Two tries at each answer.',
  Independent: 'No help from your professor, like a real shift. One try at each answer. Your professor goes through it all with you in the debrief.',
}

export interface Mistake { chose: string; why: string; should: string }
export interface DebriefContent {
  happened: string
  worked: string[]
  didnt: Mistake[]
  better: string[]
  /** `skills`: the competencies a reading helps (full names), so "How to score higher" can pick it. */
  reading: { title: string; note: string; skills?: string[] }[]
  breakdown: { yours: string; correct: string }[]
  /** Optional coaching per competency, in COMPETENCIES order ('' = none): "Learners often miss X; ask about Y before Z". */
  coaching?: string[]
  /** How much "How to score higher" reveals: the answer-key items and why (full, the default), or hints only. */
  reveal?: 'full' | 'hints'
  /** Admin edits to the case's answer key, by criterion id: why each item matters, and its points. */
  key?: Record<string, KeyEdit>
}

const D: Record<PatientId, DebriefContent> = {
  'adha-hunt': {
    happened: "Adha Hunt has Crohn's disease affecting the terminal ileum: months of right lower quadrant pain, loose stools and weight loss, with a raised CRP and faecal calprotectin. Ileocolonoscopy with biopsies confirmed it.",
    worked: [
      'You asked about bowel habit, blood or mucus in the stool and weight loss early.',
      'You checked for features outside the gut: mouth ulcers, joint pain and red eyes.',
      'You asked for faecal calprotectin and CRP before any imaging.',
    ],
    didnt: [
      { chose: 'You ordered a CT of the abdomen as the first test.', why: 'She was stable with months of symptoms. CT adds radiation and rarely changes the next step here.', should: 'Start with FBC, CRP, faecal calprotectin and stool cultures including C. difficile, then refer for ileocolonoscopy with biopsies.' },
      { chose: 'You started mesalazine.', why: 'Aminosalicylates have little benefit in Crohn\'s disease. They are used for ulcerative colitis.', should: 'Induce remission with a corticosteroid (budesonide for mild to moderate ileocaecal disease, or prednisolone) and plan maintenance with the gastroenterology team.' },
    ],
    better: [
      'Ask about smoking in every patient with suspected inflammatory bowel disease. Stopping is one of the most effective things she can do.',
      'Say which test you want next and why before you order it.',
      'Practise next: the abdominal examination, including perianal inspection.',
    ],
    reading: [
      { title: "Crohn's disease: diagnosis and first treatment", note: 'Induction, maintenance and when to refer.', skills: ['Treatment', 'Management'] },
      { title: 'Faecal calprotectin in practice', note: 'Separating inflammatory from functional symptoms.', skills: ['Decision making'] },
      { title: 'BSG consensus guidelines on the management of inflammatory bowel disease in adults', note: 'Lamb CA et al. Gut, 2019. Crohn’s disease and ulcerative colitis: diagnosis, induction and maintenance.', skills: ['Decision making', 'Treatment'] },
    ],
    coaching: ["Learners often stop at the pain. Ask about the bowel itself before moving on: night-time diarrhoea, mucus, fatigue.", "Look for signs outside the gut: mouth ulcers, red eyes, swollen joints.", "Inflammatory markers and calprotectin come before any imaging.", "", "", "Ask yourself who should see her next, and when, in person.", "Write down what you looked for and didn’t find as well as what you found."],
    breakdown: [
      { yours: 'Onset, bowel habit, blood, weight loss. Smoking not asked.', correct: 'Add smoking, family history of IBD, recent travel and antibiotics, and extra-intestinal symptoms.' },
      { yours: 'Abdominal palpation. Perianal area not examined.', correct: 'Full abdominal examination with perianal inspection; look for a right iliac fossa mass.' },
      { yours: 'Differential: IBS, gastroenteritis, Crohn\'s disease.', correct: 'Include coeliac disease, infection and, at any age with red flags, malignancy.' },
      { yours: 'CT abdomen first.', correct: 'Bloods, faecal calprotectin, stool cultures, then ileocolonoscopy with biopsies.' },
      { yours: 'Mesalazine.', correct: 'Budesonide or prednisolone to induce remission; avoid aminosalicylates in Crohn\'s.' },
      { yours: 'Follow-up in clinic.', correct: 'Gastroenterology follow-up, smoking cessation support, bone health on steroids, safety-net for obstruction.' },
      { yours: 'Note missing the examination findings.', correct: 'Record positive and negative findings, including the perianal examination.' },
    ],
  },
  // 12 Nov: written from Donna's live feedback page (her real answer key: labs, paracentesis, cefotaxime, norfloxacin)
  // and Samyak's AI history-taking run. Her history taking is reviewed in data/historyReview.ts.
  'donna-williams': {
    happened: 'Donna Williams has cirrhosis from hepatitis C. Three days of abdominal pain, fever with chills and increasing abdominal distension were spontaneous bacterial peritonitis: an infection of the fluid in her abdomen. A diagnostic tap of the fluid confirmed it, and she was admitted for IV antibiotics.',
    worked: [
      'You opened well. You introduced yourself, asked permission and let her tell her story (questions 1 to 3).',
      'You got the pain, the fever and the swelling in detail, then checked them back with her (question 29).',
      'You found out she has cirrhosis, the fact that makes this an emergency (question 18).',
      'You tapped the fluid with ultrasound guidance and started cefotaxime, the right treatment.',
    ],
    didnt: [
      { chose: 'You didn’t ask about her medicines.', why: 'In cirrhosis, medicines change the plan: water pills and beta-blockers may need stopping in an infection, and some antibiotics she may already take point to a past infection.', should: 'Ask every patient with cirrhosis about their medicines, alcohol and any bleeding, in plain words, and follow up what you hear.' },
      { chose: 'You asked “Any haematemesis or melaena?”', why: 'She didn’t know the words, and you moved on, so you never found out if she’s bleeding, an emergency in cirrhosis.', should: 'Ask “Have you vomited blood, or had black, sticky stools?” and come back to anything she doesn’t understand.' },
      { chose: 'You asked “You haven’t been drinking too much, have you?”', why: 'A leading, judging question. She answered about water, so her alcohol use is still unknown.', should: 'Ask “How much alcohol do you drink in a week?” without suggesting the answer.' },
    ],
    better: [
      'When a patient says something important, like yellow skin, follow it up before moving on: since when, and is it getting worse?',
      'Ask one thing at a time. Two or three questions in one get half-answered.',
      'Leave out questions that don’t help this patient: eyesight, hearing, sport, the dentist and pets didn’t.',
    ],
    reading: [
      { title: 'Spontaneous bacterial peritonitis: diagnosis and first treatment', note: 'When to tap, what the fluid count means, and antibiotics.', skills: ['Decision making', 'Treatment'] },
      { title: 'Taking a history in liver disease', note: 'Medicines, alcohol, bleeding and confusion: what to ask every time.', skills: ['History taking'] },
      { title: 'The Calgary–Cambridge Guide to the medical interview', note: 'Kurtz, Silverman and Draper. The communication checklist your history is scored against.', skills: ['History taking'] },
    ],
    coaching: ['In cirrhosis, always ask about medicines, alcohol, bleeding and confusion, in plain words.', 'Look for the fluid: shifting dullness and a fluid wave.', 'A tap of the fluid comes first; the cell count decides.', '', '', 'Plan prophylaxis and follow-up with the liver team.', 'Write down what you looked for and didn’t find.'],
    breakdown: [],
  },
  'shadi-maha': {
    happened: 'Shadi Maha’s constipation came from a medicine she had started two weeks before, diltiazem for her blood pressure. There were no red-flag features.',
    worked: [
      'You asked about stool frequency, straining and how long it had been going on.',
      'You asked about red flags: blood in the stool, weight loss and a change in bowel habit at her age.',
    ],
    didnt: [
      { chose: 'You didn\'t take a full medication history.', why: 'Medicines are one of the commonest causes of new constipation.', should: 'Ask about every medicine, including over-the-counter ones: opioids such as codeine, iron, calcium channel blockers, anticholinergics and aluminium antacids.' },
      { chose: 'You arranged a colonoscopy straight away.', why: 'With a clear cause and no red flags, colonoscopy is not the first step.', should: 'Stop or swap the medicine, start an osmotic laxative, and review. A FIT test is reasonable at 51; refer if red flags appear or it doesn\'t settle.' },
    ],
    better: ['Take a full medication history in every patient, every time.', 'Practise next: separating red flags from reassuring features.'],
    reading: [{ title: 'Constipation in adults', note: 'Causes, red flags and first-line laxatives.', skills: ['History taking', 'Treatment'] }],
    coaching: ["In new constipation, ask about every medicine before anything else, including ones from the pharmacy.", "", "A clear cause and no red flags: treat the cause before booking tests.", "", "Remove the cause first; a laxative alone leaves it running.", "Give her the red flags that should bring her back.", "List her medicines in the note."],
    breakdown: [],
  },
  'nino-akobia': {
    happened: 'Nino Akobia has coeliac disease. Her tTG-IgA was strongly positive and a duodenal biopsy confirmed it. She was also iron deficient.',
    worked: ['You asked about bloating, weight loss and a family history of coeliac disease.', 'You requested tTG-IgA with total IgA.'],
    didnt: [
      { chose: 'You told her to stop eating gluten before the tests.', why: 'Removing gluten before serology and biopsy can give a false negative.', should: 'Keep eating gluten until testing is complete, then refer for duodenal biopsy if serology is positive.' },
      { chose: 'You didn\'t check for anaemia.', why: 'Malabsorption commonly causes iron, folate or B12 deficiency.', should: 'Check FBC, ferritin, folate and B12, and treat any deficiency.' },
    ],
    better: ['Think about what a treatment does to your tests before you start it.', 'Practise next: first-line investigations for diarrhea.'],
    reading: [
      { title: 'Coeliac disease: testing and diet', note: 'Serology, biopsy and dietitian referral.', skills: ['Decision making', 'Management'] },
      { title: 'Coeliac disease: recognition, assessment and management (NG20)', note: 'NICE, 2015. Keep eating gluten until testing is complete.', skills: ['Decision making', 'Management'] },
    ],
    breakdown: [],
  },
  // Written 9 Nov so the pancreatitis and upper GI bleeding guidelines sit in the debrief, not the rotation's reading list.
  'larry-simpson': {
    happened: 'Larry Simpson has acute pancreatitis: severe upper abdominal pain going through to his back, with a lipase more than three times the upper limit of normal. He drinks heavily; an ultrasound looked for gallstones.',
    worked: ['You asked where the pain went and how it started.', 'You asked about alcohol and gallstones, the two commonest causes.'],
    didnt: [
      { chose: 'You ordered a CT of the abdomen on arrival.', why: 'The diagnosis was already made from the pain and the lipase. Early CT rarely changes management and can underestimate severity.', should: 'Diagnose from the pain and lipase; get an abdominal ultrasound for gallstones; keep CT for diagnostic doubt or if he isn’t improving after 48 to 72 hours.' },
      { chose: 'You kept fluids to a slow maintenance rate.', why: 'Early fluid resuscitation matters most in the first 24 hours, but it should be guided, not maximal.', should: 'Give goal-directed crystalloid (for example Hartmann’s), check urine output and vital signs often, and give good analgesia.' },
    ],
    better: ['Score severity and reassess in the first 48 hours.', 'Practise next: finding the cause before discharge.'],
    reading: [
      { title: 'American College of Gastroenterology guideline: management of acute pancreatitis', note: 'Tenner S et al. Am J Gastroenterol, 2013. Fluids, severity and when to image.', skills: ['Management', 'Treatment'] },
    ],
    breakdown: [],
  },
  'mary-washington': {
    happened: 'Mary Washington had an upper gastrointestinal bleed: black, tarry stools from a bleeding peptic ulcer, found and treated at endoscopy.',
    worked: ['You asked about NSAIDs, anticoagulants and alcohol.', 'You checked her pulse and blood pressure early.'],
    didnt: [
      { chose: 'You didn’t calculate a risk score.', why: 'A pre-endoscopy score decides who can go home and who needs urgent endoscopy.', should: 'Use the Glasgow-Blatchford score (urea, haemoglobin, systolic pressure, pulse, melaena, syncope, liver and heart disease).' },
      { chose: 'You transfused to a haemoglobin of 100 g/L.', why: 'A restrictive threshold is safer for most patients without heart disease.', should: 'Transfuse below about 70 g/L (aim 70 to 90), higher in active cardiovascular disease, and arrange endoscopy within 24 hours.' },
    ],
    better: ['Resuscitate first, then score, then scope.', 'Practise next: medicines to stop or reverse in a bleed.'],
    reading: [
      { title: 'Acute upper gastrointestinal bleeding in over 16s: management (CG141)', note: 'NICE, 2012. Risk scores, transfusion and the timing of endoscopy.', skills: ['Management', 'Treatment'] },
      { title: 'A risk score to predict need for treatment for upper-gastrointestinal haemorrhage', note: 'Blatchford O et al. Lancet, 2000. The original Glasgow-Blatchford score paper.', skills: ['Management'] },
    ],
    breakdown: [],
  },
  'jack-robinson': {
    happened: 'Jack Robinson was having an acute severe asthma attack. He improved with nebulised salbutamol and ipratropium and oral prednisolone.',
    worked: ['You saw him first, and he was the most urgent.', 'You gave salbutamol early and checked his oxygen saturation.'],
    didnt: [
      { chose: 'You didn\'t record a peak flow before treatment.', why: 'Peak flow against his best or predicted value sets the severity and guides escalation.', should: 'Record peak flow (or note he can\'t do it), oxygen saturation, respiratory rate, heart rate and whether he can finish sentences.' },
      { chose: 'You didn\'t give a steroid.', why: 'Early steroids reduce relapse and admission.', should: 'Oral prednisolone 40–50 mg within the first hour, continued for at least 5 days.' },
    ],
    better: ['Grade asthma severity out loud before you treat.', 'Practise next: escalation in acute asthma.'],
    reading: [{ title: 'Acute asthma in adults', note: 'Severity, treatment and when to call for help.', skills: ['Treatment', 'Management'] }],
    breakdown: [],
  },
  'charlotte-heys': {
    happened: 'Charlotte Heys had a pulmonary embolism. CT pulmonary angiography confirmed it and she started anticoagulation.',
    worked: ['You asked about recent travel, surgery and the combined pill.', 'You calculated a Wells score.'],
    didnt: [
      { chose: 'You ordered a D-dimer when the Wells score was high.', why: 'When PE is likely, a negative D-dimer doesn\'t reliably rule it out and delays imaging.', should: 'With a Wells score above 4, request CTPA straight away and start anticoagulation if there will be a delay.' },
    ],
    better: ['Let the pre-test probability choose the test.', 'Practise next: chest pain differentials that can\'t wait.'],
    reading: [{ title: 'Suspected pulmonary embolism', note: 'Wells score, D-dimer and imaging.', skills: ['Decision making'] }],
    breakdown: [],
  },
  'ali-abbas': {
    happened: 'Ali Abbas had community-acquired pneumonia. Chest X-ray showed right lower lobe consolidation.',
    worked: ['You examined the chest and found focal crackles.', 'You asked for a chest X-ray.'],
    didnt: [
      { chose: 'You didn\'t score severity.', why: 'Severity decides where he is treated and which antibiotic he gets.', should: 'Use CURB-65: confusion, urea above 7, respiratory rate 30 or more, low blood pressure, age 65 or over. At 65 he scores at least 1.' },
    ],
    better: ['Score severity before choosing where to treat.', 'Practise next: matching antibiotic choice to severity.'],
    reading: [{ title: 'Community-acquired pneumonia', note: 'CURB-65 and first-line antibiotics.', skills: ['Decision making', 'Treatment'] }],
    breakdown: [],
  },
  'david-mason': {
    happened: 'David Mason had acute uncomplicated diverticulitis. He was well enough to be treated at home.',
    worked: ['You localised the pain to the left lower quadrant and asked about fever and bowel change.', 'You checked inflammatory markers.'],
    didnt: [
      { chose: 'You admitted him for IV antibiotics.', why: 'A systemically well patient with uncomplicated diverticulitis can be managed at home, often without antibiotics.', should: 'Paracetamol, clear fluids and review within 48 hours; antibiotics if he is systemically unwell or immunosuppressed; CT if a complication is suspected.' },
    ],
    better: ['Decide where a patient should be treated before choosing the treatment.'],
    reading: [{ title: 'Diverticular disease', note: 'Uncomplicated versus complicated diverticulitis.', skills: ['Decision making', 'Management'] }],
    breakdown: [],
  },
}

/** The debriefs written so far (the Admin starts from these). */
export const WRITTEN_DEBRIEFS: Record<PatientId, DebriefContent> = D

/** A patient's debrief: the Admin's (prototype), else the written one, else the generic template. */
export function debriefFor(p: Patient): DebriefContent {
  const c = ADMIN_DEBRIEFS?.[p.id] ?? D[p.id] // 12 Nov: a patient the Admin save has no debrief for falls back to the written one
  const out = structuredClone(c ?? genericDebrief(p))
  out.breakdown = out.breakdown.slice(0, COMPETENCIES.length)
  if (out.coaching) out.coaching = out.coaching.slice(0, COMPETENCIES.length)
  if (!out.breakdown.length) {
    out.breakdown = COMPETENCIES.map((cmp) => ({ yours: `Your ${cmp.short.toLowerCase()} choices for this patient.`, correct: `The expected ${cmp.short.toLowerCase()} for this patient.` }))
  }
  return out
}

/** The generic template for a patient with no written debrief. */
export function genericDebrief(p: Patient): DebriefContent {
  return {
    happened: `${honorific(p)} came in with ${(p.presentation ?? 'their symptoms').toLowerCase()}. The professor's full account of the case appears here.`,
    worked: ['You took a structured history and asked about red-flag symptoms.', 'You examined the right system.'],
    didnt: [{ chose: 'You ordered several tests at once.', why: 'Tests without a question behind them slow the decision and can mislead.', should: 'Name your leading diagnosis and the one test that would change your plan.' }],
    better: ['Say your leading diagnosis out loud before ordering tests.', 'Practise next: your lowest competency in this rotation.'],
    reading: [{ title: `${rotation(p.rotation).name}: key presentations`, note: 'From the Library.', skills: ['Decision making'] }],
    breakdown: [],
  }
}

export const MATERIAL_ICONS = {
  Guide: 'M4 5h11M4 10h16M4 15h11M4 20h8',
  Reading: 'M3 6.5C5.5 5 9 5 12 7c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5zM12 7v12.5',
  Video: 'M5 4l14 8-14 8z',
  Grading: 'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11',
  Reference: 'M7 3h10v18l-5-4-5 4zM10 8h4',
}
const EXAM: Record<string, [string, string]> = {
  gastro: ['Taking a history for abdominal pain', 'Examining the abdomen'],
  resp: ['Taking a history for cough and breathlessness', 'Examining the chest'],
  cardio: ['Taking a history for chest pain', 'Examining the cardiovascular system'],
  endo: ['Taking a thyroid history', 'Examining the thyroid'],
  derm: ['Describing a rash', 'Examining the skin'],
  surgery: ['The acute abdomen: history', 'Examining a lump and a hernia'],
  peds: ['Taking a history from a parent', 'Examining a child'],
  msk: ['Taking a joint history', 'Examining the knee, shoulder and back'],
  neuro: ['Taking a headache history', 'The neurological examination'],
  eyes: ['Taking an eye history', 'Visual acuity and fundoscopy'],
  uro: ['Taking a urinary history', 'Examining the abdomen and genitalia'],
  obgyn: ['Taking a gynecological and obstetric history', 'Abdominal examination in pregnancy'],
}
/** A rotation's reading list: the one written in the Admin, or the four generic titles. */
export function materialsFor(r: Rotation): Material[] {
  const own = ADMIN_MATERIALS[r.id]
  return (own?.length ? own : genericMaterials(r)).map(asShown)
}
/** A reference shows its citation (source, year) as its line, then its note. */
const asShown = (m: Material): Material => {
  if (m.kind !== 'Reference') return m
  const cite = [m.source?.trim(), m.year?.trim()].filter(Boolean).join(', ')
  return { ...m, note: [cite, m.note.trim()].filter(Boolean).join(' · ') }
}

/** Certificate wording shared by every rotation; `{target}` becomes the target score. Each rotation may set its own title. */
export interface CertificateSetup { kind: string; rule: string; stampTop: string; stampMain: string; titles: Record<RotationId, string> }
export const DEFAULT_CERTIFICATE: CertificateSetup = {
  kind: 'Certificate of completion',
  rule: 'for completing all six patients, with every competency at {target}% or more',
  stampTop: 'Cleared for',
  stampMain: 'On call',
  titles: {},
}
/** What a rotation's certificate says: the Admin's wording (prototype), else the default. */
export function certificateFor(r: Rotation, setup: CertificateSetup = ADMIN_CERTIFICATE ?? DEFAULT_CERTIFICATE): CertificateWording {
  return { kind: setup.kind, title: setup.titles[r.id]?.trim() || r.name, rule: setup.rule.split('{target}').join(String(targetFor(r.id))), stampTop: setup.stampTop === 'Signed off' ? 'Cleared for' : setup.stampTop, stampMain: setup.stampMain }
}
/** Starter references and papers per rotation (team showcase, 9 Nov 2026: "more references and papers", Gastroenterology first).
 *  Real, widely used guidelines; faculty to confirm the list and editions. Each rotation's own list is set in Admin → Materials. */
export const STARTER_REFERENCES: Record<RotationId, Material[]> = {
  // Only references that don't name a rotation patient's diagnosis (rule 18: learners see this list before meeting
  // them). Changed 9 Nov: the IBD, coeliac, upper GI bleeding, Blatchford and pancreatitis guidelines moved to the
  // debrief reading of the patient they belong to (Adha Hunt, Nino Akobia, Mary Washington, Larry Simpson).
  gastro: [
    { kind: 'Reference', title: 'Guidelines for the investigation of chronic diarrhoea in adults (3rd edition)', source: 'Arasaradnam RP et al. Gut', year: '2018', note: 'Which tests first, including faecal calprotectin and coeliac serology.', skills: ['Decision making'] },
    { kind: 'Reference', title: 'Constipation (Clinical Knowledge Summary)', source: 'NICE CKS', note: 'Causes, red flags and laxatives in order.', skills: ['History taking', 'Treatment'] },
  ],
}

/** Splits a rotation's materials into the study tiles and the references list. */
export const splitMaterials = (list: Material[]) => ({ study: list.filter((m) => m.kind !== 'Reference'), refs: list.filter((m) => m.kind === 'Reference') })

/** The four generic titles every rotation starts with, plus any starter references. */
export function genericMaterials(r: Rotation): Material[] {
  const [guide, video] = EXAM[r.id] ?? ['Taking a focused history', 'The focused examination']
  return [
    { kind: 'Guide' as const, title: guide, note: 'What to ask, in order.', skills: ['History taking'] },
    { kind: 'Reading' as const, title: `Common ${r.name === r.name.toUpperCase() ? r.name : r.name.toLowerCase()} presentations`, note: r.presentations.slice(0, 3).join(', ') + '.', skills: ['Decision making'] },
    { kind: 'Video' as const, title: video, note: 'Inspect, palpate, percuss, listen.', skills: ['Physical exam'] },
    { kind: 'Grading' as const, title: 'How this rotation is graded', note: `The six skills and the ${r.target ?? 80}% target.` },
    // Raw items: materialsFor() adds a reference's citation line, so the Admin keeps source and year as fields.
    ...(STARTER_REFERENCES[r.id] ?? []),
  ]
}

/** The onboarding questions' answers. Edited in the Admin (Settings); learners see them during onboarding. */
export interface Onboarding {
  careers: { label: string; reply: string }[]
  /** Exactly one reason is the placement one: choosing it asks where the placement is. */
  reasons: { label: string; placement?: boolean }[]
  /** Weekly time, the one place time is shown; each answer becomes a weekly goal in visits. */
  times: { label: string; visits: number }[]
  /** How did you find us? (11 Nov, Samyak: "we want to see what type of marketing works well for us"). The last
   *  question; it doesn't change the plan. "Something else" asks for a few words. */
  sources?: string[]
}
export const DEFAULT_ONBOARDING: Onboarding = {
  careers: [
    { label: 'Medical student', reply: 'You\'ll see the patients your exams are built around.' },
    { label: 'Nursing student', reply: 'You\'ll practise the assessments you\'ll do on the ward.' },
    { label: 'Physician assistant student', reply: 'These are the patients you\'ll see on rotation.' },
    { label: 'Pre-med (including high school)', reply: 'Welcome. You\'ll get a feel for how doctors think.' },
    { label: 'Resident or junior doctor', reply: 'Use it to stay sharp on the patients you see at work.' },
    { label: 'International medical graduate', reply: 'You\'ll practise the way patients are managed here.' },
    { label: 'Practising clinician', reply: 'Welcome. Each rotation ends with a certificate you can keep.' },
    { label: 'Something else', reply: 'Thanks. I\'ll keep things general to start.' },
  ],
  reasons: [
    { label: 'Preparing for a career in medicine or health' },
    { label: 'Preparing for an exam' },
    { label: 'Upcoming placement or new job', placement: true },
    { label: 'Continuing professional development' },
    { label: 'Something else' },
  ],
  times: [
    { label: 'Less than 1 hour', visits: 1 },
    { label: '1–3 hours', visits: 3 },
    { label: '3–6 hours', visits: 5 },
    { label: 'More than 6 hours', visits: 10 },
  ],
  sources: [
    'Google or another search engine', 'ChatGPT or another AI assistant', 'Instagram', 'TikTok', 'YouTube',
    'Reddit', 'LinkedIn', 'A friend or classmate', 'My school or a professor', 'Something else',
  ],
}
const OB: Onboarding = ADMIN_ONBOARDING ?? DEFAULT_ONBOARDING
export const CAREERS = OB.careers.map((c) => c.label)
export const CAREER_REPLY: Record<string, string> = Object.fromEntries(OB.careers.map((c) => [c.label, c.reply]))
export const WHYS = OB.reasons.map((r) => r.label)
/** The reason that asks for the placement's details next. */
export const PLACEMENT_WHY = OB.reasons.find((r) => r.placement)?.label ?? ''
export const TIMES = OB.times
export const SOURCES = OB.sources ?? DEFAULT_ONBOARDING.sources ?? []

export const OUT_OF_SCOPE = 'That’s one for your professor. I look after who you see and where things are.'

/** "Show me around" (Admin → Show me around, 10 Nov). Per learner page: the charge nurse's first-visit tip, and the
 *  tour's stops in order, each pointing at a place on the page (a `data-tour` anchor) with what she says there. */
/** `click` (24 Nov): she asks the learner to click this place; the tour waits there until they do. */
export interface TourStop { target: string; text: string; click?: boolean }
export interface TourPage { tip: string; stops: TourStop[] }
export type TourSetup = Record<string, TourPage>

/** The learner pages that have a tip or a tour, in menu order, with their names for authors. */
export const TOUR_PAGES: { id: string; label: string }[] = [
  { id: 'home', label: 'Home' }, { id: 'rotations', label: 'Rotations' }, { id: 'oncall', label: 'Shifts' },
  { id: 'progress', label: 'Progress' }, { id: 'portfolio', label: 'Portfolio' }, { id: 'library', label: 'Library' }, { id: 'patient', label: 'Patient page' },
  { id: 'debrief', label: 'Debrief' }, { id: 'account', label: 'Settings' }, { id: 'plans', label: 'Plans' },
]

/** Places a stop can point at. `pages` = where the place exists; none = on every page (the side menu and the nurse).
 *  `desktop` = hidden on phones, so the tour skips it there. A new place needs a `data-tour` anchor in the code first. */
export const TOUR_PLACES: { id: string; label: string; pages?: string[]; desktop?: boolean }[] = [
  { id: 'nav', label: 'Side menu', desktop: true },
  { id: 'week', label: 'This week card', desktop: true },
  { id: 'nurse', label: 'The charge nurse' },
  // 24 Nov: each page's tour ends by pointing at the next page in the menu (the side menu on desktop, the bar on phones).
  { id: 'nav-home', label: 'Menu: Home' }, { id: 'nav-rotations', label: 'Menu: Rotations' }, { id: 'nav-oncall', label: 'Menu: Shifts' },
  { id: 'nav-progress', label: 'Menu: Progress' }, { id: 'nav-portfolio', label: 'Menu: Portfolio' }, { id: 'nav-library', label: 'Menu: Library' },
  { id: 'patient', label: 'Next patient card', pages: ['home'] },
  { id: 'path', label: 'Phase path', pages: ['home', 'rotations'] },
  { id: 'map', label: 'Skills map', pages: ['home', 'rotations', 'progress'] },
  { id: 'reading', label: 'Reading', pages: ['home', 'rotations'] },
  { id: 'patients', label: 'The six patients', pages: ['rotations'] },
  // 1 Dec: one phase at a time, its pips and its two patients together.
  // 3 Dec: four phases (Baseline · Guided · Supervised · Independent).
  { id: 'phase-0', label: 'Baseline: pip and patient', pages: ['rotations'] },
  { id: 'phase-1', label: 'Guided: pip and patient', pages: ['rotations'] },
  { id: 'phase-2', label: 'Supervised: pips and patients', pages: ['rotations'] },
  { id: 'phase-3', label: 'Independent: pips and patients', pages: ['rotations'] },
  { id: 'oncall-status', label: 'On-call status', pages: ['oncall'] },
  { id: 'board', label: 'Shift board', pages: ['oncall'] },
  { id: 'past', label: 'Past shift patients', pages: ['oncall'] },
  { id: 'lockedpath', label: 'The way to shifts (before the first certificate)', pages: ['oncall'] },
  { id: 'controls', label: 'Map controls', pages: ['progress'] },
  { id: 'mypatients', label: 'My patients', pages: ['progress'] },
  { id: 'habits', label: 'Clinical habits', pages: ['progress'] },
  { id: 'better', label: 'Better with each visit', pages: ['progress'] },
  // 18 Nov: the Portfolio tab.
  { id: 'pfshare', label: 'E-portfolio: public or private', pages: ['portfolio'] },
  { id: 'pfcerts', label: 'Certificates', pages: ['portfolio'] },
  { id: 'pfover', label: 'Every visit, over time', pages: ['portfolio'] },
  { id: 'ppheader', label: 'Patient header', pages: ['patient'] },
  { id: 'ppstart', label: 'Start or resume button', pages: ['patient'] },
  { id: 'ppvisits', label: 'Visits and debriefs', pages: ['patient'] },
  // 12 Nov (Samyak: "every single page needs it"): places on Library, Debrief, Settings and Plans.
  // 20 Nov: the Library was rebuilt from the library export (search, the rotation's shelf, collections).
  { id: 'libsearch', label: 'Search', pages: ['library'] },
  { id: 'libshelf', label: 'For your rotation', pages: ['library'] },
  { id: 'libcollections', label: 'Collections', pages: ['library'] },
  { id: 'dbscore', label: 'Score, date and time', pages: ['debrief'] },
  { id: 'dbfix', label: 'Your one fix', pages: ['debrief'] },
  { id: 'dbmap', label: 'This visit on the map', pages: ['debrief'] },
  { id: 'dbread', label: 'How to score higher', pages: ['debrief'] },
  { id: 'dbnext', label: 'What’s next', pages: ['debrief'] },
  { id: 'setnav', label: 'Settings sections', pages: ['account', 'plans'], desktop: true },
  { id: 'set-profile', label: 'Profile', pages: ['account'] },
  { id: 'set-practice', label: 'Practice', pages: ['account'] },
  { id: 'set-nurse', label: 'Nurse', pages: ['account'] },
  { id: 'set-sharing', label: 'Sharing', pages: ['account'] },
  { id: 'set-plan', label: 'Plan and billing', pages: ['account'] },
  { id: 'plchoose', label: 'Free and Premium', pages: ['plans'] },
  { id: 'plwhat', label: 'What’s included', pages: ['plans'] },
]
export const tourPlacesFor = (page: string) => TOUR_PLACES.filter((x) => !x.pages || x.pages.includes(page))

/** Today's tips and tours (moved here from screens/Nurse.tsx so the Admin can edit them). */
/** The ward line under Home's greeting (20 Nov, Samyak: "a subtitle… something to add to the narrative that this is a
 *  virtual hospital… generic… like 10 lines that the system can rotate between or randomize"). One is picked at random
 *  when the site loads and kept for that visit. Rules: plain statements about how the hospital works, no mood lines or
 *  jokes, no exclamation marks; nothing about what the learner has or hasn't done, no time, no guilt; "patient" and
 *  "rotation", never "case". */
/** Home's line under the greeting (20 Nov, Samyak: "more in the lines of welcome back to your virtual hospital").
 *  Replaced the ten hospital facts from earlier the same day (kept in 06). Plain, no exclamation marks. */
export const WARD_LINES: string[] = [
  'Welcome back to your virtual hospital.',
  'Welcome back to the ward.',
  'Welcome back. Your virtual hospital is open.',
  'Welcome back to OnCall, your virtual hospital.',
  'Welcome back. Your patients are on the ward.',
]
/** A learner's first Home, before any visit. */
export const WARD_LINE_FIRST = 'Welcome to your virtual hospital.'
/** Back after a break: the greeting already says "Welcome back", so the line doesn't repeat it. */
export const WARD_LINE_BREAK = 'Your virtual hospital is right where you left it.'
let wardLineAt = -1
/** This visit's line: first visit and back-after-break are fixed; otherwise random once per page load. */
export function wardLine(kind: 'first' | 'break' | 'back' = 'back'): string {
  if (kind === 'first') return WARD_LINE_FIRST
  if (kind === 'break') return WARD_LINE_BREAK
  if (wardLineAt < 0) wardLineAt = Math.floor(Math.random() * WARD_LINES.length)
  return WARD_LINES[wardLineAt]
}

export const DEFAULT_TOUR: TourSetup = {
  // What Grace says on a tour that plays by itself. Three rules, all Samyak's, 24 Nov:
  // 1. She runs the ward ("she's the one managing the patient… who you see… talking to them before you meet them"):
  //    she booked them, took their details, puts you on call. Never a guide describing a page.
  // 2. She talks like a person ("make her sound like an actual person. Right now, she sounds very AI"): the way a
  //    busy charge nurse talks to a new doctor on the ward. Contractions, short turns, the odd question or aside,
  //    and no two lines built the same way. Not a row of tidy "I keep your X here" sentences.
  // 3. Each page ends by saying where to go next.
  home: { tip: 'This is Home. Your next patient’s always here.', stops: [
    { target: 'patient', text: 'This is who’s next. I always put your next patient at the top.' },
    { target: 'path', text: 'Six patients a rotation. Your baseline first, then Guided, Supervised and Independent, and your professor steps back a bit each time.' },
    { target: 'map', text: 'I keep an eye on your skills here. See the grey ring? That’s 80%, and that’s what you’re aiming for.' },
    // 1 Dec (Samyak: "not descriptive enough and it sounds very AI"): what the goal is, where it came from, and how the days fill.
    { target: 'week', text: 'Your weekly goal, set from the time you gave me. Each patient you finish fills in that day. Shift patients count too.' },
    { target: 'nurse', text: 'And this is me. If you’re not sure who to see or where something is, just ask.' },
    { target: 'nav-rotations', text: 'Have a look at Rotations when you’re done here. I’ll show you who I’ve lined up.' },
  ] },
  rotations: { tip: 'Six patients, four phases. Click a skill on the map if you want the detail.', stops: [
    // One stop per phase (01: help and tries); each lights that phase's pips and its patients (1 Dec).
    // 3 Dec (Samyak): 1 Baseline · 1 Guided · 2 Supervised · 2 Independent. Baseline: help with how OnCall works only, no
    // medical help, no retries. Guided: medical help (his briefings and hints, never the answer), three tries.
    { target: 'phase-0', text: 'First, your baseline. One patient, so we see what you already know. Your professor shows you how things work, but there’s no medical help, and one try at each answer.' },
    { target: 'phase-1', text: 'Then one Guided patient. Your professor talks you through it, with hints, and you get three tries at each answer.' },
    { target: 'phase-2', text: 'Then two Supervised. Your professor still shows you where to go next, but the hints stop, and you’re down to two tries.' },
    { target: 'phase-3', text: 'The last two are Independent. No help and one try at each answer, the same as a real shift. I’ll open each phase once you’ve finished the one before.' },
    { target: 'patients', text: 'These are your six patients. Click one to open their page.' },
    { target: 'map', text: 'Your scores for the rotation. Click a skill and I’ll tell you who’s worth seeing again.' },
    { target: 'reading', text: 'I’ve left some reading here for this rotation, if you want it.' },
    { target: 'nav-oncall', text: 'Go and look at Shifts next. That’s where I put you on call.' },
  ] },
  oncall: { tip: 'On a shift I send you whoever comes in. You decide who’s first.', stops: [
    { target: 'oncall-status', text: 'These are the rotations I’ve got you on call for.' },
    { target: 'board', text: 'This is your shift. They’re listed as they came in, but who you see first is up to you.' },
    { target: 'past', text: 'Everyone you’ve seen on a shift is here, along with their debrief.' },
    { target: 'lockedpath', text: 'I can’t put you on a shift yet. Finish your rotation and get the certificate first.' },
    { target: 'nurse', text: 'If you’ve got questions before then, ask me.' },
    { target: 'nav-progress', text: 'Progress is worth a look next. You’ll see how your scores are moving.' },
  ] },
  progress: { tip: 'Your scores are here. Click a skill and I’ll tell you who to see again.', stops: [
    { target: 'controls', text: 'These change what the map shows, or let you compare.' },
    { target: 'map', text: 'This is everything, all your rotations together. Click a skill for the detail.' },
    { target: 'better', text: 'Seeing a patient a second time usually lifts your score. This shows you by how much.' },
    { target: 'mypatients', text: 'And this is everyone I’ve sent you so far.' },
    { target: 'nav-portfolio', text: 'Portfolio’s next. That’s where your certificates go.' },
  ] },
  portfolio: { tip: 'This is your whole account. Nobody sees your e-portfolio unless you make it public.', stops: [
    { target: 'pfshare', text: 'You decide if your e-portfolio is public or private. Change it here.' },
    { target: 'pfcerts', text: 'Your certificates, and the ones you’re still working on.' },
    { target: 'pfover', text: 'Every dot is a visit. The line shows which way your scores are going.' },
    { target: 'nav-library', text: 'The Library’s the last one, if you feel like reading.' },
  ] },
  library: { tip: 'Reading and videos, if you want them. None of it’s required.', stops: [
    { target: 'libsearch', text: 'Looking for something? Search for it here.' },
    { target: 'libshelf', text: 'I’ve sorted the reading for your rotation by skill.' },
    { target: 'libcollections', text: 'Or just browse.' },
    { target: 'nurse', text: 'Not sure where to start? Ask me.' },
    { target: 'nav-home', text: 'That’s every page. Head back to Home when you’re ready and I’ll have your next patient waiting.' },
  ] },
  patient: { tip: 'Everything I have on this patient is on this page.', stops: [
    { target: 'ppheader', text: 'I spoke to the patient when they came in, and this is what they told me. You’ll get the rest when you talk to them.' },
    { target: 'ppvisits', text: 'Each time you see this patient, I file the visit and its debrief here.' },
    { target: 'ppstart', text: 'Start the visit here when you’re ready, or pick up where you stopped. Your professor will debrief you after.' },
  ] },
  debrief: { tip: 'These are your professor’s notes on the visit. If it’s about the medicine, ask your professor.', stops: [
    { target: 'dbscore', text: 'Your score, the date, and how long you were with the patient.' },
    { target: 'dbfix', text: 'I’d start here. It’s the one change that would have helped most.' },
    { target: 'dbmap', text: 'This visit on your map. The grey ring is the 80% target.' },
    { target: 'dbread', text: 'Your professor’s plan for the skills that came in under target.' },
    { target: 'dbnext', text: 'When you’ve read it, your next patient is right here.' },
  ] },
  account: { tip: 'Your voice, your weekly goal and your account are all in here.', stops: [
    { target: 'setnav', text: 'Jump to any section from this list.' },
    { target: 'set-profile', text: 'This is the name I print on your certificates.' },
    { target: 'set-practice', text: 'Tell me how many visits a week you want, and pick your voice as the doctor.' },
    { target: 'set-nurse', text: 'If my tips get in the way, turn them off here. I won’t mind.' },
    { target: 'set-plan', text: 'Your plan and billing.' },
    { target: 'nav-home', text: 'Done here? Your next patient’s on Home.' },
  ] },
  plans: { tip: 'Two plans, Free and Premium. Whatever you’ve done stays yours on either.', stops: [
    { target: 'plchoose', text: 'This is the plan you’re on, next to the other one.' },
    { target: 'plwhat', text: 'And this is what you get with each.' },
    { target: 'nurse', text: 'Any questions about plans, ask me.' },
    { target: 'nav-home', text: 'Once you’ve decided, head back to Home. Your patient’s waiting.' },
  ] },
}

/** A page's first-visit tip ('' = none) and tour stops: the Admin's (prototype), else today's. */
// 12 Nov: a page the Admin's saved setup has no stops for (saved before that page had a tour) takes today's stops, so
// every page always has Show me around; the Admin's tip and any stops it did write still win.
// 24 Nov: every default line was reworded (they are now what she says on a tour that plays by itself). An Admin copy
// saved before then still holds the old ones and would hide the new ones, so a page whose saved lines are all old
// defaults, never edited, takes today's. One edited line is enough for the Admin's page to win as before.
const OLD_TOUR_LINES = new Set([
  'All six patients. Click one to open their page.',
  'And I’m always here. Ask me anything about finding your way.',
  'And where to go next.',
  'Ask me anything while you get there.',
  'Click any skill to see which patients to see again.',
  'Each rotation goes Guided, Supervised, then Independent. Two patients each.',
  'Each rotation has six patients in three phases. Click a skill on the map for more.',
  // 3 Dec: the 2 · 2 · 2 defaults, replaced by 1 Baseline · 1 Guided · 2 · 2.
  'Six patients, three phases. Click a skill on the map if you want the detail.',
  'Six patients a rotation, two at a time. Guided first, then Supervised, then Independent, and your professor steps back a bit each time.',
  'Two Guided patients first. Your professor shows you around on the first, then talks you through the second, with hints. Three tries at each answer.',
  'Then two Supervised. Your professor still shows you where to go next, but the hints stop, and you’re down to two tries.',
  'The last two are Independent. No help and one try at each answer, the same as a real shift. I’ll open each phase once you’ve finished the one before.',
  'Every certificate, and the ones you’re working towards.',
  'Every shift patient you’ve seen, with their debriefs.',
  'Every visit and its debrief.',
  'Every visit as a dot, with where you’re heading.',
  'Everyone you have seen.',
  'Everything about this patient lives on this page.',
  'Everything combined. Click a skill for details.',
  'Extra reading and videos. Nothing here is required.',
  'Free or Premium. Everything you do stays yours on either.',
  'How much each visit with a patient adds.',
  'Jump to any section from here.',
  'Make your e-portfolio public or private here.',
  'Not sure what to read? Ask me.',
  'On a shift, patients are mixed. You choose the order.',
  'Or browse by collection.',
  'Phases open in order.',
  'Questions about plans? Ask me.',
  'Reading and references for this rotation.',
  'Reading picked for your rotation, by skill.',
  'Search every article and video by name.',
  'Show, compare and switch views here.',
  'Start here: the one thing that would have changed the most.',
  'Start, or pick up where you stopped.',
  'This is Home. Your patient and your week are always here.',
  'This is where I put you on call.',
  'This visit on the map. The grey ring is the 80% target.',
  'Tips from me, on or quiet.',
  'Visits this week. Rotations and shifts both count.',
  'What each plan includes, side by side.',
  'What we know on arrival. Nothing more.',
  'Your name as it prints on certificates.',
  'Your next patient is always at the top.',
  'Your plan and billing.',
  'Your plan, and the other one.',
  'Your professor’s notes on this visit. Ask them about the medicine.',
  'Your professor’s plan for each skill under target.',
  'Your score for this visit, when you saw them, and how long it took.',
  'Your scores for the whole rotation. Click a skill to see who to see again.',
  'Your shift. You choose the order.',
  'Your skills for this whole rotation. The grey ring is the 80% target.',
  'Your voice, goal and account settings.',
  'Your way to shifts: earn your rotation’s certificate.',
  'Your weekly goal and your doctor’s voice.',
  'Your whole account. Your e-portfolio stays private until you make it public.',
])
const untouched = (a: TourPage) => a.stops.every((x) => !x.text.trim() || OLD_TOUR_LINES.has(x.text.trim()))
export const tourFor = (page: string): TourPage => {
  const a = ADMIN_TOUR?.[page], d = DEFAULT_TOUR[page] ?? { tip: '', stops: [] }
  if (!a) return d
  if (untouched(a)) return { tip: !a.tip.trim() || OLD_TOUR_LINES.has(a.tip.trim()) ? d.tip : a.tip, stops: d.stops }
  return a.stops.some((x) => x.text.trim()) ? a : { tip: a.tip || d.tip, stops: d.stops }
}
