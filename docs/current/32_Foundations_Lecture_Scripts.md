---
title: Foundations lectures, slides and the professor's scripts (draft for the doctor)
date: 2026-11-30
status: DRAFT for the doctor's review. Written by Claude Code from doc 30 (the approved content). Each slide shows a short version of doc 30; the script ("Say:") is what Professor Bailey says over it, in his own words, explaining rather than reading. Neither adds a clinical fact that isn't in doc 30, but both shorten and rephrase it, so the doctor checks both before launch. The voice is the browser's for now; ElevenLabs records the approved scripts later.
---

# Foundations lectures: slides and scripts

## How this file is used
- **Built into the prototype** by `npm run foundations:build` (with doc 30), into `src/simulation/foundations.json`. Change the words here, then run it.
- **Format (the build reads it):** `## N. Title` is a lecture (the same 8 sections as doc 30). `### Slide title` is a slide. The lines under it are what the slide shows (a list, a numbered list, a table, `A → B → C` for steps in order, `> ` for a take-home line, or a short sentence). `Say:` starts the professor's script for that slide; it runs to the next slide.
- **What he points at:** `32_Foundations_Lecture_Highlights.json` says, for each sentence of each script, which point on the slide lights while he says it. Change a script's sentences and update that file too (the build warns when they no longer match).
- **Length:** about 4 to 5 minutes a lecture at his speaking pace (sections 3 and 6 are shorter). Slides advance by themselves as he finishes each script.
- **Briefings (Samyak, 30 Nov):** learners see and hear "briefing", never "lecture". Each briefing starts with **In this briefing**, its learning objective ("By the end of this briefing, you'll be able to…"), which he introduces. This file is the basics; each rotation's part follows it, from doc 33. No worked-example patient slides (removed 30 Nov): the rotation's part applies the basics.
- **Rules for the scripts:** first person, plain words, short sentences; he talks about what's on the slide (why it matters, how to use it) and never reads it out line by line; no clinical fact beyond doc 30; the pneumonia patient still carries through briefings 6 and 8 as in doc 30.
- **When it shows (Samyak, 30 Nov):** the first time a learner reaches a step of a section in a Guided case, its briefing opens by itself: the basics, then the rotation's part. In a later rotation, only that rotation's part opens by itself, with Watch the basics. After that it's on Guide, for the learner to open. (Doc 33 has the details.)

---

## 1. History taking

### In this briefing
By the end of this briefing, you'll be able to:
- Say why the history comes first
- Work through a history in order, from the chief complaint to the review of systems
- Ask the questions that tell one cause from another
Say: This briefing is about the history, the first thing you do with almost every patient. By the end, you'll know why it carries so much weight. You'll have a clear order to work through. And you'll know how to ask the questions that actually separate one cause from another.

### Why the history comes first
- Up to 70–80% of diagnostic information can come from the history
- It finds the patient's main complaints and problems
- It guides your exam and your tests
- It builds and ranks your differential
Say: Before you touch a patient or order a single test, you talk to them. Depending on the setting, as much as 70 to 80 percent of what you need for a diagnosis can come from the history. It finds the patient's main complaints and problems. It tells you what to examine and which tests to order. And it builds and ranks your differential. So treat it as an investigation with a purpose, not a checklist. Every question you ask should be there for a reason.

### From symptom to diagnosis
Main symptom → Clinical clues → Possible causes → Targeted questions → Refined differential → Most likely, and the alternatives
Say: Here's how the reasoning runs while you talk. You start from the main symptom and notice the clues around it. The clues suggest possible causes, and each cause gives you questions that test it. The answers narrow the list, until you have a most likely diagnosis and the alternatives you still need to keep in mind. You're spotting patterns and testing them at the same time.

### The chief complaint
- What brought you here today?
- What is bothering you the most?
- When did the problem start?
- What concerns you most about this problem?
> A symptom is not a diagnosis.
Say: Start by finding out why the patient came, and write it down in their own words where you can. Then hold on to one idea. A symptom is not a diagnosis. Chest pain can come from the heart, the lungs, the gut, the muscles and bones, or it can be psychological. The complaint tells you where to start looking, not what you'll find.

