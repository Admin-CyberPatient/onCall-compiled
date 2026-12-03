---
title: Rotation briefings 3 to 8, draft rotation parts
updated: 2026-12-02
status: DRAFT, not in the prototype
---

# Rotation briefings 3 to 8: draft slides and scripts

## How this file is used
- **DRAFT (2 Dec, Samyak: "Yes, make them").** The rotation parts of briefings 3 to 8, drafted by Claude from the professor's organ notes (the zip, condensed in doc 36). **Not in the prototype and not read by the build** until the professor and the doctor sign them off; then each part moves into doc 33 as it is and `npm run foundations:build` picks it up.
- **Same format as doc 33** (`### N. Section`, `After the basics:`, `On its own:`, `#### Slide`, `Say:` with `{n}` on every sentence), checked against the same rules the build applies.
- **What went in:** only the points that are general to the rotation (Samyak, 2 Dec: a briefing teaches the rotation's approach, not one patient). Slides keep the professor's sentences, cut down; nothing is added. Scripts say the same thing in plainer words, with no new facts.
- **What was left out, and why:** every point built around the notes' one worked example (ACS, asthma, upper GI bleed, rheumatoid arthritis, stroke, DKA, melanoma, ectopic pregnancy, urinary retention, retinal detachment), and every point that names or leans towards the diagnosis of a patient in that rotation. The **Left out** tables below list them for the professor to check.
- **Source:** every part has a `Source:` line naming the professor's Word file and slide each point was cut from. The files are in `reference/professor-notes/Organ specific notes for clinical EPAs/` in the design folder. The build ignores that line.
- **Where nothing general was left,** the rotation has no part for that briefing, and the briefing plays the basics only.
- **Not covered:** Pediatrics and Surgery (no notes); Hematologic and Lymphatic/immune (notes, but no rotation).
- **Review page:** every draft is on the briefings review Artifact, marked "Draft slides".

### Parts per rotation

| Rotation | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|
| Cardiology | Draft | – | Draft | Draft | Draft | Draft |
| Respirology | Draft | – | Draft | Draft | Draft | Draft |
| Gastroenterology | Draft | – | – | Draft | Draft | Draft |
| Musculoskeletal | – | – | Draft | Draft | Draft | Draft |
| Neurology | Draft | Draft | – | Draft | Draft | Draft |
| Endocrinology | Draft | – | Draft | – | Draft | Draft |
| Dermatology | – | Draft | Draft | Draft | Draft | Draft |
| OB-GYN | Draft | – | Draft | Draft | – | Draft |
| Urology | Draft | Draft | Draft | Draft | Draft | Draft |
| Ophthalmology | – | – | Draft | – | Draft | Draft |

### Left out, per rotation (for the professor to check)

**Cardiology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | Aspirin when ACS is suspected | Built around acute coronary syndrome (Eric Thompson, I2). |
| 3 | "monitor for arrhythmia" | Leans towards atrial fibrillation (Simon Robbins, S1). Cut from the sentence; the professor may want it back. |
| 4 | The leading and competing diagnoses for chest pain | Names acute coronary syndrome; the whole slide is about one presentation. |
| 5 | Repeat ECGs and serial troponin when there is no ST elevation | Leans towards myocardial infarction. |
| 6 | STEMI, ACS and the aortic / PE pathways | Names acute coronary syndrome. |
| 7 | Reperfusion, antithrombotics; signs of heart failure; recurrent ischemia | Leans towards myocardial infarction; names heart failure (John Ray, S2). |
| 8 | Antiplatelets, lipid lowering, cardiac rehab, recurrent chest discomfort | Built around a heart attack. |

**Respirology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 4 | Leading and competing diagnoses | Names asthma (Mark Warleggan, G1), pneumonia (Anthony Baker, S1) and pneumothorax (Hadi Derakhshani, I1). |
| 6 | Start the acute asthma pathway | Names asthma. |
| 7 | Bronchodilators, steroids, ipratropium | Treatment for one airway diagnosis. |
| 8 | Controller inhalers and inhaler technique; triggers; exacerbations | Would lift the Guided patient 2 (Tom Simpson, COPD) and Mark Warleggan (asthma). |

**Gastroenterology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | Major bleeding pathway, crossmatch, anticoagulant reversal | Leans towards upper GI bleeding (Mary Washington, I2). |
| 4 | Leading and competing diagnoses | Names upper GI bleeding, ulcer, cirrhosis and varices (Donna Williams, S2: peritonitis in cirrhosis). |
| 5 | Bleeding assessment, CBC, coagulation, crossmatch | Leans towards upper GI bleeding. Nothing general left. |
| 7 | Endoscopy, variceal pathway, rebleeding, hemoglobin trends | Leans towards upper GI bleeding. |
| 8 | NSAIDs, PPI, H. pylori, anemia and iron | Leans towards ulcer bleeding; iron and anemia lean towards coeliac disease (Nino Akobia, G2). |

**Musculoskeletal**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | A hot, painful joint: assess for septic arthritis | A key safety point, but it leans towards Harry King (S1, gout) and Adam Peterson (I2, osteomyelitis). For the professor to decide. |
| 4 | Inflammatory versus mechanical pattern | Built around rheumatoid arthritis; the mechanical pattern leans towards Cindy Dervis (S2, osteoarthritis). |
| 5 | Rheumatoid factor and anti-CCP | Specific to rheumatoid arthritis. |
| 6 | Septic arthritis switch | As for briefing 3. |
| 7 | Rheumatology referral, joint protection and hand function | Specific to rheumatoid arthritis. |
| 8 | DMARDs, methotrexate, treat to target, vaccination | Specific to rheumatoid arthritis. |

**Neurology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | Urgent brain imaging; anticoagulant use | Leans towards bleeding in the brain (Lita Damokosh, I1; Andrew Evans, I2). |
| 4 | Stroke as the leading diagnosis; stroke mimics | Leans towards a stroke; two patients have a brain bleed. |
| 5 | Noncontrast CT for hemorrhage | Leans towards bleeding in the brain. Nothing general left. |
| 6 | Thrombolysis or thrombectomy; hemorrhage pathway | Specific to stroke. |
| 7 | Reperfusion and the stroke unit | Specific to stroke. |
| 8 | Stroke mechanism, antithrombotics; blood pressure | Specific to stroke; blood pressure leans towards Andrew Evans (hypertensive bleed). |

**Endocrinology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | IV fluids, potassium, defer insulin | Specific to diabetic ketoacidosis (DKA). |
| 4 | DKA numbers; hyperosmolar state | Specific to DKA. Nothing general left. |
| 6 | The DKA pathway: fluids, insulin, dextrose | Specific to DKA. Nothing general left. |
| 7 | Insulin and dextrose; the insulin delivery system | Specific to DKA. |
| 8 | Sick-day rules, ketone testing, insulin pump; glucose patterns | Specific to diabetes. Note: every patient in this rotation has thyroid disease, so the professor may want to write general thyroid points instead. |

**Dermatology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | - | The notes have nothing for briefing 3. |
| 4 | Melanoma as the leading concern; atypical nevus, seborrheic keratosis | Specific to a pigmented lesion. |
| 5 | Dermoscopy; histopathology establishes the diagnosis | Specific to a pigmented lesion. |
| 6 | The suspected melanoma pathway; biopsy that preserves staging | Specific to melanoma. |
| 7 | Dermoscopy and biopsy for staging | Specific to melanoma. |
| 8 | Stage-based management, sentinel node, sun protection | Specific to melanoma. |

**OB-GYN**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | "or rupture is suspected" | Leans towards ectopic pregnancy (Eva Hollander, I1). |
| 4 | Ectopic as the leading concern; miscarriage, ovarian cyst, torsion | Names ectopic pregnancy; ovarian cyst leans towards the Guided patient 2 (Akiyama Kyoumi, PCOS). |
| 5 | Transvaginal ultrasound for location; serial hCG | Specific to early pregnancy. |
| 6 | Shoulder-tip pain | A classic sign of a ruptured ectopic. |
| 7 | Early-pregnancy assessment; methotrexate or surgery | Specific to ectopic pregnancy. Nothing general left. |
| 8 | Serial hCG to resolution; shoulder-tip pain | Specific to ectopic pregnancy. |

**Urology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | Infected upper-tract obstruction | Leans towards pyelonephritis (Sue Chenju, I2) and the Guided patient 2 (Alberto Douglas, renal stone). |
| 4 | Retention as the leading diagnosis; blood on dipstick | Retention leans towards Brandon Green (S1, BPH); blood in the urine leans towards the renal stone. |
| 5 | Bladder volume; fever or flank pain | Lean towards retention, stones and pyelonephritis. |
| 6 | Urgent imaging for obstruction | Leans towards stones and retention. |
| 7 | Catheter drainage; post-obstructive diuresis | Specific to retention. |
| 8 | Outlet obstruction, stones, catheter care; fever, recurrent retention | Names stones; leans towards retention and infection. |

**Ophthalmology**

| Briefing | Point in the notes | Why it was left out |
|---|---|---|
| 3 | - | The notes have nothing for briefing 3. |
| 4 | Retinal tear or detachment; vitreous; retinal vascular emergency | Leans towards George Baxter (I2, central retinal artery occlusion). Nothing general left. |
| 5 | Dilated retinal examination | Leans towards the retina. |
| 6 | Profound painless loss; painful red eye | Leans towards George Baxter and Samuel Lawrence (I1, glaucoma). Nothing general left. |
| 7 | Laser, cryotherapy, retinal surgery; field symptoms | Specific to retinal detachment. |
| 8 | Postoperative drops, gas bubble; eye pain or redness | Specific to retinal surgery; a painful red eye leans towards glaucoma. |

---

## Cardiology

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in Cardiology. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to Cardiology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/11 Cardiovascular system - management.docx`, slide 1

#### Is the patient stable? In Cardiology
- **Start early.** Obtain a prompt ECG and monitor for shock.
Say: By the end of this part, you'll know the first thing to do when the heart might be the problem. {0} Get an ECG straight away, and keep watching for signs of shock. {1}

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Cardiology. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Cardiology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/11 Cardiovascular system - reasoning and decisions.docx`, slide 1

#### Tests in Cardiology
By the end of this part, you'll be able to:
- Choose the first tests in Cardiology
Say: By the end of this part, you'll know where testing starts in this rotation. {2}

#### First tests
- **First tests.** Assess perfusion and obtain a prompt 12-lead ECG.
Say: Before anything else, check how well the body is being perfused, and get a full 12-lead ECG early. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Cardiology. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Cardiology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/11 Cardiovascular system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Cardiology
- **Guide disposition.** Use risk and the clinical trajectory to guide disposition.
- **If low risk after evaluation.** Arrange appropriate follow-up and explain when to seek immediate reassessment.
Say: By the end of this part, you'll know how the working diagnosis decides where the patient goes next. {0} Let the patient's risk, and how they're changing, decide where they go. {1} If they turn out to be low risk, set up follow-up, and tell them when to come straight back. {2}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Cardiology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Cardiology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/11 Cardiovascular system - management.docx`, slide 1

#### Management in Cardiology
By the end of this part, you'll be able to:
- Reassess the patient during management
Say: By the end of this part, you'll know what to keep watching while you treat. {2}

#### Reassess
- **Reassess.** Follow pain, ECG changes and hemodynamics. Escalate instability.
Say: Keep following their pain, their ECG and their blood pressure and pulse. {1} If they become unstable, escalate. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Cardiology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Cardiology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/11 Cardiovascular system - management.docx`, slide 2

#### Discharge in Cardiology
By the end of this part, you'll be able to:
- Address risk factors and heart function
- Confirm the follow-up
Say: By the end of this part, you'll know what to settle before the patient goes home. {2} And how to make sure they're followed up. {3}

#### In practice
- **Risk factors.** Address blood pressure, diabetes and smoking.
- **Assess cardiac function.** Use ventricular function and comorbidities to guide additional medication and follow-up.
- **Plan recovery.** Confirm follow-up.
Say: Look at the risk factors you can change: blood pressure, diabetes and smoking. {1} Let how well the heart pumps, and their other conditions, decide what else they need and how closely to follow them. {2} And before they leave, make sure the follow-up is booked. {3}

---

## Respirology

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in Respirology. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to Respirology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/01 Respiratory system - reasoning and decisions.docx`, slide 2

#### Is the patient stable? In Respirology
- **Escalate if severe or worsening.** Exhaustion, confusion, a silent chest or poor response require emergency senior review and preparation for respiratory support.
Say: By the end of this part, you'll know when breathing trouble needs help right away. {0} If the patient is exhausted or confused, if you can barely hear air moving in the chest, or if they aren't getting better with treatment, get a senior to them now and get ready to support their breathing. {1}

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Respirology. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Respirology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/01 Respiratory system - reasoning and decisions.docx`, slide 1

#### Tests in Respirology
By the end of this part, you'll be able to:
- Choose the first checks in Respirology
Say: By the end of this part, you'll know which checks come first in this rotation. {2}

#### First checks
- **First checks.** Check respiratory rate, oxygen saturation, air entry and mental status. Measure peak flow if feasible without delaying care.
Say: Count the breathing rate, check the oxygen level, listen for how well air gets in, and notice how alert they are. {1} If you can do a peak flow without holding up treatment, do it. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Respirology. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Respirology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/01 Respiratory system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Respirology
- **Reassess after treatment.** Track speech, work of breathing, oxygenation and airflow after initial treatment.
- **Change direction if clues conflict.** Focal or unilateral findings, pleuritic pain or unexplained hypoxemia warrant targeted evaluation for another cause.
Say: By the end of this part, you'll know how to test your working diagnosis against the patient. {0} After the first treatment, watch how they talk, how hard they work to breathe, their oxygen and how air moves. {1} If something doesn't fit, like findings on one side only, pain when they breathe in, or low oxygen you can't explain, look for another cause. {2}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Respirology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Respirology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/01 Respiratory system - management.docx`, slide 1

#### Management in Respirology
By the end of this part, you'll be able to:
- Treat low oxygen
- Reassess the response
Say: By the end of this part, you'll know how to give oxygen in this rotation. {2} And how to tell if your treatment is working. {3}

#### In practice
- **Oxygen.** Titrate oxygen if hypoxemic.
- **Reassess response.** Follow speech, work of breathing, oxygen saturation and peak flow when feasible. Consider alternative causes if the response is poor or findings are focal.
Say: If their oxygen is low, give oxygen and adjust it to what they need. {1} Keep checking how they talk, how hard they breathe, their oxygen level and, when you can, their peak flow. {2} If they don't respond, or the findings are in one place, think again about the cause. {2}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Respirology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Respirology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/01 Respiratory system - reasoning and decisions.docx`, slide 2; `Clinical management by body system/01 Respiratory system - management.docx`, slide 2

#### Discharge in Respirology
By the end of this part, you'll be able to:
- Plan the discharge
- Arrange early review
Say: By the end of this part, you'll know what the patient needs before they leave. {2} And what to look at when you see them again. {3}

#### In practice
- **Before discharge.** Provide an action plan and arrange follow-up.
- **Teach and check.** Review adherence and a written action plan.
- **Arrange early review.** Check symptoms and recovery of lung function. Refer if the diagnosis remains uncertain.
Say: Give them a plan for what to do if things get worse, and book the follow-up. {1} Go through whether they're taking their treatment, and put the plan in writing. {2} At the review, check their symptoms and how well the lungs have recovered, and refer them on if you're still not sure of the diagnosis. {3}

---

## Gastroenterology

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in Gastroenterology. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to Gastroenterology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/02 Digestive system - reasoning and decisions.docx`, slide 2

#### Is the patient stable? In Gastroenterology
- **Stabilize first.** Establish IV access, resuscitate and reassess perfusion.
Say: By the end of this part, you'll know what comes first when a patient here is unwell. {0} Get a line in, resuscitate them, and keep checking how well they're perfused. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Gastroenterology. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Gastroenterology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/02 Digestive system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Gastroenterology
- **Use risk to guide disposition.** Consider outpatient management only for selected very-low-risk patients under a validated pathway.
Say: By the end of this part, you'll know how risk decides where the patient is cared for. {0} Only send someone home to be managed there if they're very low risk and a validated pathway says it's safe. {1}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Gastroenterology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Gastroenterology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/02 Digestive system - management.docx`, slide 1

#### Management in Gastroenterology
By the end of this part, you'll be able to:
- Monitor the patient during management
Say: By the end of this part, you'll know what to keep watching while you treat. {2}

#### Monitor
- **Monitor.** Follow vital signs. Instability warrants urgent reassessment.
Say: Keep following the vital signs. {1} If the patient becomes unstable, reassess them urgently. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Gastroenterology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Gastroenterology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/02 Digestive system - reasoning and decisions.docx`, slide 2; `Clinical management by body system/02 Digestive system - management.docx`, slide 2

#### Discharge in Gastroenterology
By the end of this part, you'll be able to:
- Treat the cause and plan follow-up
Say: By the end of this part, you'll know what to settle before the patient goes home. {2}

#### In practice
- **Address the cause.** Treat the identified cause and plan follow-up.
- **Plan follow-up.** Give clear return precautions.
Say: Treat the cause you found, and plan the follow-up. {1} Tell them clearly what should bring them back. {2}

---

## Musculoskeletal

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Musculoskeletal. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Musculoskeletal. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/03 Musculoskeletal system - reasoning and decisions.docx`, slide 1

#### Findings in Musculoskeletal
By the end of this part, you'll be able to:
- Examine the joints
Say: By the end of this part, you'll know what to pin down before you order anything. {2}

#### Discriminating findings
- **Discriminating findings.** Confirm objective swelling, map affected joints and ask about systemic features.
Say: Check that the swelling is really there, not just felt by the patient. {1} Map out which joints are involved, and ask about symptoms in the rest of the body. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Musculoskeletal. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Musculoskeletal. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/03 Musculoskeletal system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Musculoskeletal
- **Support function while awaiting review.** Discuss safe symptom relief and document the impact on work and daily activities.
Say: By the end of this part, you'll know how to look after the patient while the diagnosis is confirmed. {0} Talk through safe ways to ease their symptoms, and write down how the problem affects their work and daily life. {1}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Musculoskeletal. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Musculoskeletal. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/03 Musculoskeletal system - management.docx`, slide 1

#### Management in Musculoskeletal
By the end of this part, you'll be able to:
- Relieve symptoms safely
Say: By the end of this part, you'll know how to relieve pain safely in this rotation. {2}

#### Bridge symptoms safely
- **Bridge symptoms safely.** Discuss short-term analgesia. Review gastrointestinal, renal and cardiovascular risks before NSAIDs.
Say: Talk about short-term pain relief. {1} Before you give an anti-inflammatory, check the risks to the stomach, the kidneys and the heart. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Musculoskeletal. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Musculoskeletal. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/03 Musculoskeletal system - reasoning and decisions.docx`, slide 2; `Clinical management by body system/03 Musculoskeletal system - management.docx`, slide 2

#### Discharge in Musculoskeletal
By the end of this part, you'll be able to:
- Follow through on referral
- Support long-term function
Say: By the end of this part, you'll know how to close the loop on a referral. {2} And what keeps the patient moving afterwards. {3}

#### In practice
- **Follow through.** Ensure referral is received and reassess earlier if swelling progresses or a new red flag appears.
- **Support long-term function.** Address exercise, work adaptations and bone health as indicated.
Say: Make sure the referral actually arrives, and see them sooner if the swelling gets worse or a new warning sign appears. {1} Then think about exercise, changes at work, and bone health, where they fit. {2}

---

## Neurology

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in Neurology. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to Neurology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/04 Nervous system - management.docx`, slide 1; `Clinical reasoning and decision making by body system/04 Nervous system - reasoning and decisions.docx`, slide 2

#### Is the patient stable? In Neurology
- **Stabilize and record.** Stabilize airway and circulation, check glucose and document last known well.
- **Baseline.** Document baseline function.
Say: By the end of this part, you'll know what to do first when the brain might be involved. {0} Secure the airway and circulation, check the blood sugar, and write down when they were last known to be well. {1} Write down how they managed before this started, too. {2}

### 4. Clinical reasoning and the differential diagnosis
After the basics: That's clinical reasoning in general. {0} Now let's see what it looks like in Neurology. {0}
On its own: In a previous rotation, we went through the basics of clinical reasoning. {0} This time, we'll look only at what's specific to Neurology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/04 Nervous system - reasoning and decisions.docx`, slide 1

#### Clinical reasoning in Neurology
By the end of this part, you'll be able to:
- Localise the problem
Say: By the end of this part, you'll know the first question to ask yourself in Neurology: where is the problem? {2}

#### Localization
- **Localization.** Aphasia plus right-sided weakness points to the dominant left cerebral hemisphere.
Say: Put the findings together to work out where in the nervous system the problem sits. {1} For example, trouble with language plus weakness on the right side points to the left side of the brain, the side that usually controls language. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Neurology. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Neurology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/04 Nervous system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Neurology
- **Reassess.** Track neurologic changes.
Say: By the end of this part, you'll know how to keep your working diagnosis honest. {0} Keep checking the neurological findings, and notice any change. {1}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Neurology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Neurology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/04 Nervous system - management.docx`, slide 1

#### Management in Neurology
By the end of this part, you'll be able to:
- Protect against early complications
Say: By the end of this part, you'll know two checks that protect the patient while you treat. {2}

#### Protect against early complications
- **Protect against early complications.** Reassess neurologic status, and screen swallowing before food, drink or oral medication.
Say: Keep reassessing the nervous system. {1} And before they eat, drink or take a tablet, check that they can swallow safely. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Neurology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Neurology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/04 Nervous system - management.docx`, slide 2

#### Discharge in Neurology
By the end of this part, you'll be able to:
- Begin rehabilitation
- Plan the transition home
Say: By the end of this part, you'll know how recovery starts in this rotation. {2} And what to settle before the patient leaves. {3}

#### In practice
- **Begin rehabilitation.** Assess mobility, communication, cognition, swallowing and daily activities. Agree on goals and involve caregivers as appropriate.
- **Plan the transition.** Reconcile medications, confirm follow-up and explain how to recognize and respond to recurrent symptoms.
Say: Look at how they move, communicate, think, swallow and manage day to day. {1} Agree on goals together, and bring in the people who care for them. {1} Before they leave, go through their medicines, confirm the follow-up, and teach them what to do if the symptoms come back. {2}

---

## Endocrinology

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in Endocrinology. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to Endocrinology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/05 Endocrine system - reasoning and decisions.docx`, slide 2

#### Is the patient stable? In Endocrinology
- **Escalate when unstable.** Shock, altered consciousness or severe electrolyte disturbance requires higher-acuity review.
Say: By the end of this part, you'll know when a hormone problem needs more help than you can give alone. {0} If the patient is in shock, less alert than they should be, or has badly deranged salts in the blood, they need a higher level of care. {1}

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Endocrinology. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Endocrinology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/05 Endocrine system - reasoning and decisions.docx`, slide 1

#### Tests in Endocrinology
By the end of this part, you'll be able to:
- Choose the first checks in Endocrinology
Say: By the end of this part, you'll know what to check first in this rotation. {2}

#### Discriminating findings
- **Discriminating findings.** Assess perfusion and mental status. Check potassium, renal function and the trigger.
Say: Look at how well they're perfused and how alert they are. {1} Check the potassium and the kidneys, and look for what set this off. {1}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Endocrinology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Endocrinology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/05 Endocrine system - management.docx`, slide 1

#### Management in Endocrinology
By the end of this part, you'll be able to:
- Treat what set it off
Say: By the end of this part, you'll know what to look for while you treat. {2}

#### Treat the precipitant
- **Treat the precipitant.** Assess for infection or other triggers. Escalate for shock, altered consciousness or severe electrolyte disturbance.
Say: Look for an infection or anything else that may have set this off. {1} And escalate if they go into shock, become less alert, or their salts become badly deranged. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Endocrinology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Endocrinology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/05 Endocrine system - management.docx`, slide 2

#### Discharge in Endocrinology
By the end of this part, you'll be able to:
- Arrange follow-up
Say: By the end of this part, you'll know what the follow-up visit should cover. {2}

#### Arrange follow-up
- **Arrange follow-up.** Review the precipitant, dosing and barriers to self-management.
Say: At follow-up, go back over what set this off, check the doses, and ask what makes it hard for them to manage at home. {1}

---

## Dermatology

### 4. Clinical reasoning and the differential diagnosis
After the basics: That's clinical reasoning in general. {0} Now let's see what it looks like in Dermatology. {0}
On its own: In a previous rotation, we went through the basics of clinical reasoning. {0} This time, we'll look only at what's specific to Dermatology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/06 Integumentary system - reasoning and decisions.docx`, slide 1

#### Clinical reasoning in Dermatology
By the end of this part, you'll be able to:
- Compare the lesion with others
Say: By the end of this part, you'll know two simple habits that sharpen your thinking about a skin lesion. {2}

#### Compare and ask
- **Compare and ask.** Compare with the patient's other lesions and ask whether it bleeds or itches.
Say: Look at the patient's other lesions and compare. {1} And ask whether this one bleeds or itches. {1}

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Dermatology. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Dermatology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/06 Integumentary system - reasoning and decisions.docx`, slide 1

#### Findings in Dermatology
By the end of this part, you'll be able to:
- Describe the lesion
Say: By the end of this part, you'll know what to record before any test. {2}

#### Discriminating findings
- **Discriminating findings.** Document location, size and evolution.
Say: Write down where the lesion is, how big it is, and how it has changed. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Dermatology. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Dermatology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/06 Integumentary system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Dermatology
- **Refer with the details.** Include the clinical description and photographs if appropriate.
- **If judged low risk after assessment.** Agree on a review interval and advise earlier reassessment for change, bleeding or new symptoms.
Say: By the end of this part, you'll know what to do once you've settled on a working diagnosis. {0} If you refer, send your description, and photographs if that's appropriate. {1} If it looks low risk, agree when you'll see it again, and ask them to come back sooner if it changes, bleeds or causes new symptoms. {2}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Dermatology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Dermatology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/06 Integumentary system - management.docx`, slide 1

#### Management in Dermatology
By the end of this part, you'll be able to:
- Track the result
Say: By the end of this part, you'll know how to make sure a result isn't lost. {2}

#### Track the result
- **Track the result.** Confirm who will communicate pathology and arrange the next appointment. Escalate delays or new concerning changes.
Say: Agree who will tell the patient the result, and book the next appointment. {1} If there's a delay, or the lesion changes in a worrying way, escalate. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Dermatology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Dermatology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/06 Integumentary system - reasoning and decisions.docx`, slide 2; `Clinical management by body system/06 Integumentary system - management.docx`, slide 2

#### Discharge in Dermatology
By the end of this part, you'll be able to:
- Close the loop
- Teach early detection
Say: By the end of this part, you'll know how to finish the patient's care safely. {2} And what to teach them to watch for. {3}

#### In practice
- **Close the loop.** Confirm the patient received the appointment and that pathology results are reviewed and communicated.
- **Teach early detection.** Discuss skin self-examination and when to report a new or changing lesion.
Say: Check that the patient got their appointment, and that any results were looked at and passed on. {1} Show them how to check their own skin, and when a new or changing spot should bring them back. {2}

---

## OB-GYN

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in OB-GYN. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to OB-GYN. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/09 Reproductive system - management.docx`, slide 1

#### Is the patient stable? In OB-GYN
- **If unstable.** Resuscitate and obtain immediate gynecology or surgical assessment.
Say: By the end of this part, you'll know what to do first when a patient here is unstable. {0} Resuscitate her, and get gynecology or surgery to see her straight away. {1}

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in OB-GYN. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to OB-GYN. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/09 Reproductive system - reasoning and decisions.docx`, slide 1

#### Findings in OB-GYN
By the end of this part, you'll be able to:
- Choose the first checks in OB-GYN
Say: By the end of this part, you'll know what to check first in this rotation. {2}

#### Discriminating findings
- **Discriminating findings.** Assess vitals, abdominal tenderness and signs of bleeding.
Say: Check the vital signs, feel the abdomen for tenderness, and look for signs of bleeding. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in OB-GYN. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to OB-GYN. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/09 Reproductive system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in OB-GYN
- **Use symptoms to reassess urgency.** Worsening pain, fainting or heavy bleeding require immediate reassessment regardless of prior results.
Say: By the end of this part, you'll know when to look again, whatever the earlier results said. {0} If the pain gets worse, she faints, or she bleeds heavily, reassess her straight away, even if earlier results were reassuring. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in OB-GYN. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to OB-GYN. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/09 Reproductive system - reasoning and decisions.docx`, slide 2; `Clinical management by body system/09 Reproductive system - management.docx`, slide 2

#### Discharge in OB-GYN
By the end of this part, you'll be able to:
- Close the loop
- Safety-net and support
Say: By the end of this part, you'll know who owns the follow-up. {2} And what to tell the patient before she goes. {3}

#### In practice
- **Close the loop.** Confirm responsibility for follow-up until the outcome is established.
- **Give explicit return precautions.** Worsening pain, fainting or heavy bleeding merits immediate assessment.
- **Discuss recovery.** Offer emotional support, discuss contraception or future pregnancy plans as appropriate.
Say: Be clear about who is responsible for following her up until there's an answer. {1} Tell her plainly that worse pain, fainting or heavy bleeding means coming back straight away. {2} And offer support, and talk about contraception or future pregnancy where it fits. {3}

---

## Urology

### 3. Is the patient stable?
After the basics: That's checking whether the patient is stable in general. {0} Now let's see what it looks like in Urology. {0}
On its own: In a previous rotation, we went through the basics of checking whether the patient is stable. {0} This time, we'll look only at what's specific to Urology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/12 Urinary system - reasoning and decisions.docx`, slide 2

#### Is the patient stable? In Urology
- **Escalate complications.** Severe hyperkalemia, pulmonary edema, acidosis or uremic complications need urgent assessment.
Say: By the end of this part, you'll know which complications of kidney injury can't wait. {0} A very high potassium, fluid on the lungs, acid building up in the blood, or the effects of kidney failure all need urgent assessment. {1}

### 4. Clinical reasoning and the differential diagnosis
After the basics: That's clinical reasoning in general. {0} Now let's see what it looks like in Urology. {0}
On its own: In a previous rotation, we went through the basics of clinical reasoning. {0} This time, we'll look only at what's specific to Urology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/12 Urinary system - reasoning and decisions.docx`, slide 1

#### Clinical reasoning in Urology
By the end of this part, you'll be able to:
- Reason about a change in kidney function
Say: By the end of this part, you'll know how to start reasoning about kidney function in this rotation. {2}

#### In practice
- **Establish the change.** Baseline creatinine and urine output help establish the change.
- **Think about perfusion.** Fluid losses or shock suggest reduced renal perfusion.
Say: Compare the creatinine with their usual value, and look at how much urine they're passing, to see what has changed. {1} If they've lost fluid or are in shock, think about the kidneys not getting enough blood. {2}

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Urology. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Urology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/12 Urinary system - reasoning and decisions.docx`, slide 1

#### Tests in Urology
By the end of this part, you'll be able to:
- Choose the first checks in Urology
Say: By the end of this part, you'll know what to check first in this rotation. {2}

#### Discriminating findings
- **Discriminating findings.** Check volume status, creatinine, potassium and urinalysis. Review recent medications.
Say: Judge how much fluid they're carrying, check the creatinine and potassium, and test the urine. {1} And go through the medicines they've started or changed lately. {1}

### 6. Working diagnosis and final diagnosis
After the basics: That's reaching a working diagnosis in general. {0} Now let's see what it looks like in Urology. {0}
On its own: In a previous rotation, we went through the basics of reaching a working diagnosis. {0} This time, we'll look only at what's specific to Urology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/12 Urinary system - reasoning and decisions.docx`, slide 2

#### The working diagnosis in Urology
- **If a different cause emerges.** Treat volume depletion or the identified trigger and seek nephrology input for unexplained, worsening or suspected intrinsic AKI.
Say: By the end of this part, you'll know what to do as the cause becomes clearer. {0} Treat low fluid volume or whatever triggered the problem, and ask the kidney team for help if the kidney injury is unexplained, getting worse, or seems to come from the kidney itself. {1}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Urology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Urology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/12 Urinary system - management.docx`, slide 1

#### Management in Urology
By the end of this part, you'll be able to:
- Monitor the patient during management
Say: By the end of this part, you'll know what to keep watching while you treat. {2}

#### Monitor
- **Monitor.** Track urine output, volume status, creatinine and electrolytes.
Say: Keep following how much urine they pass, their fluid status, their creatinine and their salts. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Urology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Urology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/12 Urinary system - management.docx`, slide 2

#### Discharge in Urology
By the end of this part, you'll be able to:
- Check kidney recovery
- Plan referral and safety-netting
Say: By the end of this part, you'll know how to check the kidneys recover. {2} And how to set up the follow-up. {3}

#### In practice
- **Check kidney recovery.** Repeat creatinine and electrolytes according to severity and recovery. Reassess for chronic kidney disease if abnormalities persist.
- **Plan referral and safety-netting.** Coordinate urology or nephrology follow-up as indicated. Explain when reduced urine output warrants urgent assessment.
Say: Repeat the kidney tests as often as the illness and the recovery call for, and if they don't settle, look for long-term kidney disease. {1} Arrange urology or kidney follow-up where it's needed, and tell them that passing less urine means coming back urgently. {2}

---

## Ophthalmology

### 5. Laboratory tests
After the basics: That's choosing tests in general. {0} Now let's see what it looks like in Ophthalmology. {0}
On its own: In a previous rotation, we went through the basics of choosing tests. {0} This time, we'll look only at what's specific to Ophthalmology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/10 Special senses - reasoning and decisions.docx`, slide 1

#### Findings in Ophthalmology
By the end of this part, you'll be able to:
- Choose the first checks in Ophthalmology
Say: By the end of this part, you'll know what to check first for any eye problem. {2}

#### Discriminating findings
- **Discriminating findings.** Confirm laterality and onset. Measure acuity and check fields and pupils if feasible.
Say: Confirm which eye it is and when it started. {1} Measure the vision, and check the visual fields and the pupils if you can. {1}

### 7. Patient management
After the basics: That's managing the patient in general. {0} Now let's see what it looks like in Ophthalmology. {0}
On its own: In a previous rotation, we went through the basics of managing the patient. {0} This time, we'll look only at what's specific to Ophthalmology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical management by body system/10 Special senses - management.docx`, slide 1

#### Management in Ophthalmology
By the end of this part, you'll be able to:
- Refer well
Say: By the end of this part, you'll know what to pass on when you refer. {2}

#### Communicate
- **Communicate.** Communicate onset and visual acuity. Bedside tests should not delay transfer.
Say: Tell the eye team when it started and what the vision is. {1} Don't let tests at the bedside hold up the transfer. {1}

### 8. Discharge, follow-up and the discharge summary
After the basics: That's discharge and follow-up in general. {0} Now let's see what it looks like in Ophthalmology. {0}
On its own: In a previous rotation, we went through the basics of discharge and follow-up. {0} This time, we'll look only at what's specific to Ophthalmology. {0} You can watch the basics again whenever you like. {0}
Source: `Clinical reasoning and decision making by body system/10 Special senses - reasoning and decisions.docx`, slide 2; `Clinical management by body system/10 Special senses - management.docx`, slide 2

#### Discharge in Ophthalmology
By the end of this part, you'll be able to:
- Protect follow-up
- Support recovery
Say: By the end of this part, you'll know how to make sure the patient is followed up. {2} And how to support them afterwards. {3}

#### In practice
- **Protect follow-up.** Confirm where and when the patient will be seen and advise immediate reassessment for worsening vision.
- **Support recovery.** Monitor vision and daily function. Arrange low-vision support if needed.
Say: Confirm where and when they'll be seen, and tell them to come back straight away if their vision gets worse. {1} Keep an eye on their vision and how they manage day to day, and arrange support for low vision if they need it. {2}

