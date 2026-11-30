// Content for the simulation prototype. Two patients (24 Nov):
// - Daniel Carter (daniel.ts, the default): a real case export with its own images.
// - Eric Thompson (this file): dummy content copied from the Eric Thompson walkthrough
//   (reference/simulation-screenshots/eric-thompson/); answers, vital signs, lab values and the key are made up.
// The prototype bar's Patient menu picks one; it's read once at startup (the page reloads to switch).
import { ACTIVITY, CONSULTS, DIET, MONITORING, OUTPUT, RESPIRATORY, ROOMS } from './orders'
import { DANIEL } from './daniel'

export type Scene =
  | 'patient-clothed' | 'patient-gown' | 'face' | 'back' | 'back-steth' | 'abdomen'
  | 'doctor' | 'doctor-talking' | 'room' | 'curtain'
  | 'dc-talk' | 'dc-sit' // Daniel Carter: talking in his chair; sitting in his gown

/** 26 Nov: a hospital stay can run to 10 days (POD1 … POD10). */
export type Section = 'Initial Assessment' | 'Ancillary' | 'Decisions' | `POD${number}` | 'Send Home'
/** The hospital day a section is (POD3 → 3); 0 when it isn't one. */
export const podOf = (s?: string) => { const m = s?.match(/^POD(\d+)$/); return m ? Number(m[1]) : 0 }
const ERIC_SECTIONS: Section[] = ['Initial Assessment', 'Ancillary', 'Decisions', 'POD1', 'POD2', 'Send Home']

const ALL_CHART_TABS = [
  'History Taking', 'Physical Exam', 'Provisional Diagnosis', 'Decisions', 'Lab Tests',
  'Final Diagnosis', 'Management Decisions', 'Progress Notes', 'Send Home', 'Discharge Notes',
] as const
export type ChartTab = (typeof ALL_CHART_TABS)[number]

const ERIC_PATIENT = { name: 'Eric Thompson', age: 60, sex: 'Male', tag: 'Cardiac' }
export const DOCTORS = ['Dr. James Bailey', 'Dr. Jenny Park']
export const LEVELS = [
  { n: 1, label: 'History Taking', colour: '#22c55e' },
  { n: 2, label: 'History & Physical Exam', colour: '#eab308' },
  { n: 3, label: 'Full Continuum of Care', colour: '#f97316' },
  { n: 4, label: 'Full Continuum of Care without mistakes', colour: '#ef4444' },
]

/** When each letter of a spoken answer starts (ms), from the case's voice track: drives the talking mouth. */
export type Lip = { say: string; t: number[]; end: number }
export type HistoryQuestion = { q: string; a: string; required?: boolean; rel?: string; lip?: Lip }
export type HistoryCategory = { name: string; icon: string; questions: HistoryQuestion[] }
export type OrderGroup = { label: string; type: 'radios' | 'freq' | 'none'; options?: string[] }
export type OrderCategory = { name: string; groups: OrderGroup[]; correct?: string }

type Base = { id: string; section: Section; title: string; chartTab: ChartTab; scene: Scene }
export type Step =
  | (Base & { kind: 'history'; categories: HistoryCategory[] })
  | (Base & { kind: 'exam' })
  | (Base & { kind: 'radio'; question: string; options: string[]; correct: string; timing?: { when: string[]; label: string; options: string[] }; reminder?: string })
  | (Base & { kind: 'check'; question: string; options: string[]; correct: string[] })
  | (Base & { kind: 'orders'; categories: OrderCategory[]; repeat?: Record<string, string> })
  | (Base & { kind: 'inputs' })
  | (Base & { kind: 'meds' })
  | (Base & { kind: 'labs'; applicable: number; tests: string[]; correct?: string[] })
  | (Base & { kind: 'tags'; prompt: string; label: string; placeholder: string; options: string[]; custom?: boolean; correct?: string[] })
  | (Base & { kind: 'either'; question: string; a: string; b: string; wide?: boolean })

