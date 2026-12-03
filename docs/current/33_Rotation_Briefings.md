---
title: Rotation briefings, the rotation part of each briefing
updated: 2026-12-01
---

# Rotation briefings: slides and scripts

## How this file is used
- **What it is (Samyak, 30 Nov):** each of the professor's eight briefings (doc 32) has a basics part, the same for every rotation, and then a short part for the rotation the learner is on. This file holds the rotation parts. **Endocrinology is written first, as the pattern** (it's Daniel Carter's rotation, the case the prototype plays). Every rotation's parts for briefings 1 and 2 come from the professor's points (doc 34): Cardiology, Respirology, Gastroenterology, Musculoskeletal, Neurology, Endocrinology, Dermatology, OB-GYN, Urology (exam only; he wrote no urinary history) and Ophthalmology (held). Pediatrics and Surgery have none. Briefings 3–8 have no rotation part anywhere, so they play the basics only. Status per rotation: doc 35 §5.
- **When it shows:** in the learner's first Guided patient 2 ever, each briefing plays the basics and then this rotation's part. In the first Guided patient 2 of any later rotation, the learner has already seen the basics, so the briefing plays only this rotation's part, with a button to watch the basics again. A rotation with no part written yet plays the basics alone, the first time only.
- **No diagnosis, ever.** These slides teach how to approach the rotation's body system. They never name or lean towards the diagnosis of any patient in the rotation: both sides of a problem get equal weight, and no slide describes one patient's story.
- **Source (1 Dec, Samyak, doc 35):** only what the professor or the doctor gave us. Today that's the professor's history and exam points per body system (doc 34). Slides keep the professor's wording; the scripts may say it in plainer words but add no clinical facts, examples, tables or numbers. Where the professor gave nothing, there is no rotation part. Claude's earlier draft of all eight Endocrinology parts is in `docs/_archive/33_Endocrinology_draft_removed_1Dec.md`, never used.
- **Format (the build reads it, `npm run foundations:build`):** `## Rotation name` (as the rotation is named in the case). `### N. Section` is the part for briefing N (the section numbers of doc 32). Under it:
  - `After the basics:` what he says first when this part follows the basics (the segue). Since 2 Dec it's said over the part's title slide ("Specific to this rotation · {rotation}"), which the player adds; so is `On its own:`. The basics get a title slide too, with a fixed line naming the two parts (foundations.ts, `chapterLines`).
  - `On its own:` what he says first when the learner has already seen the basics, in an earlier rotation.
  - A rotation may have a part for some briefings and not others (Urology has only 2). A line `Reference: [title](url)` on a slide is a link that opens in a new tab (only where the professor gave one: Cardiology); it counts as a point.
  - `#### Slide title` is a slide, as in doc 32 (a list, a table, `A → B → C`, `> ` for a take-home line, a sentence), then `Say:` and the script. The first slide of each part is its opening: what the learner will be able to do by the end of the part.
