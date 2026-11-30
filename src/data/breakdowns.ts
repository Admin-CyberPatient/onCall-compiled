// Item-by-item breakdown, structured like CyberPatient's case answer keys (reference/data/*-case.json):
// each step lists what the case expects (Required / Relevant / Not needed, In the answer key, Accepted alternative)
// against what the learner did. Adha Hunt is built from her real case file; the learner's choices are illustrative.
// Shadi Maha's case file is not in the workspace yet, so hers is written in the same structure (illustrative).
export type Mark = 'done' | 'missed' | 'extra' | 'wrong' | 'alt' | 'right'
/** One answer-key item against the learner's visit. `id`: the criterion's id (the case key's own in production; here
 *  `criterionId()`). `note`: why it matters, read to learners as coaching. `points`: what it's worth (default 1). */
/** `should` (11 Nov, the side-by-side breakdown): for a wrong choice, the right answer, shown beside it. When it's
 *  missing, the breakdown pairs the wrong choice with the next missed item in its group. */
/** unsafe (16 Nov): a choice that could harm the patient, or a missed one whose absence could (a late antibiotic).
 *  Shown as "Unsafe" / "Unsafe to miss" in red on every plan, and the professor's point about it comes first. */
/** unscored (16 Nov, EPAs, 21 §3 rule 5): the answer key doesn't mark this down (an extra medicine or test the simulation
 *  ignores). It costs no points; the professor still raises it, tagged "Didn't affect your score". */
export interface BItem { text: string; mark: Mark; tag?: string; note?: string; id?: string; points?: number; should?: string; unsafe?: boolean; unscored?: boolean
  /** 17 Nov: one row standing for several answer-key items whose names the case export lacks ("24 more tests"). Counts as that many. */
  count?: number
  /** 17 Nov (Samyak: "we also allow them to write their own recommendation, so dont disregard what they wrote as incorrect,
   *  if it makes sense, agree with them, we just dont score them"): an `extra` that makes sense for this patient. Shown
   *  as "Makes sense · not scored", never as a mistake. */
  fair?: boolean }
/** An Admin edit to one answer-key item, by criterion id (09 §6). */
export interface KeyEdit { note?: string; points?: number }
// 16 Nov (Samyak): Discharge and follow-up is no longer a competency; its items are in Treatment (take-home medicines
// and home orders), Management (advice and follow-up) or Decision making (referrals), as the agreed competency map says.
// The sixth competency is Documentation: a case's note checklist, where it has one.
const COMP_KEYS = ['history', 'exam', 'decisions', 'management', 'treatment', 'documentation']
/** A stable id for a criterion: its competency and its words. Production uses the case key's own ids. */
export const criterionId = (comp: number, text: string) => `${COMP_KEYS[comp]}.${text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}`
/** 19 Nov (Samyak: "the headings for things inside the debrief… need to be consistent throughout every single case"):
 *  a group's title is always one of the case's own parts, named as in the live feedback report, and the parts always
 *  come in this order. A part the case doesn't have is left out. A case that runs over several days adds the day after
 *  a comma ("Medications, day 1"). History taking and Documentation keep their own groups. */
export const PART_ORDER = [
  'Base exams', 'Special exams',
  'Emergent care', 'Differential diagnosis', 'Lab tests', 'Working diagnosis', 'Consultations',
  'Management plan', 'Hospital or office management', 'Hospital setting', 'General orders', 'Inputs', 'Recommendations', 'Follow-up',
  'Medications', 'Surgery plan', 'Surgery', 'Complications', 'Home orders',
] as const
const partRank = (title: string) => { const i = (PART_ORDER as readonly string[]).indexOf(title.split(/,| · /)[0]); return i < 0 ? PART_ORDER.length : i }
/** Gives every item its id and applies the Admin's notes and points, and puts the parts in PART_ORDER. Never changes
 *  BREAKDOWNS itself. */
export function keyed(b: CaseBreakdown, key?: Record<string, KeyEdit>): CaseBreakdown {
  return { ...b, comps: b.comps.slice(0, COMP_KEYS.length).map((c, ci) => ({ ...c, groups: [...c.groups].sort((a, z) => partRank(a.title) - partRank(z.title)).map((g) => ({ ...g, items: g.items.map((x) => {
    const id = x.id ?? criterionId(ci, x.text)
    const e = key?.[id]
    return { ...x, id, note: e?.note?.trim() || x.note, points: e?.points ?? x.points }
  }) })) })) }
}
export interface BGroup { title: string; items: BItem[] }
export interface BComp { takeaway: string; groups: BGroup[] }
export interface CaseBreakdown { source: 'case' | 'illustrative'; comps: BComp[] }