/* ---------- History ---------- */
const HISTORY: HistoryCategory[] = [
  { name: 'Patient Information', icon: 'info', questions: [
    { q: 'What is your name?', a: 'Eric Thompson.' },
    { q: 'How old are you?', a: 'I am 60.' },
    { q: 'What do you do for work?', a: 'I run a small trucking company. A lot of sitting, a lot of stress.' },
  ] },
  { name: 'Chief Complaint', icon: 'complaint', questions: [
    { q: 'What seems to be the problem today?', a: 'I have a crushing pain in the middle of my chest.', required: true },
  ] },
  { name: 'History of Present Illness', icon: 'hpi', questions: [
    { q: 'When did the pain start?', a: 'It started about 45 minutes ago.', required: true },
    { q: 'How did the pain start? Suddenly or gradually?', a: 'Suddenly. It came on all at once.', required: true },
    { q: 'What were you doing when the pain started?', a: 'I was carrying boxes up the stairs at work.', required: true },
    { q: 'Have you ever had this problem before?', a: 'I have had some tightness when I walk uphill, but never like this.', required: true },
    { q: 'Is the pain related to any particular position?', a: 'No, it is the same whether I sit or lie down.' },
    { q: 'Is the pain related to any particular time of day?', a: 'No, not that I have noticed.' },
    { q: 'Is the pain getting better?', a: 'No, it is not easing off.', required: true },
    { q: 'Is the pain getting worse?', a: 'Yes, it is getting heavier.', required: true },
    { q: 'What makes the pain better?', a: 'Nothing really. I tried sitting down and it did not help.', required: true },
    { q: 'What makes the pain worse?', a: 'Moving around makes it worse.', required: true },
    { q: 'Does resting help relieve your pain?', a: 'Not this time.', required: true },
    { q: 'Does the pain go anywhere else?', a: 'It goes into my left arm and up to my jaw.', required: true },
    { q: 'How would you rate the pain from 1 to 10?', a: 'About an 8.' },
    { q: 'Do you have any shortness of breath?', a: 'Yes, I feel short of breath.', required: true },
    { q: 'Have you been sweating or feeling nauseous?', a: 'I am sweating a lot and I feel sick to my stomach.', required: true },
  ] },
  { name: 'Past Medical History', icon: 'pmh', questions: [
    { q: 'Do you have any medical conditions?', a: 'High blood pressure and high cholesterol.', required: true },
    { q: 'Do you take any medications?', a: 'A blood pressure pill, when I remember.', required: true },
    { q: 'Do you have any allergies?', a: 'None that I know of.' },
    { q: 'Have you had any surgeries?', a: 'My appendix was taken out when I was a kid.' },
  ] },
  { name: 'Family History', icon: 'family', questions: [
    { q: 'Does anyone in your family have heart disease?', a: 'My father died of a heart attack at 58.', required: true },
    { q: 'Does anyone in your family have diabetes?', a: 'My mother has diabetes.' },
  ] },
  { name: 'Social History', icon: 'social', questions: [
    { q: 'Do you smoke?', a: 'About a pack a day for thirty years.', required: true },
    { q: 'Do you drink alcohol?', a: 'A few beers most nights.' },
    { q: 'Do you exercise?', a: 'Not really.' },
  ] },
  { name: 'Review of Systems', icon: 'ros', questions: [
    { q: 'Have you had a fever or chills?', a: 'No.' },
    { q: 'Have you had a cough?', a: 'Just my usual smoker’s cough.' },
    { q: 'Have you had any swelling in your legs?', a: 'No.' },
  ] },
]


const HISTORY_POD2: HistoryCategory[] = [
  { name: 'Inquiry', icon: 'info', questions: [
    { q: 'How are you feeling?', a: 'I feel much better now.', required: true },
    { q: 'Do you have any difficulty breathing or shortness of breath?', a: 'No, my breathing is fine.', required: true },
    { q: 'Do you feel hot or cold?', a: 'No, I feel comfortable.' },
    { q: 'Do you feel nauseous?', a: 'No.' },
    { q: 'Have you been vomiting?', a: 'No.' },
    { q: 'When was your last bowel movement or gas passing?', a: 'This morning.' },
  ] },
  { name: 'History of Present Illness', icon: 'hpi', questions: [
    { q: 'Do you have any pain?', a: 'No, the chest pain is gone.', required: true },
    { q: 'How is your appetite?', a: 'It is coming back.' },
  ] },
]