### The history of present illness: OLD CARTS
| Component | Ask |
|---|---|
| Onset | When did it start? Sudden or gradual? |
| Location | Where is it? |
| Duration | How long does it last? |
| Character | Sharp, dull, burning, pressure? |
| Radiation | Does it spread anywhere? |
| Associated symptoms | What else happens with it? |
| Timing | Constant, comes and goes, keeps coming back? |
| Aggravating factors | What makes it worse? |
| Relieving factors | What makes it better? |
| Severity | How bad, 0 to 10? |
Say: The history of present illness is the heart of it. This is where you take the complaint apart, piece by piece. One common way to remember the pieces is OLD CARTS. Teachers list them a little differently, and that's fine. What matters is that you cover each one, so nothing important slips past.

### Questions that tell causes apart
- Does exertion bring it on?
- Do breathing or coughing make it worse?
- Is it related to meals?
- Can pressing on the chest reproduce it?
- Does it spread to the arm, jaw or back?
- Sweating, nausea, shortness of breath?
Say: The best questions separate one cause from another. Take chest pain. Pain that comes with exertion points one way. Pain that's worse when you breathe or cough points another. Pain linked to meals, or pain you can bring on by pressing the chest, points somewhere else again. Ask whether it spreads to the arm, jaw or back, and whether sweating, nausea or breathlessness come with it. These questions help you tell cardiac, lung, gut and musculoskeletal causes apart. On their own, they never rule out something serious.

### The background
- **Past history:** illnesses, hospital stays, operations, chronic conditions, similar episodes
- **Medicines:** prescribed, over the counter, supplements, allergies and reactions
- **Family:** heart disease, diabetes, cancer, inherited conditions
- **Social:** smoking and vaping, alcohol and drugs, work and exposures, diet and activity, home and support, sexual history when relevant, travel
Say: Next comes the background the illness grows in. Past illnesses and the medicines someone takes can change how likely a diagnosis is, a lot. Family history matters too. And the social history isn't optional. A chronic cough in a smoker, in someone who works with dust, or in someone back from travel or exposed to tuberculosis is a different problem. How a person lives can be the cause.

### Review of systems
| System | For example |
|---|---|
| General | Fever, fatigue, weight loss |
| Cardiovascular | Palpitations, edema, chest pain |
| Respiratory | Cough, shortness of breath, wheezing |
| Gastrointestinal | Nausea, vomiting, bowel changes |
| Genitourinary | Pain passing urine, frequency, blood in the urine |
| Neurological | Headache, weakness, dizziness |
| Musculoskeletal | Joint pain, stiffness |
| Endocrine | Heat or cold intolerance, thirst |
Say: Then run through the other body systems. It catches symptoms the patient didn't think were connected to the main complaint. Keep it focused on what's relevant. It's a safety net, not a substitute for thinking.

### Take-home
- Asking questions without knowing why
- Interrupting the patient too early
- Locking onto one diagnosis
- Missing associated symptoms
- Skipping the medicines and social history
- Letting the review of systems replace thinking
- Missing red flags
> From symptom, to hypothesis, to targeted questioning.
Say: These are the traps I see most often, so keep an eye out for them, red flags above all. You don't take a history just to collect information. You take it to understand the patient, find the real problem, and guide what you do next.

## 2. Physical examination

### In this briefing
By the end of this briefing, you'll be able to:
- Say what the exam adds to the history
- Plan a focused exam from the history
- Use the four techniques, and spot the red flags
Say: Now the physical exam. By the end of this briefing, you'll know what the exam adds to what the patient told you. You'll be able to plan a focused exam from the history, instead of examining everything. And you'll know the four techniques, and the signs that mean you should stop and act.

### Why examine
- Find objective signs of disease
- Confirm or challenge your hypotheses
- Judge how severe the illness is
- Find what the patient didn't mention
- Decide what tests you need
- Set a baseline to follow progress
Say: The history tells you what the patient is experiencing. The exam helps you find out what's happening in their body. It's not about examining every organ. It's a systematic search for evidence that confirms, rules against or sharpens what you suspected from the history. It tells you how sick they are, and it picks up what they didn't think to mention. It shows you which tests you need, and it gives you a baseline to judge their progress against.