export const BREAKDOWNS: Record<string, CaseBreakdown> = {
 "adha-hunt": {
  "source": "case",
  "comps": [
   {
    "takeaway": "You covered the pain well. Three required bowel questions were missed: night-time diarrhea, fatigue and mucus.",
    "groups": [
     {
      "title": "Required questions · 15 of 18 asked",
      "items": [
       {
        "text": "What seems to be the problem today?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "When did the pain start?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Do you have any abdominal pain at the moment?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "How did the pain start? Suddenly or gradually?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Does the pain come and go?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Can you describe what the pain feels like?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "How severe is the pain now, on a scale of 1 to 10, where 10 is the worst pain you ever had?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Have you noticed any changes in your bowel habits?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "How frequent are your bowel movements?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Do you have diarrhea?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Are the symptoms constant or do they come and go?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Have you noticed any changes in the appearance or consistency of your stool? For instance, has it been lumpy, hard, loose, watery, pellet-like, greasy, or oily?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Is there any mucus in your stool?",
        "mark": "missed",
        "tag": "Required",
        "note": "Her answer is ambiguous in the case. Ask it, then clarify."
       },
       {
        "text": "Are you experiencing any cramps with your bowel movements?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Do you experience diarrhea at night?",
        "mark": "missed",
        "tag": "Required",
        "note": "She has occasional night-time diarrhea. It points to an organic cause."
       },
       {
        "text": "Is there any blood in the stool?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Do you feel fatigued?",
        "mark": "missed",
        "tag": "Required",
        "note": "She is tired. Fatigue fits ongoing inflammation and anemia."
       },
       {
        "text": "Have you noticed any changes in your weight?",
        "mark": "done",
        "tag": "Required"
       }
      ]
     },
     {
      "title": "Relevant questions · 51 of 78 asked",
      "items": [
       {
        "text": "Past medical history, medicines and allergies",
        "mark": "done",
        "tag": "Relevant"
       },
       {
        "text": "Travel history",
        "mark": "done",
        "tag": "Relevant"
       },
       {
        "text": "Smoking",
        "mark": "missed",
        "tag": "Relevant",
        "note": "Smoking matters in suspected inflammatory bowel disease."
       },
       {
        "text": "Family history of bowel disease",
        "mark": "missed",
        "tag": "Relevant",
        "note": "A first-degree relative with IBD raises the chance. Ask in every new bowel complaint."
       }
      ]
     },
     {
      "title": "Not needed for this patient",
      "items": [
       {
        "text": "How is your financial situation?",
        "mark": "extra",
        "tag": "Not needed",
        "note": "Not needed for this complaint. It costs time without changing the plan."
       },
       {
        "text": "Who do you live with?",
        "mark": "extra",
        "tag": "Not needed",
        "note": "Not needed for this complaint. Keep the social history to what changes the plan."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "Vitals were complete: temperature 37.8 °C, pulse 92, BP 105/82, BMI about 18.0. Mouth and speculum checks were missed.",
    "groups": [
     {
      "title": "Base exams",
      "items": [
       {
        "text": "Pulse",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Blood pressure",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Respiratory rate",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Temperature",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Weight",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Oxygen saturation",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Superficial palpation",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Deep palpation",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Percussion",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Auscultation",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Speculum examination",
        "mark": "missed",
        "tag": "Scored",
        "note": "Perianal and genital findings are part of the key in suspected Crohn’s disease."
       },
       {
        "text": "Mouth and throat (tongue depressor)",
        "mark": "missed",
        "tag": "Scored",
        "note": "Mouth ulcers are an outside-the-gut sign of Crohn’s disease. Look for them."
       },
       {
        "text": "Ears (otoscope)",
        "mark": "extra",
        "tag": "Not needed",
        "note": "Nothing in her story points to the ears. Examine what the history asks for."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "Your differential and final diagnosis were right. Two tests from the key were missed and two extra tests were ordered.",
    "groups": [
     {
      "title": "Differential diagnosis",
      "items": [
       {
        "text": "Crohn's disease",
        "mark": "done",
        "tag": "Accepted"
       },
       {
        "text": "Infection of the small intestine or colon",
        "mark": "done",
        "tag": "Accepted"
       },
       {
        "text": "Ulcerative colitis",
        "mark": "missed",
        "tag": "Accepted",
        "note": "Also accepted here. Worth keeping on the list until the biopsy."
       },
       {
        "text": "Appendicitis",
        "mark": "right",
        "tag": "Incorrect option",
        "note": "You left it out. Right call for months of symptoms."
       }
      ]
     },
     {
      "title": "Lab tests",
      "items": [
       {
        "text": "CBC and differential",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Kidney function tests",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Coagulation tests",
        "mark": "missed",
        "tag": "In the answer key",
        "note": "In the key before endoscopy and biopsy."
       },
       {
        "text": "Colonoscopy with biopsy",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Electrolyte panel",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Liver function tests",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Acute-phase reactants (ESR, CRP)",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Rheumatology profile",
        "mark": "missed",
        "tag": "In the answer key",
        "note": "In the key for her joint pain, an outside-the-gut feature."
       },
       {
        "text": "Stool analysis (incl. C. difficile)",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Iron studies",
        "mark": "extra",
        "tag": "Not in the answer key",
        "note": "The case's ferritin values conflict, so this is a limitation of the case, not a clinical rule."
       },
       {
        "text": "CT abdomen",
        "mark": "extra",
        "tag": "Not in the answer key",
        "note": "She was stable with months of symptoms. Colonoscopy with biopsy answers the question."
       }
      ]
     },
     {
      "title": "Working diagnosis",
      "items": [
       {
        "text": "Crohn's disease",
        "mark": "done",
        "tag": "Correct"
       }
      ]
     }
    ]
   },
   {
    "takeaway": "Right disposition and the right referral. The follow-up should be her primary care provider in one month, not a phone call.",
    "groups": [
     {
      "title": "Hospital or office management",
      "items": [
       {
        "text": "Send home",
        "mark": "done",
        "tag": "Correct"
       },
       {
        "text": "Admit to hospital",
        "mark": "right",
        "tag": "Incorrect option"
       },
       {
        "text": "Observation",
        "mark": "right",
        "tag": "Incorrect option"
       }
      ]
     },
     {
      "title": "Emergent care",
      "items": [
       {
        "text": "No ancillary care needed",
        "mark": "done",
        "tag": "Correct"
       }
      ]
     },
     {
      "title": "Consultations",
      "items": [
       {
        "text": "Gastroenterology",
        "mark": "done",
        "tag": "Correct"
       }
      ]
     },
     {
      "title": "Follow-up",
      "items": [
       {
        "text": "Primary Care Provider in 1 month",
        "mark": "missed",
        "tag": "Correct",
        "note": "Her primary care provider reviews her in person in one month."
       },
       {
        "text": "Phone Call in 1 month",
        "mark": "wrong",
        "tag": "Incorrect option",
        "note": "A phone call can’t check her weight or examine her. She needs to be seen."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "Steroid chosen through the accepted alternative. The second medicine in the key was missed, and mesalazine is not in it. Her home orders were right.",
    "groups": [
     {
      "title": "Medications",
      "items": [
       {
        "text": "Prednisolone, 50mg tab, once a day, 7 days",
        "mark": "alt",
        "tag": "Accepted alternative",
        "note": "The key lists Budesonide DR-ER 9mg tab first. Either one counts."
       },
       {
        "text": "Sulfasalazine/Salazopyrin En-Tabs, 500 mg enteric coated Tab, tid, 30 days",
        "mark": "missed",
        "tag": "In the answer key",
        "note": "The case lists this. Its long-term role is for faculty to confirm."
       },
       {
        "text": "Mesalazine",
        "mark": "extra",
        "tag": "Not in the answer key",
        "note": "Not in the key for Crohn’s disease of the ileum; it does little there."
       }
      ]
     },
     {
      "title": "Home orders",
      "items": [
       {
        "text": "Activity: Ambulation / No Restriction",
        "mark": "done",
        "tag": "Correct"
       },
       {
        "text": "Diet: Diet As Tolerated/No Restriction",
        "mark": "done",
        "tag": "Correct"
       }
      ]
     }
    ]
   },
   {
    "takeaway": "The note had the history and plan but no examination findings.",
    "groups": [
     {
      "title": "Your note",
      "items": [
       {
        "text": "Presenting complaint and history",
        "mark": "done"
       },
       {
        "text": "Examination findings, positive and negative",
        "mark": "missed",
        "note": "Record what you found and what you looked for and did not find."
       },
       {
        "text": "Working diagnosis and reasoning",
        "mark": "done"
       },
       {
        "text": "Plan, referral and follow-up",
        "mark": "done"
       }
      ]
     }
    ]
   }
  ]
 },
 "shadi-maha": {
  "source": "illustrative",
  "comps": [
   {
    "takeaway": "You asked about frequency, straining and red flags. You never asked about her medicines, which caused the problem.",
    "groups": [
     {
      "title": "Required questions · 7 of 9 asked",
      "items": [
       {
        "text": "What seems to be the problem today?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "When did the constipation start?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "How often do you open your bowels?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Do you have to strain?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Is there any blood in the stool?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Have you lost weight without trying?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Has your diet or fluid intake changed?",
        "mark": "done",
        "tag": "Required"
       },
       {
        "text": "Are you taking any medicines, including ones from the pharmacy?",
        "mark": "missed",
        "tag": "Required",
        "note": "She started a codeine-based painkiller last week. That is the cause."
       },
       {
        "text": "Have you started anything new recently?",
        "mark": "missed",
        "tag": "Required",
        "note": "New medicines are the commonest reversible cause of new constipation."
       }
      ]
     },
     {
      "title": "Not needed for this patient",
      "items": [
       {
        "text": "Who do you live with?",
        "mark": "extra",
        "tag": "Not needed",
        "note": "Not needed for this complaint. Keep the social history to what changes the plan."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "Vitals and abdominal examination were complete. A rectal examination was not offered.",
    "groups": [
     {
      "title": "Base exams",
      "items": [
       {
        "text": "Pulse",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Blood pressure",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Respiratory rate",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Temperature",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Oxygen saturation",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Inspection and palpation of the abdomen",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Percussion",
        "mark": "done",
        "tag": "Scored"
       },
       {
        "text": "Auscultation",
        "mark": "done",
        "tag": "Scored"
       }
      ]
     },
     {
      "title": "Special exams",
      "items": [
       {
        "text": "Rectal examination (with a chaperone)",
        "mark": "missed",
        "tag": "Scored",
        "note": "Offer it in new constipation at 51."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "The differential missed the medicine as a cause, so the final diagnosis was wrong. Colonoscopy came too early.",
    "groups": [
     {
      "title": "Differential diagnosis",
      "items": [
       {
        "text": "Functional constipation",
        "mark": "done",
        "tag": "Accepted"
       },
       {
        "text": "Colorectal cancer (to rule out)",
        "mark": "done",
        "tag": "Accepted"
       },
       {
        "text": "Medication-related constipation",
        "mark": "missed",
        "tag": "Accepted",
        "note": "The key’s diagnosis: it started with the codeine."
       }
      ]
     },
     {
      "title": "Lab tests",
      "items": [
       {
        "text": "CBC",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Electrolytes and calcium",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "TSH",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "FIT (faecal immunochemical test)",
        "mark": "missed",
        "tag": "In the answer key",
        "note": "In the key: a simple screen for bleeding in new constipation at 51."
       },
       {
        "text": "Colonoscopy",
        "mark": "extra",
        "tag": "Not in the answer key",
        "note": "Not the first step with a clear cause and no red flags."
       }
      ]
     },
     {
      "title": "Working diagnosis",
      "items": [
       {
        "text": "Functional constipation",
        "mark": "wrong",
        "tag": "Incorrect",
        "should": "Medication-related constipation",
        "note": "The codeine she started is the cause. Stopping it is the treatment."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "Sending her home with follow-up in two weeks was right. The gastroenterology referral wasn’t needed yet, and she wasn’t told which symptoms should bring her back.",
    "groups": [
     {
      "title": "Hospital or office management",
      "items": [
       {
        "text": "Send home",
        "mark": "done",
        "tag": "Correct"
       }
      ]
     },
     {
      "title": "Consultations",
      "items": [
       {
        "text": "Gastroenterology",
        "mark": "extra",
        "tag": "Not in the answer key",
        "note": "Refer if red flags appear or it does not settle."
       }
      ]
     },
     {
      "title": "Follow-up",
      "items": [
       {
        "text": "Primary care provider in 2 weeks",
        "mark": "done",
        "tag": "Correct"
       }
      ]
     },
     {
      "title": "Recommendations",
      "items": [
       {
        "text": "Return if blood in the stool, weight loss or no improvement",
        "mark": "missed",
        "tag": "In the answer key",
        "note": "Safety-netting: the red flags that should bring her back."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "The laxative was right, but the codeine was left running.",
    "groups": [
     {
      "title": "Medications",
      "items": [
       {
        "text": "Macrogol (osmotic laxative)",
        "mark": "done",
        "tag": "In the answer key"
       },
       {
        "text": "Stop codeine; use paracetamol for pain",
        "mark": "missed",
        "tag": "In the answer key",
        "note": "Removing the cause is the main treatment."
       }
      ]
     }
    ]
   },
   {
    "takeaway": "A clear note, but no medication list.",
    "groups": [
     {
      "title": "Your note",
      "items": [
       {
        "text": "Presenting complaint and history",
        "mark": "done"
       },
       {
        "text": "Medication list",
        "mark": "missed",
        "note": "The cause was a medicine, so the note must list them."
       },
       {
        "text": "Examination findings",
        "mark": "done"
       },
       {
        "text": "Plan and follow-up",
        "mark": "done"
       }
      ]
     }
    ]
   }
  ]
 }
}

// ---------------------------------------------------------------------------
// Donna Williams (13 Nov, debrief Direction D). Her history taking comes from the recorded conversation
// (data/historyReview.ts), so skill 0 here is only a fallback. The rest is built from her live feedback page's known
// items (labs, paracentesis, cefotaxime, norfloxacin) and standard care for SBP: to check against the live page.
// The professor's points (data/professor.ts) point at these items by their text, so keep the two in step.
const d = (text: string): BItem => ({ text, mark: 'done' })
const miss = (text: string, note?: string): BItem => ({ text, mark: 'missed', note })
const extra = (text: string, note?: string): BItem => ({ text, mark: 'extra', tag: 'Not needed', note })
BREAKDOWNS['donna-williams'] = {
  source: 'case',
  comps: [
    { takeaway: 'You got her story. Her medicines and a past abdominal infection weren’t asked; alcohol and bleeding were asked but not answered.',
      groups: [{ title: 'Required questions · 11 of 15 asked', items: [d('What brings you in today?'), d('When did the pain start?'), miss('Her current medicines'), miss('Fluid drained before, or a past abdominal infection')] }] },
    { takeaway: 'Vital signs complete. Two checks every patient with cirrhosis needs were missed, and one wasn’t needed.',
      groups: [
        { title: 'Base exams', items: [d('Temperature: 38.6 °C'), d('Pulse: 108 /min'), d('Blood pressure: 102/64 mmHg'), d('Respiratory rate: 20 /min'), d('Oxygen saturation: 96%'), d('Abdomen, palpation: tender all over')] },
        { title: 'Special exams', items: [d('General inspection: jaundiced'), d('Abdomen, inspection: distended'), d('Shifting dullness: present'),
          extra('Knee reflexes'), miss('Flapping tremor (asterixis)'), miss('Signs of chronic liver disease: spider naevi, palmar erythema')] },
      ] },
    { takeaway: 'The tap and the bloods were right. Blood cultures and the fluid’s albumin were missed; the CT wasn’t needed.',
      groups: [
        { title: 'Lab tests', items: [d('Complete blood count'), d('Liver panel'), d('INR'), d('Creatinine and electrolytes'), d('Diagnostic paracentesis: cell count, Gram stain and culture'),
          extra('CT of the abdomen'), miss('Blood cultures, before antibiotics'), miss('Ascitic fluid albumin and total protein')] },
        { title: 'Working diagnosis', items: [d('Spontaneous bacterial peritonitis')] },
      ] },
    { takeaway: 'Right place and the right team. Her diuretic and beta-blocker weren’t held, and alcohol never came up before she went home.',
      groups: [{ title: 'Management plan', items: [d('Admit to the medical ward'), d('Ultrasound-guided paracentesis'), d('Creatinine and electrolytes every day'), d('Ask hepatology to review'), miss('Hold her diuretic and beta-blocker while she’s infected')] },
        { title: 'Recommendations', items: [d('Return for fever, abdominal pain or confusion'), miss('Alcohol: advice, and support to stop')] },
        { title: 'Follow-up', items: [d('Liver clinic in 1 to 2 weeks')] }] },
    { takeaway: 'The right antibiotic at the right dose, and norfloxacin to take home. Albumin was missed, and IV furosemide was the wrong choice.',
      groups: [{ title: 'Medications', items: [d('Cefotaxime 2 g IV every 8 hours'), { text: 'Furosemide 40 mg IV', mark: 'wrong', should: 'No diuretic until the infection settles', unsafe: true }, miss('Albumin 20%: 1.5 g/kg on day 1, 1 g/kg on day 3')] },
        { title: 'Medications, going home', items: [d('Norfloxacin 400 mg daily, long term'), miss('When to restart her diuretic')] }] },
  ],
}

// ---------------------------------------------------------------------------
// Fallback for patients whose answer key isn't connected yet: the same one-screen
// breakdown, built from the patient's own debrief, so every patient looks the same.
// Marked 'illustrative' so the page says it's a sample.
const DEFAULT_DONE: string[][] = [
  ['Onset, duration and character of the main complaint', 'Past history, medicines and allergies'],
  ['Vital signs', 'Examination of the affected system'],
  ['A working diagnosis before ordering tests', 'Tests that answer a clear question'],
  ['Where the patient should be cared for', 'Who else needs to be involved', 'Follow-up booked with the right person'],
  ['First-line treatment for the diagnosis', 'Dose checked against allergies and kidney function'],
  ['Presenting complaint and key findings', 'A plan another clinician can act on'],
]
const DEFAULT_FIX: string[] = [
  'Red-flag symptoms for this presentation',
  'A focused finding that confirms or rules out the leading diagnosis',
  'A differential of at least three causes',
  'Escalation if the patient gets worse',
  'Treatment matched to severity',
  'Reasoning written down, not just the result',
]
const KEYWORDS: [RegExp, number][] = [
  [/\b(ask|asked|history|told you|questions?)\b/i, 0],
  [/\b(examin|palpat|listen|auscult|crackles|localis|tender)/i, 1],
  [/\b(test|x-ray|ct|scan|marker|blood|differential|diagnos|order)/i, 2],
  [/\b(admit|refer|home|ward|escalat|follow|safety|discharg|review within|come back|where (he|she|they) (is|was) treated)/i, 3],
  [/\b(antibiotic|dose|treat|prescrib|medicin|fluids|paracetamol)/i, 4],
  [/\b(note|wrote|written|document)/i, 5],
]
const compOf = (t: string, fallback: number) => KEYWORDS.find(([re]) => re.test(t))?.[1] ?? fallback

export function breakdownFor(id: string, d: { worked: string[]; didnt: { chose: string; why: string; should: string }[]; key?: Record<string, KeyEdit> }, scores: (number | null)[], target: number): CaseBreakdown {
  if (BREAKDOWNS[id]) return keyed(BREAKDOWNS[id], d.key)
  const lowest = scores.map((v, i) => ({ v: v ?? 101, i })).sort((a, b) => a.v - b.v)[0]?.i ?? 0
  const done: BItem[][] = DEFAULT_DONE.slice(0, COMP_KEYS.length).map((xs) => xs.map((text) => ({ text, mark: 'done' as Mark })))
  const fix: BItem[][] = DEFAULT_DONE.slice(0, COMP_KEYS.length).map(() => [])
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
  d.worked.forEach((w) => done[compOf(w, 0)].unshift({ text: cap(w.replace(/^You /, '').replace(/\.$/, '')), mark: 'done' }))
  d.didnt.forEach((m) => fix[compOf(m.chose + ' ' + m.should, lowest)].push({ text: m.chose.replace(/\.$/, ''), mark: 'wrong', should: m.should.replace(/\.$/, ''), note: m.why }))
  const comps: BComp[] = DEFAULT_DONE.slice(0, COMP_KEYS.length).map((_, i) => {
    const s = scores[i]
    if (!fix[i].length && s != null && s < target) fix[i].push({ text: DEFAULT_FIX[i], mark: 'missed' })
    const takeaway = s == null ? 'Not tested with this patient.'
      : fix[i].length ? `${s}%: ${fix[i].length === 1 ? 'one thing' : fix[i].length + ' things'} to fix. ${fix[i][0].mark === 'wrong' ? 'Start with: ' + fix[i][0].text.toLowerCase() + '.' : 'Missed: ' + fix[i][0].text.toLowerCase() + '.'}`
      : `${s}%: at target. Nothing to fix here.`
    return { takeaway, groups: [{ title: 'This visit', items: [...fix[i], ...done[i]] }] }
  })
  return keyed({ source: 'illustrative', comps }, d.key)
}