/* ---------- Orders ---------- */
const FREQ_ROWS = ['SBP', 'DBP', 'RR', 'Temperature', 'Pulse', 'O2Sat', 'GCS']
export { FREQ_ROWS }
export const FREQ_OPTIONS = ['None', 'QD', 'BID', 'TID']

// Activity and Diet are shared with Daniel's home orders: orders.ts.
const GENERAL_ORDERS = [ACTIVITY, DIET, MONITORING, RESPIRATORY, OUTPUT] // also exported from orders.ts for Daniel

const HOME_ORDERS: OrderCategory[] = [
  { ...ACTIVITY, correct: 'Active | Activity as Tolerated' },
  { ...DIET, correct: 'Non NPO | Cardiac Diet' },
]

/* ---------- Inputs ---------- */
export const INPUTS = [
  { name: 'Administer Oral Fluid', modal: 'Oral Fluids', count: 'Oral Inputs', none: 'NO ORAL INPUT ADDED.',
    text: 'Select required oral fluid(s) to administer to your patient. You can type the rate and duration.',
    items: ['Water', 'Clear Fluids', 'Oral Rehydration Solution', 'Juice', 'Milk', 'Nutritional Supplement'] },
  { name: 'Administer an IV Fluid', modal: 'Iv Fluids', count: 'IV Fluids Inputs', none: 'NO IV FLUID INPUT ADDED.',
    text: 'Select required iv(s) fluids to administer to your patient. You can type the rate and duration.',
    items: ['Dextran40 10%/Gentran 40', 'Dextran40 10%/NaCl 0_9%', 'Dextrose 10%', 'Dextrose 10%/NaCl 0_9%', 'Dextrose 20%', 'Dextrose 3_33%/NaCl 0_3%', 'Dextrose 5%', 'Dextrose 5%/NaCl 0_20%', 'Dextrose 5%/NaCl 0_45%', 'NaCl 0_9% (Normal Saline)', 'Ringer’s Lactate'] },
  { name: 'Administer Blood Products', modal: 'Blood Products', count: 'Blood Inputs', none: 'NO BLOOD INPUT ADDED.',
    text: 'Select required blood product(s) to administer to your patient. You can type the rate and duration.',
    items: ['Packed Red Blood Cells', 'Fresh Frozen Plasma', 'Platelets', 'Cryoprecipitate', 'Whole Blood', 'Albumin 5%'] },
]

/* ---------- Medications ---------- */
export const MEDS = [
  ['Chlorhexidine', '10% solution'], ['Tetracycline', '1% Ointment'], ['Triamcinolone', '0.25% Oral gel'],
  ['Benzydamine', '5% Oral gel'], ['Magnesium hydroxide', '1.5g suspension'], ['Magnesium hydroxide/simethicone', '1.5g suspension'],
  ['Cimetidine', '150mg/mL inj'], ['Famotidine', '20mg tab'], ['Famotidine', '40mg/5mL oral suspension'], ['Ranitidine/Zantac(Adults)', '50 mg/2 mL Inj'],
  ['Acetylsalicylic acid (Aspirin)', '81mg tab'], ['Acetylsalicylic acid (Aspirin)', '325mg tab'], ['Nitroglycerin', '0.4mg SL spray'],
  ['Morphine', '10mg/mL inj'], ['Metoprolol', '25mg tab'], ['Atorvastatin', '80mg tab'], ['Clopidogrel', '75mg tab'],
  ['Heparin', '5000 units/mL inj'], ['Ramipril', '2.5mg cap'], ['Ondansetron', '4mg tab'],
].map(([name, strength], i) => ({ id: i, name, strength }))
export const MED_FREQ = ['Once', '4H', '6H', '8H', '12H', '24H', '48H', 'PRN']
/** OnCall says how often in words; the saved value stays the live simulation's code (4H, PRN…). */
export const FREQ_LABEL: Record<string, string> = { Once: 'Once', '4H': 'Every 4 hours', '6H': 'Every 6 hours', '8H': 'Every 8 hours', '12H': 'Every 12 hours', '24H': 'Every 24 hours', '48H': 'Every 48 hours', PRN: 'As needed' }
export const MED_TOTAL = 4064