### Let the history guide the exam
1. Review the chief complaint and the history
2. Name the most likely possibilities
3. Decide which signs would support or challenge each one
4. Choose your techniques
5. Read the findings in the light of the history
6. Refine your differential
Say: So start from your history. What are the likely possibilities, and which signs would argue for or against each one? Choose your techniques for that, then read what you find against the story. Someone short of breath could have a heart, lung, blood or metabolic problem. Your exam should hunt for the clues that tell those apart. Whatever you find, use it to sharpen your differential.

### Look first, then the vital signs
| Vital sign | What it can show |
|---|---|
| Temperature | Fever or hypothermia |
| Heart rate | Too fast or too slow |
| Blood pressure | Too high or too low |
| Breathing rate | Too fast or too slow |
| Oxygen saturation | Low oxygen |
| Pain score | How severe the pain is |
Say: Before you focus on any organ, look at the whole person. How alert are they? Are they struggling to breathe, in pain, dry, pale, blue or yellow? How do they sit and move? Then take the vital signs, every time. Sometimes the most important clue is visible before you've touched the patient.

### Four techniques
| Technique | What it does | For example |
|---|---|---|
| Inspection | Look | Cyanosis, swelling, deformity |
| Palpation | Feel | Tenderness, masses, temperature |
| Percussion | Assess what's underneath | Fluid, air, an enlarged organ |
| Auscultation | Listen | Heart murmurs, lung crackles |
Say: You have four tools, and each tells you something different. The order changes from system to system. In the abdomen, for example, you listen first, before you percuss and palpate.

### Systematic, but focused
- **Cardiovascular:** pulse, blood pressure, JVP, the heart, edema and perfusion
- **Respiratory:** breathing pattern, chest shape and expansion, trachea, percussion, breath sounds
- **Abdominal:** inspect, listen, percuss, palpate
- **Neurological:** consciousness, cranial nerves, power and tone, sensation, reflexes, coordination and gait
- **Musculoskeletal:** joints and limbs, swelling, tenderness, movement, strength, function
Say: Each system has its own routine, and the full lists are in the notes. You don't do every system in full detail every time. Be systematic, but let the complaint decide which systems get the most attention, and compare both sides of the body when it makes sense.

### Examine with a question in mind
| Finding in a breathless patient | What it can point to |
|---|---|
| Crackles at both bases | Pulmonary edema or interstitial disease |
| Wheezing | Airway obstruction |
| Absent breath sounds on one side | Pneumothorax or pleural effusion |
| Raised JVP | Raised right-sided heart pressure |
| Swollen legs | Heart failure or other fluid retention |
| Dull to percussion | Pleural fluid or consolidation |
Say: A good exam is driven by a question. In a breathless patient, every one of these findings is a clue. None of them is a diagnosis on its own. Put them together, and put them next to the history. If a maneuver doesn't answer a question you have, ask yourself why you're doing it.

### Red flags
- Low blood pressure, poor perfusion: possible shock
- Severe breathing difficulty: possible respiratory failure
- Altered consciousness: a neurological or metabolic emergency
- Stiff neck with fever: possible meningitis
- Peritonism: an acute problem in the abdomen
- No breath sounds on one side and struggling to breathe: possible tension pneumothorax
> See instability? Act before you finish the routine exam.
Say: Some signs mean stop. When you see one of these, the patient may be in danger. Start the emergency assessment and treatment first. The rest of the exam can wait.

### Take-home
- Examining by rote, without a reason
- Ignoring the vital signs
- Examining only the system that hurts
- Missing important positive or negative findings
- Wrong technique
- Not comparing both sides
- Not writing down what you find
- Forgetting consent, privacy, comfort and dignity
> Know what you're looking for, why, and what the findings mean.
Say: These are the slips to avoid. Write down what you find, the normal findings as well as the abnormal ones. And remember the person in front of you. The exam is your bridge from suspicion to evidence.

## 3. Is the patient stable?