- **Source of every slide (Samyak, 2 Dec):** each part names the Word file it was made from, so it can be checked against the original. The files are copied into `reference/professor-notes/` in the design folder (`History and Ph. Exam. specific to systems.docx`, and the zip's folder `Organ specific notes for clinical EPAs/`). A `Source:` line under a rotation's heading, or between `On its own:` and the first slide, is ignored by the build.
- **What he points at:** end each spoken sentence with `{n}`, the slide's nth point (counted from 1: a sentence on the slide, a list item, a table row, a step), or `{0}` for none; `{2,3}` lights several, `{*}` runs through them all. The opening lines (`After the basics:`, `On its own:`) belong to the first slide.
- **Rules for the scripts:** as doc 32. First person, plain words, short sentences; he explains, he never reads the slide out. Two or three slides a part; one for the short briefings (3 and 6).

---

## Cardiology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Cardiovascular section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Cardiology. {0} First, the symptoms. {0} Then the background that goes with them. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Cardiology. {0} First, the symptoms. {0} Then the background that goes with them. {0} You can watch the basics again whenever you like. {0}
#### The symptoms
- **Chest discomfort.** Ask about onset, location, radiation, quality, severity and duration. Identify triggers and relief, especially with exertion or rest. Ask about sweating, nausea or breathlessness.
- **Breathlessness and exercise tolerance.** Ask about changes in walking or stair climbing, breathlessness when lying flat, waking at night short of breath, leg swelling and recent weight gain.
- **Palpitations and fainting.** Ask about timing, duration, rhythm and triggers. For syncope, ask about exertion, warning symptoms and recovery.
- **Leg symptoms.** Ask about calf pain on walking that eases with rest, pain at rest or poorly healing foot wounds.
Say: For chest discomfort, find out when it started, where it is and where it spreads, what it feels like, how bad it is and how long it lasts. {1} Ask what brings it on and what eases it, especially effort or rest, and whether it comes with sweating, nausea or breathlessness. {1} For breathlessness, ask how their walking or stair climbing has changed. {2} Ask whether lying flat makes it worse, whether it wakes them at night, and about swollen legs or recent weight gain. {2} For palpitations, ask when they happen, how long they last, the rhythm, and what sets them off. {3} If they fainted, ask whether it was on effort, whether there was any warning, and how they came round. {3} And ask about the legs: calf pain on walking that eases with rest, pain at rest, or wounds on the feet that are slow to heal. {4}

#### The background
- **Past history and risk factors.** Ask about coronary disease, heart failure, arrhythmia, valve disease, stroke and prior procedures. Check for hypertension, diabetes, high cholesterol and smoking.
- **Medications and family history.** Review medications, adherence, alcohol and stimulant use. Ask about premature cardiovascular disease, cardiomyopathy or sudden unexplained death in the family.
Reference: [AHA/ACC chest pain guideline](https://www.acc.org/-/media/Non-Clinical/Files-PDFs-Excel-MS-Word-etc/Guidelines/2021/GMS-Chest-Pain-Eng-gl_chestpain.pdf#page=7)
Say: Ask about heart problems they've had before, strokes, and any procedures. {1} Then check the risk factors: blood pressure, diabetes, cholesterol and smoking. {1} Go through their medicines and whether they take them, and ask about alcohol and stimulants. {2} In the family, ask about heart disease at a young age, disease of the heart muscle, or a sudden death no one could explain. {2} If you want to read further, the guideline is linked on the slide. {3}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Cardiology. {0} First, the general picture and the circulation. {0} Then the heart itself, and the signs of fluid building up. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Cardiology. {0} First, the general picture and the circulation. {0} Then the heart itself, and the signs of fluid building up. {0} The basics are there to watch again if you want them. {0}
#### First look and the circulation
- **General appearance and vital signs.** Assess distress, pallor and cyanosis. Measure blood pressure, pulse rate and rhythm, respiratory rate and oxygen saturation.
- **Peripheral circulation.** Check limb temperature and capillary refill. Compare radial and pedal pulses for strength and symmetry.
- **Neck veins.** With the patient reclined at about 45°, assess jugular venous pressure and adjust the angle as needed to see the venous pulsation.
Say: Start by looking at the patient: are they in distress, pale or blue? {1} Then take the blood pressure, the pulse and its rhythm, the breathing rate and the oxygen saturation. {1} Feel the hands and feet for temperature, check the capillary refill, and compare the pulses at the wrists and feet on both sides. {2} With the patient lying back at about 45 degrees, look at the neck veins, and change the angle until you can see them pulse. {3}

#### The heart and congestion
- **Precordial palpation.** Locate the apex beat and assess whether it is displaced. Feel for parasternal heaves and thrills.
- **Cardiac auscultation.** Listen over the aortic, pulmonic, tricuspid and mitral areas. Identify S1 and S2, extra sounds and murmurs. For a murmur, note timing, location, intensity and radiation.
- **Signs of congestion.** Listen for basal crackles and check for pitting edema at the ankles or sacrum.
Reference: [Stanford Medicine 25 cardiovascular examination](https://stanfordmedicine25.stanford.edu/the25/cardiovascular-exams.html)
Say: Feel for the apex beat and whether it has moved, and for any heave or thrill beside the breastbone. {1} Then listen over the four valve areas. {2} Pick out the first and second heart sounds, then any extra sounds or murmurs. {2} If you hear a murmur, note when it happens, where it's loudest, how loud it is and where it spreads. {2} Finally, listen for crackles at the bottom of the lungs, and press at the ankles and the lower back for swelling that pits. {3} The examination guide is linked on the slide, if you want to read further. {4}

## Respirology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Respiratory section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Respirology. {0} First, the symptoms. {0} Then what they've been exposed to, and how they usually are. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Respirology. {0} First, the symptoms. {0} Then what they've been exposed to, and how they usually are. {0} You can watch the basics again whenever you like. {0}
#### The symptoms
- **Breathlessness.** Ask about onset, exertional limits, symptoms at rest or lying flat and change from baseline.
- **Cough and sputum.** Ask about duration, sputum volume, fever and any hemoptysis.
- **Other symptoms.** Ask about wheeze, pleuritic pain, weight loss and night sweats.
Say: For breathlessness, ask when it started, how much they can do, whether it comes at rest or lying flat, and how it compares with their usual. {1} For a cough, ask how long they've had it, how much they bring up, whether they've had a fever, and whether they've coughed up blood. {2} Then ask about wheeze, pain when they breathe in, weight loss and night sweats. {3}

#### Exposures and the baseline
- **Exposures.** Review smoking, vaping, work exposures, allergens and relevant infection or travel history.
- **Baseline and risks.** Ask about inhalers, exacerbations, hospitalizations, home oxygen and clot risk.
Say: Ask about smoking and vaping, what they're exposed to at work, allergens, and any infection or travel that matters. {1} Then their baseline: their inhalers, past flare-ups and hospital stays, whether they use oxygen at home, and their risk of clots. {2}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Respirology. {0} First, the vital signs and a look at the chest. {0} Then percussing, listening, and the signs elsewhere. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Respirology. {0} First, the vital signs and a look at the chest. {0} Then percussing, listening, and the signs elsewhere. {0} The basics are there to watch again if you want them. {0}
#### Vital signs, look and feel
- **General and vital signs.** Assess respiratory rate, oxygen saturation, temperature, speech, mental status and accessory muscle use.
- **Inspection and palpation.** Compare expansion, check tracheal position when indicated and look for chest asymmetry.
Say: Start with the breathing rate, the oxygen saturation and the temperature. {1} Notice how they speak, how alert they are, and whether they're using extra muscles to breathe. {1} Then watch both sides of the chest expand and look for any difference between them, and check where the trachea sits if you need to. {2}

#### Percuss and listen
- **Percussion.** Compare sides for dullness or hyperresonance.
- **Auscultation.** Compare anterior and posterior fields for reduced air entry, wheeze, crackles or bronchial breathing.
- **Associated signs.** Check for clubbing, leg edema and unilateral calf swelling when relevant.
Say: Percuss both sides and compare them: is one duller, or more hollow? {1} Listen at the front and the back, comparing sides, for quieter air entry, wheeze, crackles or bronchial breathing. {2} And when it's relevant, look for clubbing, swollen legs, and one calf more swollen than the other. {3}

## Gastroenterology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Digestive section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Gastroenterology. {0} First, the pain and the symptoms along the gut. {0} Then the liver, and the context around it all. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Gastroenterology. {0} First, the pain and the symptoms along the gut. {0} Then the liver, and the context around it all. {0} You can watch the basics again whenever you like. {0}
#### Pain and the gut
- **Pain.** Ask about location, radiation, onset and relation to meals, movement or bowel movements.
- **Upper GI symptoms.** Ask about dysphagia, reflux, vomiting, blood or coffee-ground material.
- **Bowel changes.** Ask about stool frequency, consistency, melena, rectal bleeding and nocturnal symptoms.
Say: For pain, ask where it is, where it spreads, how it started, and how it relates to meals, moving or opening their bowels. {1} Higher up, ask about trouble swallowing, reflux, vomiting, and whether they've brought up blood or something like coffee grounds. {2} Then the bowels: how often, what the stool is like, black stools, bleeding from the back passage, and symptoms at night. {3}

#### The liver and the context
- **Hepatobiliary symptoms.** Ask about jaundice, dark urine, pale stools, pruritus and abdominal swelling.
- **Context.** Review weight loss, alcohol, NSAIDs, anticoagulants, recent antibiotics, travel, surgery and family history.
Say: Ask about yellow skin or eyes, dark urine, pale stools, itching and a swollen abdomen. {1} Then the context: weight loss, alcohol, anti-inflammatory painkillers, blood thinners, recent antibiotics, travel, past surgery and family history. {2}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Gastroenterology. {0} First, the general picture, then looking and listening. {0} Then percussing and feeling, and the focused checks. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Gastroenterology. {0} First, the general picture, then looking and listening. {0} Then percussing and feeling, and the focused checks. {0} The basics are there to watch again if you want them. {0}
#### General picture, look and listen
- **General and vitals.** Check perfusion, hydration, pallor, jaundice and nutritional status.
- **Inspection and auscultation.** Look for distension, scars or hernias. Listen to bowel sounds when relevant.
Say: Start with the general picture: their circulation, how hydrated they are, whether they look pale or yellow, and how well nourished they are. {1} Then look at the abdomen for swelling, scars or hernias, and listen to the bowel sounds when it's relevant. {2}

#### Percuss, feel, and the focused checks
- **Percussion and palpation.** Assess tenderness, guarding, masses, liver and spleen, and signs of ascites as indicated.
- **Focused examination.** Check for hernias and consider a rectal examination if it will answer a clinical question, with consent and a chaperone as appropriate.
- **Systemic signs.** Assess for confusion or asterixis in suspected liver decompensation.
Say: Percuss and feel for tenderness, guarding and lumps, feel for the liver and spleen, and check for fluid in the abdomen if you need to. {1} Check for hernias, and do a rectal examination only if it will answer a question, with consent, and with a chaperone when appropriate. {2} If you think the liver may be failing, look for confusion and a flapping tremor of the hands. {3}

## Musculoskeletal
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Musculoskeletal section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Musculoskeletal. {0} First, the pain and its pattern. {0} Then what it stops them doing, and the context. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Musculoskeletal. {0} First, the pain and its pattern. {0} Then what it stops them doing, and the context. {0} You can watch the basics again whenever you like. {0}
#### The pain and its pattern
- **Pain and onset.** Ask about location, radiation, trauma, repetitive loading and onset.
- **Pattern.** Ask about morning stiffness, swelling, night pain and response to movement or rest.
- **Mechanical symptoms.** Ask about locking, giving way and loss of movement.
Say: Ask where the pain is, where it spreads, how it started, and whether there was an injury or a repeated strain. {1} Then the pattern: stiffness in the morning, swelling, pain at night, and whether moving or resting changes it. {2} Ask whether the joint locks, gives way, or has lost movement. {3}

#### Function and context
- **Function.** Ask about gait, weight bearing, work, exercise, sleep and daily activities.
- **Context.** Review fever, weight loss, psoriasis, eye or bowel symptoms, osteoporosis risks and steroid use.
Say: Ask how they walk, whether they can put weight on it, and what it does to their work, exercise, sleep and daily life. {1} Then the context: fever, weight loss, psoriasis, eye or bowel symptoms, risks for thin bones, and steroid use. {2}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Musculoskeletal. {0} First, look, feel and move. {0} Then the tests for function, and the nerves and blood supply. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Musculoskeletal. {0} First, look, feel and move. {0} Then the tests for function, and the nerves and blood supply. {0} The basics are there to watch again if you want them. {0}
#### Look, feel, move
- **Look.** Compare sides for swelling, deformity, redness, muscle wasting and gait changes.
- **Feel.** Check temperature, bony tenderness, joint-line tenderness and effusion.
- **Move.** Compare active and passive range, then assess strength and pain with resisted movement when appropriate.
Say: Look first, comparing both sides, for swelling, deformity, redness, wasted muscles, and changes in how they walk. {1} Then feel for warmth, tenderness over the bone or the joint line, and fluid in the joint. {2} Next, move it: compare what they can move themselves with what you can move for them, and test strength and pain against resistance where that's appropriate. {3}

#### Function, nerves and blood supply
- **Function and special tests.** Select maneuvers that test the suspected structure, then assess relevant adjacent joints.
- **Neurovascular assessment.** Check distal pulses, sensation and motor function, particularly after injury.
Say: Choose the tests that check the structure you suspect, then examine the neighbouring joints that matter. {1} Then check the pulses, feeling and movement further down the limb, especially after an injury. {2}

## Neurology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Neurological section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Neurology. {0} First, the time course and the symptoms. {0} Then any events, and the context. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Neurology. {0} First, the time course and the symptoms. {0} Then any events, and the context. {0} You can watch the basics again whenever you like. {0}
#### Time course and symptoms
- **Time course.** Ask about onset, last known well, progression and episodic versus persistent symptoms.
- **Motor and sensory symptoms.** Define side, distribution, weakness, numbness, pain and gait change.
- **Cranial and cognitive symptoms.** Ask about speech, swallowing, vision, headache, memory and behavior.
Say: Start with time: when it began, when they were last known to be well, how it has progressed, and whether it comes and goes or stays. {1} Then pin down the symptoms: which side, where, and whether there's weakness, numbness, pain or a change in walking. {2} Ask about speech, swallowing, vision, headache, memory and behaviour. {3}

#### Events and context
- **Events and recovery.** For loss of awareness, obtain a witness account and ask about triggers, movements and recovery.
- **Context.** Review vascular risks, trauma, infection, cancer, medications, substances and baseline function.
Say: If they lost awareness, get an account from someone who saw it, and ask what set it off, any movements, and how they recovered. {1} Then the context: risks for the blood vessels, injury, infection, cancer, medicines, substances, and how they managed before. {2}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Neurology. {0} First, the mental state and the cranial nerves. {0} Then the limbs, and how they walk. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Neurology. {0} First, the mental state and the cranial nerves. {0} Then the limbs, and how they walk. {0} The basics are there to watch again if you want them. {0}
#### Mental state and cranial nerves
- **Mental status.** Assess consciousness, orientation, attention, language and speech.
- **Cranial nerves.** Check pupils, fields, eye movements, facial strength and other functions as indicated.
Say: Start with how awake they are, whether they know where and when they are, their attention, their language and their speech. {1} Then the cranial nerves: the pupils, the visual fields, the eye movements, the strength of the face, and the rest if you need them. {2}

#### The limbs and walking
- **Motor and reflexes.** Compare bulk, tone, strength, deep tendon reflexes and plantar responses.
- **Sensation and coordination.** Map sensory loss and check finger-to-nose or heel-to-shin as appropriate.
- **Gait.** Assess stance and walking when safe. Add focused spinal, bulbar or respiratory assessment when indicated.
Say: Compare both sides for muscle bulk, tone, strength, the reflexes and the plantar responses. {1} Map out where feeling is lost, and test coordination, finger to nose or heel to shin, whichever fits. {2} Watch them stand and walk, if it's safe. {3} When it's needed, add a focused look at the spine, swallowing and speech, or breathing. {3}

## Endocrinology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Endocrine section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Endocrinology. {0} First, the symptoms. {0} Then the context around them. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Endocrinology. {0} First, the symptoms. {0} Then the context around them. {0} You can watch the basics again whenever you like. {0}
#### The symptoms
- **Metabolic symptoms.** Ask about weight and appetite change, thirst, polyuria, fatigue and heat or cold intolerance.
- **Thyroid symptoms.** Ask about palpitations, tremor, bowel changes, neck swelling and compressive symptoms.
- **Adrenal and pituitary clues.** Ask about postural dizziness, steroid exposure, headache, visual change and menstrual or sexual dysfunction.
Say: Start with the changes across the whole body: their weight and appetite, thirst, passing more urine, tiredness, and how they cope with heat or cold. {1} Then the thyroid: a racing heart, a tremor, a change in the bowels, and any swelling in the neck, including whether it presses on anything. {2} Then the clues to the adrenal glands and the pituitary: dizziness when they stand up, any steroids they've taken, headaches, changes in their vision, and changes in periods or sexual function. {3}

#### The context
- **Diabetes context.** Ask about medications, missed doses, hypoglycemia, intercurrent illness and glucose patterns.
- **Background.** Review family history, surgery, radiation, supplements and medications that affect hormone testing.
Say: If the patient has diabetes, ask how it's been going: their medicines, any missed doses, any lows, any other illness lately, and the pattern of their glucose readings. {1} Then the background: family history, past surgery and radiation, and the supplements and medicines they take, because some of them change the hormone test results. {2}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Endocrinology. {0} First, the measurements and the neck. {0} Then the signs elsewhere in the body. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Endocrinology. {0} First, the measurements and the neck. {0} Then the signs elsewhere in the body. {0} The basics are there to watch again if you want them. {0}
#### Vital signs and the thyroid
- **General and vital signs.** Measure pulse, blood pressure, weight and volume status. Check orthostatic vitals when appropriate.
- **Thyroid.** Inspect and palpate the neck for enlargement or nodules. Look for tremor and eye signs if relevant.
Say: Start with the pulse, the blood pressure and the weight, and judge how much fluid they're carrying. {1} When it fits, check the blood pressure and pulse lying and then standing. {1} Then the neck: look at it, and feel it for an enlarged gland or lumps. {2} If it's relevant, look for a tremor and look at the eyes. {2}

#### Signs elsewhere
- **Skin and muscle.** Check for pigmentation, bruising, broad striae or proximal weakness when indicated.
- **Diabetes complications.** Inspect feet for skin breakdown, check pulses and assess protective sensation.
- **Pituitary clues.** Check visual fields and assess relevant features of hormone excess or deficiency.
Say: When the story points that way, look at the skin for changes in colour, bruising or wide stretch marks, and test the strength of the muscles around the shoulders and hips. {1} In a patient with diabetes, look at the feet for broken skin, feel the pulses, and check they can feel touch. {2} And for the pituitary, check the visual fields, and look for signs of too much or too little of a hormone. {3}

## Dermatology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Skin section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Dermatology. {0} First, how it started and what it's like. {0} Then exposures, the background, and how a spot has changed. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Dermatology. {0} First, how it started and what it's like. {0} Then exposures, the background, and how a spot has changed. {0} You can watch the basics again whenever you like. {0}
#### Onset and symptoms
- **Onset and evolution.** Ask when and where the problem began and how it spread or changed.
- **Symptoms.** Ask about itch, pain, fever, drainage and involvement of eyes, mouth or genitals.
Say: Ask when and where it started, and how it has spread or changed since. {1} Ask about itch, pain, fever and anything draining from it, and whether the eyes, mouth or genitals are involved. {2}

#### Exposures, background and change
- **Exposures.** Review new medicines, skin products, work exposures, contacts, travel and sun exposure.
- **Background.** Ask about eczema, psoriasis, allergies, immunosuppression, diabetes and personal or family skin cancer.
- **Lesion change.** Ask about changing size, shape or color, bleeding or failure to heal.
Say: Ask about new medicines, anything they put on their skin, their work, contacts, travel and time in the sun. {1} Then the background: eczema, psoriasis, allergies, a weakened immune system, diabetes, and skin cancer in them or their family. {2} And for a spot, ask whether it has changed in size, shape or colour, bled, or not healed. {3}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Dermatology. {0} First, describing what you see and where it is. {0} Then feeling it, and the focused checks. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Dermatology. {0} First, describing what you see and where it is. {0} Then feeling it, and the focused checks. {0} The basics are there to watch again if you want them. {0}
#### What, and where
- **General and vital signs.** Assess systemic illness and perfusion when the presentation suggests infection or a severe reaction.
- **Morphology.** Describe primary lesions, size, shape, surface, borders and color.
- **Distribution.** Note symmetry, flexural or extensor involvement and examine other sites as indicated.
Say: If it could be an infection or a severe reaction, first check how unwell they are and how their circulation is. {1} Then describe what you see: the main lesions, their size, shape, surface, edges and colour. {2} Note where it is: whether it's symmetrical, in the bends of the joints or on the outer sides, and look elsewhere on the skin if you need to. {3}

#### Feel, and the focused checks
- **Palpation.** Assess warmth, tenderness, induration, fluctuance and blanching where relevant.
- **Focused checks.** Inspect mucosa, scalp, nails and regional nodes as indicated. Assess suspicious lesions with trained dermoscopy when available.
Say: Feel for warmth, tenderness, hardness, fluid underneath, and whether it fades when you press. {1} When it's relevant, look at the mouth and other moist linings, the scalp, the nails and the nearby lymph nodes. {2} If a lesion worries you, someone trained can look at it with dermoscopy, if it's available. {2}

## OB-GYN
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Reproductive section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: OB-GYN. {0} First, bleeding, pain and pregnancy. {0} Then the sexual history, and the context. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to OB-GYN. {0} First, bleeding, pain and pregnancy. {0} Then the sexual history, and the context. {0} You can watch the basics again whenever you like. {0}
#### Bleeding, pain and pregnancy
- **Bleeding and cycle.** Ask about the last menstrual period, cycle regularity, amount, intermenstrual or postcoital bleeding and menopausal status.
- **Pain and genital symptoms.** Ask about location, onset, discharge, ulcers, lumps and urinary symptoms.
- **Pregnancy and fertility.** Ask about pregnancy possibility, contraception, prior pregnancies, ectopic pregnancy and fertility goals when relevant.
Say: Ask when their last period was, whether the cycle is regular, how heavy it is, any bleeding between periods or after sex, and whether they've gone through menopause. {1} For pain, ask where it is and how it started, and ask about discharge, ulcers, lumps and urinary symptoms. {2} When it's relevant, ask whether they could be pregnant, about contraception, past pregnancies, any ectopic pregnancy, and their plans for having children. {3}

#### Sexual history and context
- **Sexual history.** Ask privately and respectfully about partners, practices, protection, prior STIs and symptoms as relevant.
- **Context.** Review medications, hormone treatment, surgeries and relevant cancer risks.
Say: Take the sexual history in private and with respect: partners, practices, protection, past sexually transmitted infections, and symptoms, as relevant. {1} Then the context: medicines, hormone treatment, past operations, and the cancer risks that matter. {2}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in OB-GYN. {0} First, consent, then the abdomen. {0} Then the focused examinations. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in OB-GYN. {0} First, consent, then the abdomen. {0} Then the focused examinations. {0} The basics are there to watch again if you want them. {0}
#### Consent, then the abdomen
- **Consent and privacy.** Explain the indication, obtain consent and offer a chaperone for intimate examination. Stop if the patient asks.
- **General and abdominal.** Assess vitals, perfusion and abdominal tenderness, masses or peritoneal signs.
Say: Before an intimate examination, explain why it's needed, ask for consent, and offer a chaperone. {1} If the patient asks you to stop, stop. {1} Then check the vital signs and circulation, and the abdomen for tenderness, lumps, or signs that the lining of the abdomen is inflamed. {2}

#### The focused examinations
- **Pelvic examination.** When indicated, inspect external genitalia and use speculum or bimanual assessment to answer a specific clinical question.
- **Scrotal examination.** Inspect and palpate testes, epididymides and groins as indicated. Assess position, focal tenderness, swelling or a mass.
- **Other focused checks.** Examine regional nodes or breasts when relevant to the presentation.
Say: When it's needed, look at the external genitals, and use a speculum or a two-handed examination to answer a specific question. {1} For the scrotum, look at and feel the testes, the epididymis and the groins, noting their position, any tender spot, swelling or lump. {2} And when it fits the problem, examine the nearby lymph nodes or the breasts. {3}

## Urology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Urinary section; typed up in doc 34.

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Urology. {0} First, the general picture, the fluid balance and the abdomen. {0} Then the urinary tract, and the focused and bedside checks. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Urology. {0} First, the general picture, the fluid balance and the abdomen. {0} Then the urinary tract, and the focused and bedside checks. {0} The basics are there to watch again if you want them. {0}
#### General picture, fluid and abdomen
- **General and vital signs:** overall appearance; temperature, pulse, respiratory rate, blood pressure and oxygen saturation; pallor or uremic features.
- **Volume status:** weight, mucous membranes, capillary refill, postural blood pressure, JVP, peripheral or sacral edema, and lung crackles.
- **Abdomen:** inspect for distension or scars; palpate for masses or enlarged kidneys; auscultate for renal bruits.
Say: Look at how they are overall, take the temperature, pulse, breathing rate, blood pressure and oxygen saturation, and look for pallor or signs of uremia. {1} Then judge how much fluid they're carrying: their weight, how moist their mouth is, the capillary refill, the blood pressure lying and standing, the neck veins, swelling at the legs or lower back, and crackles in the lungs. {2} Look at the abdomen for swelling or scars, feel for lumps or enlarged kidneys, and listen for a bruit over the kidneys. {3}

#### The urinary tract, focused and bedside checks
- **Renal tract:** assess costovertebral-angle tenderness; palpate and percuss the suprapubic area for bladder distension or tenderness.
- **Focused examination when indicated:** external genitalia, pelvic examination, and digital rectal or prostate examination.
- **Systemic and bedside checks:** rash or purpura, joints, neuropathy, retinopathy and vascular disease; inspect urine, dipstick, measure output, and bladder-scan if retention is suspected.
Say: Check for tenderness at the angle between the lowest rib and the spine, and feel and percuss above the pubic bone for a full or tender bladder. {1} When it's needed, examine the external genitals, do a pelvic examination, or a rectal or prostate examination. {2} Look for a rash or purpura, and check the joints, the nerves, the back of the eyes and the blood vessels. {3} At the bedside, look at the urine, dip it, measure how much they pass, and scan the bladder if you think they can't empty it. {3}

## Ophthalmology
Source: `History and Ph. Exam. specific to systems.docx` (the professor, 1 Dec), the Special senses section; typed up in doc 34.

### 1. History taking
After the basics: Now that you've seen how to take a history in general, let's look at the rotation you're on: Ophthalmology. {0} We'll go through the questions for a change in vision. {0}
On its own: In a previous rotation, we went through the basics of taking a history. {0} This time, we'll look only at what's specific to Ophthalmology. {0} We'll go through the questions for a change in vision. {0} You can watch the basics again whenever you like. {0}
#### Vision
- **Vision.** Ask about onset, one eye or both, pain, redness, flashes, floaters, field loss and double vision.
Say: Ask when it started, whether it's one eye or both, and whether there's pain or redness. {1} Then ask about flashes, floaters, any part of the vision missing, and double vision. {1}

### 2. Physical examination
After the basics: That's the exam in general. {0} Now let's see what it looks like in Ophthalmology. {0} First, the vision and the eyes themselves. {0} Then when to go further, and what to avoid. {0}
On its own: In a previous rotation, we covered the basics of the physical exam. {0} Here, we'll focus on the exam in Ophthalmology. {0} First, the vision and the eyes themselves. {0} Then when to go further, and what to avoid. {0} The basics are there to watch again if you want them. {0}
#### Examining the eyes
- **Eyes.** Measure visual acuity in each eye with correction as available. Assess pupils, fields, eye movements and external findings.
- **Focused eye examination.** Use fluorescein or fundoscopy when indicated and within skill. Avoid pressure on the eye if an open globe is suspected.
Say: Measure the vision in each eye, with their glasses or lenses if they have them. {1} Then check the pupils, the visual fields, the eye movements, and the outside of the eye. {1} When it's needed and you have the skill, use fluorescein or look at the back of the eye. {2} And if you think the eye may have been opened by an injury, don't press on it. {2}