/* ---------- Lab tests ---------- */
export type LabResult =
  | { kind: 'table'; rows: [string, string, string, string][] } // field, value, standard, unit
  | { kind: 'image'; src: string; report?: string }
const ERIC_LABS: Record<string, LabResult> = {
  'CBC & Differential': { kind: 'table', rows: [
    ['RBC', '4.9', '4.0 - 5.2 (Female), 4.4 - 5.7 (Male)', '10¹²/L'], ['Hemoglobin', '148', '123 - 157 (Female), 130 - 170 (Male)', 'g/L'],
    ['Hematocrit', '0.44', '0.37 - 0.46 (Female), 0.38 - 0.50 (Male)', 'g/L'], ['MCV', '90', '80 - 100', 'fL'], ['MCH', '30', '27 - 34', 'pg'],
    ['MCHC', '34', '33 - 36', 'g/dL'], ['RDW', '13.1', '11.5 - 14.5', '%'], ['WBC', '11.8', '4 - 10', '10⁹/L'],
    ['NeutrophilSegmented', '8.1', '2 - 7', '10⁹/L'], ['NeutrophilBand', '0.3', '< 0.7', '10⁹/L'], ['Lymphocyte', '2.4', '1.0 - 4.0', '10⁹/L'],
    ['Monocyte', '0.7', '0.1 - 1.0', '10⁹/L'], ['Eosinophil', '0.2', '< 0.45', '10⁹/L'], ['Basophil', '0.05', '< 0.10', '10⁹/L'],
  ] },
  'Electrolyte Panel': { kind: 'table', rows: [['Sodium', '139', '135 - 145', 'mmol/L'], ['Potassium', '4.2', '3.5 - 5.0', 'mmol/L'], ['Chloride', '102', '98 - 107', 'mmol/L'], ['Bicarbonate', '24', '22 - 29', 'mmol/L']] },
  'Kidney Function Tests': { kind: 'table', rows: [['Creatinine', '88', '60 - 110', 'µmol/L'], ['Urea', '5.6', '2.5 - 8.0', 'mmol/L'], ['eGFR', '82', '> 60', 'mL/min']] },
  'Liver Function Tests': { kind: 'table', rows: [['ALT', '32', '< 50', 'U/L'], ['AST', '68', '< 40', 'U/L'], ['ALP', '80', '40 - 130', 'U/L'], ['Bilirubin', '12', '< 21', 'µmol/L']] },
  'Coagulation Tests': { kind: 'table', rows: [['INR', '1.0', '0.9 - 1.2', ''], ['PTT', '30', '25 - 37', 's']] },
  'Lipid Profile': { kind: 'table', rows: [['Total Cholesterol', '6.8', '< 5.2', 'mmol/L'], ['LDL', '4.6', '< 3.4', 'mmol/L'], ['HDL', '0.9', '> 1.0', 'mmol/L'], ['Triglycerides', '2.4', '< 1.7', 'mmol/L']] },
  'Enzymes': { kind: 'table', rows: [['Troponin I', '2.8', '< 0.04', 'µg/L'], ['CK', '410', '30 - 200', 'U/L'], ['CK-MB', '38', '< 5', 'µg/L']] },
  'Glucose Panel': { kind: 'table', rows: [['Glucose (random)', '7.9', '3.9 - 7.8', 'mmol/L'], ['HbA1c', '6.1', '< 6.0', '%']] },
  'Xray Chest': { kind: 'image', src: 'sim/xray.jpg' },
  'Standard 12 Leads Electrocardiography': { kind: 'table', rows: [['Rhythm', 'Sinus', 'Sinus', ''], ['Rate', '104', '60 - 100', 'bpm'], ['ST segment', 'Elevation V1 - V4', 'Isoelectric', '']] },
  'Urine Culture and Sensitivity': { kind: 'table', rows: [['Culture', 'No growth', 'No growth', '']] },
  'Blood Typing': { kind: 'table', rows: [['ABO group', 'O', '', ''], ['Rh', 'Positive', '', '']] },
  'Iron Profile': { kind: 'table', rows: [['Ferritin', '120', '30 - 300', 'µg/L'], ['Iron', '18', '10 - 30', 'µmol/L']] },
  'Nasopharyngeal Swab': { kind: 'table', rows: [['Viral PCR', 'Negative', 'Negative', '']] },
}
const LABS_DAY0 = ['CBC & Differential', 'Electrolyte Panel', 'Kidney Function Tests', 'Liver Function Tests', 'Coagulation Tests', 'Lipid Profile', 'Enzymes', 'Glucose Panel', 'Xray Chest', 'Standard 12 Leads Electrocardiography', 'Urine Culture and Sensitivity', 'Blood Typing', 'Iron Profile', 'Nasopharyngeal Swab']
const LABS_POD2 = ['Coagulation Tests', 'Enzymes', 'Standard 12 Leads Electrocardiography', 'Blood Typing', 'Iron Profile', 'Nasopharyngeal Swab']