### In this briefing
By the end of this briefing, you'll be able to:
- Tell a stable patient from one who needs help now
- Check a patient in the right order: ABCDE
Say: This one is short, and it matters more than any other. By the end, you'll be able to tell a stable patient from one who needs help right now. And you'll know the order to check them in.

### Stable, or act now?
- **Unstable:** immediate assessment and resuscitation
- **Stable:** go on with the fuller work-up
- **Either way:** reassess, because patients can deteriorate
Say: Before any plan for treatment, there's one question. Is this patient stable, or do they need something done right now? An unstable patient needs immediate assessment and resuscitation. A stable one can go through the fuller process. And keep checking either way, because people get worse.

### ABCDE
| | Check |
|---|---|
| A · Airway | Is it open? |
| B · Breathing | Rate, oxygen, effort |
| C · Circulation | Pulse, blood pressure, perfusion, bleeding |
| D · Disability | Consciousness, neurology, glucose |
| E · Exposure | Temperature, injuries, rashes, other findings |
Say: ABCDE is how you check, in that order, because each one matters more urgently than the next. The red flags from the physical exam are the signs that should make you stop here and act.

### The one rule
> Never let routine documentation or tests delay life-saving treatment.
Say: If you remember one thing from this step, make it this one. The chart and the routine tests can wait. A patient who needs saving can't.

## 4. Clinical reasoning and the differential diagnosis

### In this briefing
By the end of this briefing, you'll be able to:
- Say what clinical reasoning is
- Build a differential diagnosis and rank it
- Test it, update it and avoid the common traps
Say: This briefing is about how you think. By the end, you'll know what clinical reasoning is, and why it's more than knowing diseases. You'll be able to build a differential and rank it. And you'll know how to test it, change your mind, and avoid the traps everyone falls into.

### What clinical reasoning is
- Understand the problem
- Pick out the relevant information
- Generate hypotheses
- Weigh the evidence
- Build a differential
- Choose investigations
- Decide and plan
Say: Clinical reasoning is how you get from information to a decision. It isn't only knowing diseases. It's knowing how to use what you've found to work out which disease is most likely, and what to do next. You'll use probability, pattern recognition and critical thinking, often all at once.

### Two directions of thinking
Observations → Pattern recognition → Hypothesis
Hypothesis → Expected findings → Testing → Refinement
Say: Two kinds of reasoning work together. Inductive reasoning goes from what you see to an idea. Fever, cough, purulent sputum and crackles in one spot, and you think of pneumonia. Deductive reasoning goes the other way. If it is pneumonia, what should I find? Fever, fast breathing, dullness, an infiltrate on the X-ray? Then you check. Induction comes up with the hypothesis. Deduction tests it. You need both.

### Good information first
1. **History:** what the patient tells you
2. **Examination:** what you find
3. **Investigations:** labs, imaging, ECG and other tests
> Relevant information beats a large amount of it.
Say: Your raw material comes from these three places, and it has to be relevant, accurate and read in context. Chest pain alone doesn't make it cardiac: its character, the other symptoms, the risk factors, the exam and the tests all count. More information isn't automatically better.

### Build the differential
| Could it be… | Clues |
|---|---|
| Acute coronary syndrome | Pressure, exertion, radiation, sweating |
| Pulmonary embolism | Sudden breathlessness, pleuritic pain, risk factors |
| Aortic dissection | Abrupt severe pain, to the back, pulse deficit |
| Pneumothorax | Sudden pain, breathlessness, reduced breath sounds on one side |
| Reflux | Burning pain, regurgitation, linked to meals |
| Musculoskeletal pain | Local tenderness, pain on movement |
Say: Now list what it could be. Sort your list into the most likely, the other common ones, the serious ones you can't afford to miss, and the rarer ones that fit a particular clue. Here's acute chest pain as an example. Don't commit to one too early.

### Most likely, or most dangerous?
1. What is the most likely diagnosis?
2. What is the most dangerous one I must rule out?
- How common is it? Does the patient have risk factors?
- Does the picture fit? What supports it, what argues against it?
- What happens if I miss it?
Say: Ask both questions, every time. Then weigh each possibility on these points. The most likely diagnosis isn't always the one that needs your attention first. In acute chest pain, the must-not-miss list includes aortic dissection, pulmonary embolism and tension pneumothorax.