/* ---------- Physical exam (Eric: the original tool grid) ---------- */
export type ExamTool = { id: string; label: string; icon: string; scene?: Scene; finding?: string }
export const EXAM = {
  methods: [
    { id: 'superficial', label: 'Superficial palpation', icon: 'palpSoft', scene: 'abdomen', finding: 'Abdomen soft, non-tender.' },
    { id: 'deep', label: 'Deep palpation', icon: 'palpDeep', scene: 'abdomen', finding: 'No masses, no organomegaly.' },
    { id: 'percussion', label: 'Percussion', icon: 'percussion', scene: 'back', finding: 'Resonant throughout both lung fields.' },
    { id: 'auscultation', label: 'Auscultation', icon: 'stethoscope', scene: 'back-steth', finding: 'Fine crackles at both lung bases.' },
  ] as ExamTool[],
  vitals: [
    { id: 'pulse', label: 'Pulse', icon: 'pulse', finding: '104 beats per minute, regular.' },
    { id: 'bp', label: 'Blood Pressure', icon: 'bp', finding: '150/95 mmHg.' },
    { id: 'resp', label: 'Respiration', icon: 'lungs', finding: '22 breaths per minute.' },
    { id: 'temp', label: 'Temperature', icon: 'thermo', finding: '36.9 °C.' },
    { id: 'weight', label: 'Weight', icon: 'scale', finding: '92 kg.' },
    { id: 'ecg', label: 'Monitor', icon: 'monitor', finding: 'O2 saturation 93% on room air.' },
  ] as ExamTool[],
  control: [
    { id: 'rotate', label: 'Rotate patient', icon: 'rotate' },
    { id: 'lie', label: 'Lie down / sit up', icon: 'lie' },
    { id: 'zoom', label: 'Zoom', icon: 'zoom' },
  ] as ExamTool[],
  tools: [
    { id: 'hammer', label: 'Reflex hammer', icon: 'speculum', finding: 'Reflexes normal and symmetric.' },
    { id: 'depressor', label: 'Tongue depressor', icon: 'depressor', finding: 'Oropharynx clear.' },
    { id: 'otoscope', label: 'Otoscope', icon: 'otoscope', finding: 'Tympanic membranes normal.' },
    { id: 'penlight', label: 'Penlight', icon: 'ophthalmoscope', finding: 'Pupils equal and reactive to light.' },
  ] as ExamTool[],
  additional: [
    { id: 'capRefill', label: 'Fingernails Capillary Refill Test', finding: 'Capillary refill 3 seconds.' },
    { id: 'radial', label: 'Radial Arteries', finding: 'Radial pulses present and equal.' },
    { id: 'limbBp', label: 'LeftUpper & LowerLimbs BP Measurement', finding: 'No significant difference between limbs.' },
    { id: 'homan', label: 'Homan’s Sign', finding: 'Negative on both sides.' },
    { id: 'jvp', label: 'Jugular Venous Pressure', finding: 'JVP 3 cm above the sternal angle.' },
    { id: 'edema', label: 'Peripheral Edema', finding: 'No peripheral edema.' },
  ],
  requiredGeneral: ['Pulse', 'Blood Pressure', 'Respiration', 'Temperature', 'Weight'],
  requiredAdditional: ['Fingernails Capillary Refill Test', 'Radial Arteries', 'LeftUpper & LowerLimbs BP Measurement', 'Homan’s Sign'],
  // Zoom targets on the seated patient, as percentages of the scene.
  targets: [[48.5, 27], [34, 53.5], [48.5, 52], [63, 52], [33, 82], [61.5, 79], [48, 92]] as [number, number][],
}

/* ---------- Other option lists ---------- */
const RECOMMENDATIONS = ['Adhere to Prescription', 'Annual Flu and Pneumococcal Vaccinations', 'Alcohol Rehab', 'Avoid Large Meals', 'Smoking Cessation', 'Cardiac Rehabilitation', 'Low Salt Diet', 'Regular Exercise', 'Weight Reduction', 'Stress Management']

/* ---------- The case, step by step ---------- */
const ERIC_STEPS: Step[] = [
  { id: 'history', section: 'Initial Assessment', title: 'History Taking', chartTab: 'History Taking', scene: 'patient-clothed', kind: 'history', categories: HISTORY },
  { id: 'exam', section: 'Initial Assessment', title: 'Physical Exam', chartTab: 'Physical Exam', scene: 'patient-gown', kind: 'exam' },
  { id: 'emergent', section: 'Initial Assessment', title: 'Emergent Care', chartTab: 'Physical Exam', scene: 'doctor', kind: 'radio',
    question: 'After examining the patient, do you believe they require urgent care before you continue?', options: ['Yes', 'No'], correct: 'Yes' },
  { id: 'ddx', section: 'Initial Assessment', title: 'Differential Diagnosis', chartTab: 'Provisional Diagnosis', scene: 'doctor', kind: 'check',
    question: 'Choose three conditions that are most important to consider in your differential diagnosis',
    options: ['Acute Aortic Dissection', 'Acute Coronary Syndrome', 'Gastroduodenitis', 'Pulmonary Embolism'], correct: ['Acute Aortic Dissection', 'Acute Coronary Syndrome', 'Pulmonary Embolism'] },

  { id: 'orders', section: 'Ancillary', title: 'General Order', chartTab: 'Decisions', scene: 'patient-clothed', kind: 'orders', categories: GENERAL_ORDERS },
  { id: 'inputs', section: 'Ancillary', title: 'Inputs', chartTab: 'Decisions', scene: 'patient-clothed', kind: 'inputs' },
  { id: 'meds', section: 'Ancillary', title: 'Medication', chartTab: 'Decisions', scene: 'patient-clothed', kind: 'meds' },

  { id: 'labs', section: 'Decisions', title: 'Laboratory Tests', chartTab: 'Lab Tests', scene: 'doctor', kind: 'labs', applicable: 10, tests: LABS_DAY0 },
  { id: 'working', section: 'Decisions', title: 'Working Diagnosis', chartTab: 'Final Diagnosis', scene: 'doctor', kind: 'radio',
    question: 'What is your working diagnosis?', options: ['Acute Aortic Dissection', 'Pulmonary Embolism', 'Acute Myocardial Infarction', 'Gastroduodenitis'], correct: 'Acute Myocardial Infarction' },
  { id: 'plan', section: 'Decisions', title: 'Management Plan', chartTab: 'Management Decisions', scene: 'doctor-talking', kind: 'radio',
    question: 'What management plan are you recomending for this patient?', options: ['Invasive', 'Non-Invasive'], correct: 'Invasive' },
  { id: 'hospital', section: 'Decisions', title: 'Hospital Office Management', chartTab: 'Management Decisions', scene: 'doctor', kind: 'radio',
    question: 'How would you like to proceed?', options: ['Admit to Hospital', 'Observation', 'Send Home'], correct: 'Admit to Hospital' },

  { id: 'pod1-room', section: 'POD1', title: 'Hospital Setting', chartTab: 'Management Decisions', scene: 'doctor-talking', kind: 'radio',
    question: 'What type of room should we give your patient?', options: ROOMS, correct: 'CCU' },
  { id: 'pod1-orders', section: 'POD1', title: 'General Order', chartTab: 'Progress Notes', scene: 'room', kind: 'orders', categories: GENERAL_ORDERS },
  { id: 'pod1-inputs', section: 'POD1', title: 'Inputs', chartTab: 'Progress Notes', scene: 'room', kind: 'inputs' },
  { id: 'pod1-meds', section: 'POD1', title: 'Medication', chartTab: 'Progress Notes', scene: 'room', kind: 'meds' },
  { id: 'pod1-consults', section: 'POD1', title: 'Consultations', chartTab: 'Progress Notes', scene: 'doctor', kind: 'tags',
    prompt: 'Please select consultations that are required for your patient', label: 'Consultations:', placeholder: 'Start typing', options: CONSULTS, correct: ['Cardiology'] },

  { id: 'pod2-room', section: 'POD2', title: 'Hospital Setting', chartTab: 'Progress Notes', scene: 'doctor', kind: 'radio',
    question: 'What type of room should we give your patient?', options: ROOMS, correct: 'Ward Room' },
  { id: 'pod2-history', section: 'POD2', title: 'Inquiry', chartTab: 'Progress Notes', scene: 'room', kind: 'history', categories: HISTORY_POD2 },
  { id: 'pod2-exam-choice', section: 'POD2', title: 'Physical Exam', chartTab: 'Progress Notes', scene: 'curtain', kind: 'either',
    question: 'Would you like to perform the physical examination today or skip?', a: 'Perform', b: 'Skip' },
  { id: 'pod2-exam', section: 'POD2', title: 'Physical Exam', chartTab: 'Progress Notes', scene: 'patient-gown', kind: 'exam' },
  { id: 'pod2-labs', section: 'POD2', title: 'Laboratory Tests', chartTab: 'Progress Notes', scene: 'room', kind: 'labs', applicable: 3, tests: LABS_POD2 },
  { id: 'pod2-orders', section: 'POD2', title: 'General Order', chartTab: 'Progress Notes', scene: 'room', kind: 'orders', categories: GENERAL_ORDERS,
    repeat: { Activity: 'Bed Rest | Complete Bed Rest', Diet: 'NPO', Monitoring: 'Continuous Monitoring', 'Respiratory monitoring': 'Manual Oxygen Therapy | Nasal Cannula (NC)', 'Output Monitoring': 'Output Required' } },
  { id: 'pod2-meds-choice', section: 'POD2', title: '', chartTab: 'Progress Notes', scene: 'room', kind: 'either', wide: true,
    question: 'Would you like to repeat medications from previous day or assign new medications today?', a: 'Repeat Medications', b: 'Add New Medications' },
  { id: 'pod2-meds', section: 'POD2', title: 'Medication', chartTab: 'Progress Notes', scene: 'room', kind: 'meds' },

  { id: 'home-orders', section: 'Send Home', title: 'Home Orders', chartTab: 'Send Home', scene: 'patient-clothed', kind: 'orders', categories: HOME_ORDERS },
  { id: 'home-recs', section: 'Send Home', title: 'Recommendations', chartTab: 'Send Home', scene: 'doctor', kind: 'tags',
    prompt: 'Search from the dropdown below or write your custom (unscored) recommendations.', label: 'Recommendations:', placeholder: 'Select or Type here', options: RECOMMENDATIONS, custom: true,
    correct: ['Adhere to Prescription', 'Smoking Cessation', 'Cardiac Rehabilitation'] },
  { id: 'home-consults', section: 'Send Home', title: 'Consultations', chartTab: 'Send Home', scene: 'doctor', kind: 'tags',
    prompt: 'Please select consultations that are required for your patient', label: 'Consultations:', placeholder: 'Start typing', options: CONSULTS, correct: ['Cardiology'] },
  { id: 'home-meds', section: 'Send Home', title: 'Medication', chartTab: 'Send Home', scene: 'patient-clothed', kind: 'meds' },
  { id: 'followup', section: 'Send Home', title: 'Follow Up', chartTab: 'Discharge Notes', scene: 'patient-clothed', kind: 'radio',
    question: 'Please indicate what kind of follow up appointment, if any, you would like to schedule?', options: ['Primary Care Provider', 'Phone Call', 'No Follow-Up Visit'], correct: 'Primary Care Provider',
    timing: { when: ['Primary Care Provider', 'Phone Call'], label: 'The follow up should take place in:', options: ['1 Week', '2 Weeks', '1 Month', '3 Months', '6 Months'] },
    reminder: 'Please don’t forget to fill out the discharge summary in the patient chart!' },
]