### Test it, and update it
- Look for evidence that supports it
- Look just as hard for evidence against it
- Decide what would tell the possibilities apart
$$Posterior odds = Prior odds × Likelihood ratio$$
Say: Then test your ideas, and try to prove your first one wrong, not just right. Ask yourself which finding or result would tell your possibilities apart. Every new piece of information shifts the odds. You start from a pretest probability, set by things like age and risk factors, and each finding or result moves it up or down. In simple terms: what you thought, plus new evidence, gives you an updated probability. A negative test doesn't always rule a disease out, and a positive one doesn't always rule it in.

### Traps in your own thinking
| Trap | What it is |
|---|---|
| Anchoring | Getting stuck on the first diagnosis |
| Premature closure | Stopping the search too early |
| Confirmation bias | Only seeing evidence that agrees with you |
> What else could this be, and what would change my mind?
Say: Everyone falls into these, experienced doctors included. The antidote is that question. Ask it before you settle on anything.

## 5. Laboratory tests

### In this briefing
By the end of this briefing, you'll be able to:
- Order a test for a reason
- Choose the right kind of test
- Read a result in context
Say: Now the tests. By the end of this briefing, you'll order a test because it answers a question, not because it's there. You'll know the main kinds of test and how to choose between them. And you'll be able to read a result against the patient in front of you.

### Why order a test
- Support or confirm a suspected diagnosis
- Find what the exam can't
- Judge severity and spot complications
- Follow the disease and the response to treatment
- Screen selected people
> Every test should answer a clinical question.
Say: Tests don't make the diagnosis for you. They give you evidence to confirm, exclude or refine what you suspect. They find what the exam can't, show how severe the illness is, and pick up complications. They let you follow the disease and how it responds to treatment, and some are for screening selected people. That's why every test should answer a question you're actually asking.

### Start from a hypothesis
Clinical presentation → Hypotheses → The right tests → Results, and a refined diagnosis
Say: Have a working idea or a differential first, then choose the tests that tell the possibilities apart. Someone with fatigue, weakness and breathlessness might have anemia, heart failure, chronic kidney disease, a thyroid problem or a chronic infection. Choose tests for those. Don't order a test just because it's available. Know what you expect it to show.

### The main kinds of test
| Kind | Examples | For |
|---|---|---|
| Hematology | CBC, hemoglobin, platelets | Anemia, infection, bleeding |
| Biochemistry | Glucose, electrolytes, kidney function | Metabolic and organ problems |
| Liver | ALT, AST, bilirubin, ALP | Liver injury, cholestasis |
| Microbiology | Blood and urine cultures | The organism |
| Immunology | ANA, rheumatoid factor | Some autoimmune diseases |
| Endocrine | TSH, T4, cortisol | Hormone disorders |
| Coagulation | PT, INR, aPTT | Clotting problems |
| Cardiac | Troponin, BNP | Heart injury, heart failure |
Say: These are the main families. Each has its purpose, its limits and its right moment. You don't need to memorize this table now. It's in the notes when you need it.

### Normal isn't always normal
- Reference ranges usually cover the middle 95% of a reference population
- About 5% of healthy people fall outside them
- Abnormal doesn't always mean disease
- Normal doesn't always rule it out
Say: So read every result against the patient. A low hemoglobin may suggest anemia, but what it means depends on age, sex, pregnancy, the person's usual level and the situation. Never read a result in isolation.

### Sensitivity and specificity
| | Means | So… |
|---|---|---|
| Sensitivity | Picks up people who have the disease (few false negatives) | A negative result can help rule it out (SnNout) |
| Specificity | Clears people who don't (few false positives) | A positive result can help rule it in (SpPin) |
Say: These two words come up all the time. The mnemonics help, in the right setting. They don't replace thinking about likelihood ratios and pretest probability, which we met in the reasoning briefing. Before you order, estimate how likely the disease is; the result then updates it. A positive troponin, for example, shows heart muscle injury, but on its own it doesn't prove a heart attack. Results change the probability. They don't hand you the diagnosis.