/** Steps that are only reached through a choice on the step before them. */
const ERIC_OPTIONAL: Record<string, { choice: string; skip: string }> = {
  'pod2-exam-choice': { choice: 'Skip', skip: 'pod2-exam' },
  'pod2-meds-choice': { choice: 'Repeat Medications', skip: 'pod2-meds' },
}

/* ---------- Daniel's exam: body regions, their views and spots (daniel.ts) ---------- */
export type BodyView = 'situp' | 'head' | 'head90' | 'head180' | 'head270' | 'torso' | 'torso90' | 'torso180' | 'torso270'
  | 'layingDown' | 'hands' | 'legs' | 'leftArmRaised' | 'rightArmRaised' | 'bloodPressure' | 'pulse'
/** A place on a view to use a tool on. x, y are in the 700 × 700 image. */
export type BodySpot = { id: string; label: string; view: BodyView; x: number; y: number; finding: string }
/** One thing to do in a region: done at once (finding), or on spots. */
export type BodyAction = { id: string; label: string; icon: string; view?: BodyView; finding?: string; spots?: BodySpot[]; required?: boolean }
/** A body region: the views it can be seen from, and where it sits on the whole-body picture (target). */
export type BodyRegion = { id: string; label: string; icon: string; views: { view: BodyView; label: string }[]; target?: [number, number]; targets?: [number, number][]; actions: BodyAction[] }

/* ---------- The patient in use ---------- */
export type CaseData = {
  id: 'eric' | 'daniel'
  patient: { name: string; age: number; sex: string; tag: string }
  /** key: the rotation colour in oncall.css ([data-rotation]); null where the rotation has none (the app navy). */
  rotation: { name: string; key: string | null }
  presentation: string
  reading: string
  portrait: string
  complaint: string
  sections: Section[]
  chartTabs: ChartTab[]
  steps: Step[]
  labs: Record<string, LabResult>
  optionalAfter: Record<string, { choice: string; skip: string }>
  /** Daniel's exam by body region; Eric has none and keeps the tool grid. */
  body?: BodyRegion[]
  examRequired: string[]
}
const ERIC: CaseData = {
  id: 'eric', patient: ERIC_PATIENT, rotation: { name: 'Cardiology', key: 'cardio' }, presentation: 'Chest pain', reading: 'Approach to chest pain',
  portrait: 'sim/portrait.jpg', complaint: HISTORY[1].questions[0].a, sections: ERIC_SECTIONS, chartTabs: [...ALL_CHART_TABS], steps: ERIC_STEPS,
  labs: ERIC_LABS, optionalAfter: ERIC_OPTIONAL, examRequired: [...EXAM.requiredGeneral, ...EXAM.requiredAdditional],
}
export const CASE_KEY = 'sim-case'
const pick = (): CaseData => { try { return localStorage.getItem(CASE_KEY) === 'eric' ? ERIC : DANIEL } catch { return DANIEL } }
export const CASE = pick()
export const PATIENT = CASE.patient
export const STEPS = CASE.steps
export const LABS = CASE.labs
export const SECTIONS = CASE.sections
export const CHART_TABS: readonly ChartTab[] = CASE.chartTabs
export const OPTIONAL_AFTER = CASE.optionalAfter
/** How many hospital days this patient's stay has. */
export const POD_DAYS = CASE.sections.filter((s) => podOf(s)).length
/** The patient's opening complaint, in his words (shown on the OnCall start page). */
export const HISTORY_COMPLAINT = CASE.complaint
export const stepIndex = (id: string) => STEPS.findIndex((s) => s.id === id)