### Choose the right test
1. What diagnosis am I investigating?
2. Will this test change my decision?
3. Is it accurate enough?
4. What are the risks, costs and consequences?
5. Is there a better test?
Say: Ask these five questions before every order. Unnecessary tests bring false positives, more tests, worry, cost and delays in treatment. Knowing what not to order matters as much as knowing what to order.

### Read it in context
| Result | Could be |
|---|---|
| High white count | Infection, inflammation, stress, other causes |
| High creatinine | Reduced kidney function or acute kidney injury |
| High glucose | Diabetes, stress hyperglycemia, other causes |
| High ALT/AST | Liver cell injury |
| Low hemoglobin | Anemia, bleeding, other causes |
| High CRP | Inflammation, infection, other causes |
Say: Notice how many of these say "or other causes". Read every result next to the symptoms, the exam, earlier results, the medicines, other conditions and how things are changing. An abnormal result is a finding that needs explaining, not necessarily a diagnosis.

## 6. Working diagnosis and final diagnosis

### In this briefing
By the end of this briefing, you'll be able to:
- Tell a working diagnosis from a differential
- Say what makes a diagnosis final
Say: This is a short one. By the end, you'll know how a working diagnosis differs from your differential. And you'll know what it takes for a diagnosis to become final, and how sure you need to be.

### Your working diagnosis
- The most likely explanation, with what you know now
- Built from the history, exam and any results so far
- Provisional: it can change
- Guides your next tests and first treatment
Say: You rarely know the diagnosis the first time you see someone. Diagnosis comes in stages, and your certainty changes as evidence arrives. Fever, a productive cough, breathlessness and crackles in one area give you a working diagnosis of community-acquired pneumonia. You build it from the history, the exam and whatever results you have so far. You'd still investigate, to establish it and to see how severe it is.

### Differential or working?
| Differential diagnosis | Working diagnosis |
|---|---|
| A list of possible diseases | The leading suspected diagnosis |
| Several possibilities | The most likely explanation |
| Guides investigation | Guides initial management |
| Includes serious alternatives | Provisional, open to revision |
Say: Don't mix the two up. A differential is a list of possibilities, and it guides your tests; a working diagnosis is the one in the lead, and it guides your first treatment. Picking a working diagnosis doesn't mean the others have been ruled out. In chest pain, acute coronary syndrome may lead, but the other life-threatening causes still need to be considered and investigated.

### The final diagnosis
- **Presentation:** fever, productive cough, breathlessness, crackles in one area
- **Working:** community-acquired pneumonia
- **Investigations:** right lower-lobe infiltrate on the chest X-ray
- **Final:** right lower-lobe community-acquired pneumonia
Say: Go back to the patient with pneumonia: the presentation gave you a working diagnosis, and the chest X-ray showed where it was. The final diagnosis is the one the evidence supports well enough, from the exam and history to imaging, microbiology, pathology, and sometimes how the patient responds to treatment. Naming the organism would need more evidence, such as identifying it in the lab. And final doesn't always mean certain. Sometimes the best-supported diagnosis stays a clinical one.

### From presentation to plan
Presentation → History and exam → Differential → Working diagnosis → Investigations → Final diagnosis → Treatment and plan
> Now? Else? Best supported? And how sure am I?
Say: That's the path. But treatment doesn't always wait for the end of it. In an emergency, you act on a worrying working diagnosis. Keep asking: what do I think it is now, what else could it be, and what does the evidence best support? Be ready to change your mind when new evidence disagrees. That's good reasoning, not weakness. And always write down how sure you are.

## 7. Patient management

### In this briefing
By the end of this briefing, you'll be able to:
- Manage the patient, not just the disease
- Decide between the clinic and the hospital
- Build a plan, and check it's working
Say: Now, what to do for the patient. By the end of this briefing, you'll see why management is much more than prescribing. You'll be able to decide whether someone can be treated in the clinic or needs the hospital. And you'll know how to build a plan and check that it's working.

### Manage the patient, not just the disease
- Set the clinical priorities
- Plan the treatment
- Prevent complications
- Manage symptoms and the underlying disease
- Educate and counsel
- Monitor how treatment is working
- Coordinate with the team, and keep care continuous
Say: Once you have a diagnosis, the question becomes what to do for this patient. You start by setting the clinical priorities. Management is much more than prescribing. You also prevent complications, and you explain and counsel. The goal isn't only to treat a disease. It's the patient's health, function, quality of life and safety. Then you watch how the treatment is working, and you keep the team and the next doctor in the loop.

### Six principles
- **Patient-centred:** their needs, values, concerns and preferences
- **Evidence-based:** the best available evidence
- **Individual:** age, other conditions, medicines, circumstances
- **Safe:** see the risks, prevent avoidable harm
- **Shared:** decide together with the patient
- **Continuous:** follow-up and communication between providers
Say: Put the patient at the centre: their needs, their values, what worries them. Base it on the best evidence you have. Two patients with the same diagnosis can need different plans. Diabetes in one person isn't managed like diabetes in another: age, kidney function, heart risk, lifestyle, money, family support and preferences all change it. And before any of this, make sure the patient is stable. Decide together with the patient, and make sure the follow-up and the handover happen.

### Clinic or hospital?
| Clinic | Hospital |
|---|---|
| Clinically stable | Unstable or getting worse |
| Nothing immediately life-threatening | Possibly life-threatening |
| Safe to treat at home | Needs hospital-level treatment |
| Reliable follow-up | Needs close monitoring |
| Can manage treatment safely | Needs nursing or specialist support |
Say: One of your biggest decisions is where the patient is cared for. Consider admission for unstable circulation, significant low oxygen or breathing distress, confusion, suspected sepsis with serious illness, serious electrolyte or metabolic problems, not managing to eat or drink, or a need for urgent intervention or close monitoring. Also think about how they cope, their home, their support and whether they can get to follow-up. Don't admit just because a diagnosis sounds serious, and don't send someone home just because the first tests look reassuring. Decide on the risk, and on whether the place of care is safe.

### In the clinic, in hospital
- **Clinic:** diagnosis, severity and risk, a plan, medicines when needed, lifestyle advice, education, tests, follow-up
- **Hospital:** a full assessment, stabilizing acute problems, investigations, medicine management and reconciliation, monitoring, preventing hospital-acquired complications, team coordination
Say: Treating someone in the clinic works when you choose the right patients, give clear instructions and have reliable follow-up. Hypertension that's under control, or uncomplicated asthma or urinary infections, are typical. In hospital, care keeps moving. Think of a heart attack, severe pneumonia, a stroke or sepsis. You reassess regularly and adjust the plan to how the patient responds.

### A plan for this patient
1. **Medicines:** the right drug, dose and route; interactions; side effects
2. **Without medicines:** nutrition, activity, stopping smoking, rehabilitation
3. **Prevention:** vaccines, screening, avoiding complications
4. **Support:** mental well-being, family, money and social barriers, culture
5. **Education:** the illness, the treatment, warning signs, when to seek help
> Effective, safe, acceptable and achievable for this patient.
Say: A good plan covers all five areas, the immediate problems as well as the underlying disease. And the best treatment isn't the most complicated one. It's the one this patient can actually do.

### Is it working?
- Symptoms, better or worse
- Vital signs and examination
- Lab results
- Effect and side effects of medicines
- Function and quality of life
Say: Starting treatment is only the beginning. Keep checking their symptoms, their vital signs and their exam. Look at the lab results and at what the medicines are doing. And ask how they're managing day to day. If the patient doesn't respond the way you expected, step back. Is the diagnosis right? The treatment, the dose? Are they taking it? Is there a complication? Never just carry on with the same treatment without reassessing.

### The cycle of management
Assess → Diagnosis and priorities → Plan → Treat and monitor → Reassess and adjust → Continuity and follow-up
> Your job doesn't end at the diagnosis.
Say: Management goes round in a circle. Your responsibility runs right through it: choosing the best treatment, watching the response, preventing complications and making sure care continues after you.

## 8. Discharge, follow-up and the discharge summary

### In this briefing
By the end of this briefing, you'll be able to:
- Plan a safe discharge
- Write a discharge summary the next doctor can trust
- Arrange follow-up, and check the patient understands
Say: The last part of the visit is sending the patient on. By the end of this briefing, you'll know how to plan a safe discharge. You'll know what goes in a discharge summary, and how to write it so the next doctor can trust it. And you'll know how to set up follow-up and check the patient has understood.

### Discharge is a hand-over
- Ready and clinically stable
- A clear medication list, with instructions
- The diagnosis and treatment explained
- Follow-up, referrals, rehabilitation
- Education for the patient and family
- Warning signs that need urgent help
- Communication with the family doctor and others
Say: Discharge isn't the end of treatment. It's a transition of care, and it needs planning from early in the stay, not only on the day the patient leaves.

### Why the summary matters
- The formal record of the stay and the plan after it
- Tells the family doctor, specialists, the community team and the patient
- Keeps care continuous and cuts errors after discharge
- Names open problems, pending tests and follow-up
Say: The discharge summary is the formal record of the stay and of the plan after it. Write it so another doctor can read it and understand what happened during the stay, and what needs to happen next. Done well, it keeps care continuous and cuts the errors that happen after discharge. It names the open problems, the tests still pending and the follow-up, so nothing gets lost.

### What goes in it
1. Who, and the admission and discharge dates
2. Why they were admitted
3. Relevant medical and surgical history
4. Important examination findings
5. Investigations and key results
6. Final diagnosis and other conditions
7. Treatments and procedures
8. Progress and response to treatment
9. Condition at discharge
10. Medicines, prognosis and follow-up
Say: Ten parts. Keep it concise, but complete enough to support safe care.

### Tell the story of the stay
> Admitted with fever, productive cough and hypoxia. Chest X-ray: right lower-lobe consolidation. Treated with antibiotics and oxygen. Fever and breathing improved, oxygen stopped, clinically stable.
Say: The hospital course is a story, from admission to discharge: how sick the patient was, the important findings, the main treatments, how they responded, complications, consultations, and what's still unresolved. Don't just list the medicines and the tests. Explain the progress.

### Diagnosis and condition at discharge
- **Final diagnosis:** the main one, other relevant diagnoses, complications; confirmed or still suspected
- **Condition:** vital signs, breathing and oxygen, pain, eating and drinking, mobility, coping at home
> Not "patient improved". Say what improved, and what's still abnormal.
Say: For example: community-acquired pneumonia, clinically improved after antibiotics; no fever, stable vital signs, breathing comfortably on room air, walking independently. Specific words like these are what let the next doctor trust your summary.

### Medication reconciliation
- Name, dose and route
- How often, and for how long
- New, stopped and changed medicines
- Monitoring and side effects to watch
Say: Medication errors are a major risk when patients go from hospital to home. Write down why important medicines were started, stopped or changed. Say what to monitor, and which side effects to watch for. Never assume the patient knows which hospital medicines continue at home. Give them a reconciled list, and explain the changes.

### Prognosis, and follow-up
- **Prognosis:** good, guarded, poor or uncertain
- **Follow-up:** who, when, where, what to check, which tests to repeat, who owns pending results
> "Follow up with your family doctor" is not a complete plan.
Say: Prognosis is your judgement of how things are likely to go, from the disease and its severity to the patient's age, function, other conditions and response to treatment. It's not a guarantee, so be honest about uncertainty. And make the follow-up specific. For our pneumonia patient, that's a family doctor review, often within one to two weeks depending on severity and recovery, to check symptoms, fever, oxygen, recovery and the antibiotics, with imaging again when it's clinically indicated.

### Before they go
- They understand the diagnosis, the medicines and the plan
- They know the warning signs: new or worse chest pain, more breathlessness, fever that persists or returns, confusion or fainting, severe bleeding, not keeping fluids down
- Teach-back: they explain the plan in their own words
> What happened, what diagnosis, what treatment, what to expect, what next.
Say: Before they leave, check they understand the diagnosis, their medicines and the plan. Make sure they know the warning signs that should bring them back. Use plain words, and ask the patient to tell the plan back to you. That's how you know it landed. A good discharge summary answers these five questions. A patient isn't truly discharged when they leave the hospital. It happens when the next stage of their care is clearly planned and communicated.
