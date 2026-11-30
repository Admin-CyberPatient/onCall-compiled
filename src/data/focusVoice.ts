// The Focused debrief's voice (18 Nov, Samyak: "we will put more emphasis on things that they got wrong versus showing
// both things they got right and things they got wrong… the notes from the professor should read more conversationally…
// the professor would address themselves in the first person and address the student… as you… Add some positive
// reinforcements. Never say anything negative, even if they got something wrong… Always be positive about how you can
// fix this.").
//
// Same points as the Coached version, in the same order and pointing at the same rows (the hint rule still holds for
// Decision making and Management; since 19 Nov History taking, Physical exam and Treatment name exactly what was missed:
// Samyak, "we tell them what to ask, what exam they missed, or what medication they missed"). Only the words change: "I" for the professor, "you" for the learner,
// every point framed as what to do next rather than what went wrong.
// 18 Nov (Samyak: "the conversation and even the feedback… is a bit cheesy… that is not something a professor would
// say… more professional, appropriate"): rewritten in a preceptor's register: clinical terms, plain acknowledgement
// without superlatives (no "Great", "Nicely done", "Let's"), recommendations as direct statements. The six student attempts are
// written by hand here; any other patient falls back to `asFocus`, which keeps the Coached words.
import type { Feedback, Professor, ProfSkill, SkillKey } from './professor'
import type { HistoryReview } from './historyReview'

type Point = { text: string; why: string; do: string }
interface FocusSkill { read: string; next?: string; change: Point[] }
interface FocusVoice {
  visit: { opening: string; chain: Partial<Record<SkillKey, string>>; oneThing?: string }
  skills: Partial<Record<SkillKey, FocusSkill>>
}

const FOCUS: Record<string, FocusVoice> = {
  'shadi-maha': {
    visit: {
      opening: 'You did well to link Shadi’s constipation to the diltiazem she started two weeks ago. The examination, the treatment and the advice should now follow from that finding.',
      chain: {
        hx: 'You identified the diltiazem as the likely cause.',
        ex: 'Take her vital signs and examine the abdomen and rectum before ordering tests.',
        dm: 'Correct diagnosis and tests. Review one place on the differential.',
        tx: 'Replace the diltiazem with losartan.',
        mg: 'Make the medication advice specific to the diltiazem.',
        doc: 'Record the visit and your reasoning in her chart.',
      },
    },
    skills: {
      hx: {
        read: 'I appreciated that you asked about recent medication changes, because it led you to the cause. To complete the history, take a full medication history and characterise the constipation itself.',
        change: [
          { text: 'When a patient names a medicine, take the full medication history.', why: 'The dose, frequency and start date are what your plan will change, and she takes two antihypertensives.', do: 'For each medicine, ask the dose, how often she takes it and since when.' },
          { text: 'Keep the summary to what the patient told you.', why: 'She had to correct your summary. An accurate summary keeps your plan based on the symptoms she reported.', do: 'Summarise in her own terms, then ask “Have I got that right?”' },
          { text: 'Ask how the constipation started, and whether she strains.', why: 'Those two questions about the constipation itself were not asked, and they define the problem you are treating.', do: 'Ask “Did it come on suddenly or gradually?” and “Do you have to strain?”' },
        ],
        next: 'When a patient names a medicine, take the full history of it: what it is, the dose, how often, and since when.',
      },
      ex: {
        read: 'You had a clear working hypothesis early, which is useful. The examination should come before the investigations, so that your findings decide which tests you need.',
        change: [
          { text: 'Take her vital signs and examine her abdomen before ordering tests.', why: 'She is on two antihypertensives, and any change to them starts from today’s vital signs.', do: 'Start with the vital signs, then inspect, palpate, percuss and auscultate the abdomen.' },
          { text: 'Do a rectal examination.', why: 'Her symptoms point to the distal bowel, and impacted stool or a mass there is found on examination, not on tests.', do: 'Explain it to her first, and offer a chaperone.' },
        ],
      },
      dm: {
        read: 'Your working diagnosis was correct, and every test you ordered was indicated, with nothing unnecessary. I would change one diagnosis on your differential.',
        change: [
          { text: 'Give each place on the differential a supporting finding.', why: 'A UTI usually presents with dysuria, frequency, fever or suprapubic or flank pain. Shadi described hard stools and incomplete emptying, so that place would be better given to a cause that fits, or one that must be excluded at her age.', do: 'Name the finding that supports each diagnosis on your list. Where there is none, think about the most serious cause at her age.' },
        ],
      },
      mg: {
        read: 'Discharge with a review in two weeks was appropriate. The advice she leaves with would be more useful if it addressed her specific situation.',
        change: [
          { text: 'Make the medication advice specific.', why: 'She takes two antihypertensives and only one is causing this. The other keeps her blood pressure controlled.', do: 'Name the medicine you are changing, and say what will keep her blood pressure controlled.' },
          { text: 'Base the lifestyle advice on her own history.', why: 'Your fluid advice and the medication change are reasonable. She already drinks about 4 cups of water a day, so the most useful advice is in what she told you about her routine.', do: 'Consider reviewing what she told you about her diet and how active she is (History taking, questions 8 and 10), and linking each piece of advice to something she said there.' },
        ],
      },
      tx: {
        read: 'You considered her symptomatic relief. The treatment should also address the cause, which is the medicine slowing her bowel.',
        change: [
          { text: 'Replace the diltiazem with losartan 25 mg twice a day.', why: 'Her hypertension still needs treatment, so this is a substitution rather than a withdrawal. Losartan does not slow the bowel.', do: 'Stop the diltiazem and start the losartan in the same step.' },
          { text: 'Prescribe only for findings you have made.', why: 'She had no fever, no diarrhoea and no sign of infection, so the metronidazole and oral rehydration solution have no indication here. Each additional drug carries its own risk.', do: 'State the indication for each drug before you prescribe it.' },
          { text: 'Set her diet to high fibre.', why: 'She told you she does not eat enough fibre.', do: 'Set her home diet to high fibre and tell her why.' },
        ],
      },
      doc: {
        read: 'Her chart has not been completed. The history you took and the decisions you made need to be recorded for the next clinician.',
        change: [
          { text: 'Record the visit in her chart.', why: 'The next clinician who sees Shadi needs her symptoms, your findings and the medication change.', do: 'Record her complaint, the history of the diltiazem and your plan before closing the visit.' },
          { text: 'Record the reasoning behind your decisions.', why: 'Your diagnosis rested on something she told you. Once it is recorded, your reasoning can be followed and checked.', do: 'Give each decision one line that names the finding supporting it.' },
        ],
      },
    },
  },

  'muhanad-kattan': {
    visit: {
      opening: 'You diagnosed Muhanad’s streptococcal pharyngitis and chose the right antibiotic for it. The points to work on are the investigations, the discharge advice and the documentation.',
      chain: {
        hx: 'A focused history. Add the glands, onset, sick contacts and red flags.',
        ex: 'A thorough examination with the rapid strep test. Add the nose and percussion.',
        dm: 'Correct diagnosis. Each item on the differential needs a test.',
        mg: 'Reasonable advice. One more measure to add.',
        tx: 'Appropriate antibiotic and analgesia.',
        doc: 'Record your reasoning, and check one dose against your order.',
      },
      oneThing: 'Record the reason with every decision, so each choice in the chart names the finding behind it.',
    },
    skills: {
      hx: {
        read: 'You did well to ask about cough, because it helps distinguish bacterial from viral pharyngitis. The history would be complete with a few more questions, including one about red flags.',
        change: [
          { text: 'Follow up positive findings before moving on.', why: 'He mentioned swollen neck glands. Tender anterior cervical nodes are one of the criteria that make strep more likely.', do: 'Ask “Where exactly, and are they tender?” before changing topic.' },
          { text: 'Ask about onset, contacts and associated symptoms.', why: 'Four questions help distinguish bacterial from viral pharyngitis: when it started, whether anyone around him is ill, and whether he has a headache or a blocked nose.', do: 'Ask “When exactly did it start?” and “Has anyone around you been ill?”, then about headache and nasal congestion.' },
          { text: 'Screen for red flags.', why: 'A sore throat can become an airway emergency, and those features determine where he is managed.', do: 'Before you close, ask about difficulty breathing and difficulty swallowing his own saliva.' },
        ],
      },
      ex: {
        read: 'Your examination was thorough, and you performed the rapid strep test, the one special test he needed. Two additions would complete it.',
        change: [
          { text: 'Examine his nose.', why: 'The nose is part of a sore throat examination because it is where a cold, and so a viral cause, often shows.', do: 'With a sore throat, examine the ears, nose and throat together.' },
          { text: 'Add percussion.', why: 'With a high fever, the chest should be confirmed clear, and percussion was not used.', do: 'Go through inspection, palpation, percussion and auscultation in order.' },
          { text: 'Choose each examination for a reason.', why: 'Weighing him does not answer a question about his complaint.', do: 'Before each examination, state what you are looking for.' },
        ],
      },
      dm: {
        read: 'You listed strep, mononucleosis and a viral cause, which is the differential a young man with a sore throat should have. Each diagnosis on it needs a test.',
        change: [
          { text: 'Match each diagnosis to a test.', why: 'You ordered one of the three tests he needed. A rapid test can give a false negative, and one diagnosis on your list has no test addressing it.', do: 'For each diagnosis, identify the test that confirms or excludes it, and add a confirmatory test for the rapid one.' },
        ],
      },
      mg: {
        read: 'Discharge without follow-up was appropriate, and your four pieces of advice were reasonable. One more measure would help.',
        change: [
          { text: 'Add a measure that acts on the throat directly.', why: 'Fluids, rest, staying home and lozenges all help. A simple local measure would also relieve his symptoms.', do: 'Consider a measure he can repeat several times a day at home that soothes the throat itself.' },
        ],
      },
      tx: {
        read: 'You chose an appropriate antibiotic and analgesia.',
        change: [
          { text: 'Give the penicillin three times a day.', why: 'At 300 mg, penicillin V is given three times a day, not twice. Adequate dosing clears the infection and prevents complications.', do: 'Check the dose and frequency against the guide before you sign the order.' },
        ],
      },
      doc: {
        read: 'The chart has a clear history and a discharge note. It needs the reasoning behind your decisions, and one dose needs to match your order.',
        change: [
          { text: 'Make the doses in the discharge note match your orders.', why: 'The penicillin dose in the note differs from the one you ordered, and the next clinician acts on the note.', do: 'Check every dose in the note against your orders before you finish.' },
          { text: 'Record the reasoning behind your decisions.', why: 'Your diagnosis was correct. A line for each decision shows how you reached it.', do: 'Give each decision one line that names the finding that led to it.' },
          { text: 'Record each finding that supports the diagnosis.', why: 'One finding he reported is missing from your history, and your diagnosis depends on it.', do: 'Go back through his answers and record each supporting finding.' },
        ],
      },
    },
  },

  'emiliano-paris': {
    visit: {
      opening: 'You diagnosed Emiliano’s chronic sinusitis with a complete examination and the appropriate imaging. The treatment and advice should now target the sinus inflammation.',
      chain: {
        hx: 'Red flags covered in a smoker. Add the course of the cough, the nose and his breath.',
        ex: 'A complete examination, sinuses included.',
        dm: 'Correct imaging and diagnosis. Review one place on the differential.',
        tx: 'Treat the sinus inflammation with a beclomethasone nasal spray.',
        mg: 'Link the advice to his habits, and time the review to the treatment.',
        doc: 'Record your reasoning and a discharge note.',
      },
    },
    skills: {
      hx: {
        read: 'You did well to ask about haemoptysis, weight loss and breathlessness, because those are the questions that exclude serious pathology in a smoker. The history would be complete with more on how the cough has changed over time.',
        change: [
          { text: 'Ask how the cough has changed over time.', why: 'The course of a chronic cough helps distinguish an upper airway cause from a lower airway one.', do: 'Ask “Does it come and go?” and “Has it changed since it started?”' },
          { text: 'Follow up the stuffy nose, and ask about his breath.', why: 'He mentioned a blocked nose in his first answer. With bad breath, it points to the sinuses as the source of the cough.', do: 'When a cough comes with a stuffy nose, ask about the nose, the face and the breath.' },
        ],
      },
      ex: { read: 'Your examination was complete and targeted: vital signs, ears, nose, throat and chest, and the special test he needed.', change: [] },
      dm: {
        read: 'You reached chronic sinusitis with the two imaging studies that demonstrate it. One diagnosis on your differential does not fit him.',
        change: [
          { text: 'Give each place on the differential a supporting finding.', why: 'Pertussis presents with paroxysms of dry cough, often with a whoop or post-tussive vomiting, and settles over weeks. He has a productive cough with yellow sputum and nasal congestion for 4 months.', do: 'Consider the common upper airway, lower airway and gastrointestinal causes of a chronic cough, and list those with a supporting finding.' },
        ],
      },
      mg: {
        read: 'Discharge was appropriate. The advice and the timing of the review should reflect a cough of this duration.',
        change: [
          { text: 'Base the advice on his own history.', why: 'Adequate fluids and adherence to treatment are reasonable. Cleaning surfaces and CBT do not address what keeps his sinuses inflamed, and something he told you about his habits does.', do: 'Consider reviewing what he told you about smoking and vaping (History taking, questions 16 and 20), and what you would ask him to change.' },
          { text: 'Time the review to the treatment.', why: 'Sinus treatment takes time to work, and a review before then cannot show whether it has.', do: 'Book the review for when the treatment should have taken effect.' },
        ],
      },
      tx: {
        read: 'You considered his symptomatic relief. The treatment should target the inflammation in his sinuses.',
        change: [
          { text: 'Prescribe a beclomethasone nasal spray twice a day.', why: 'Four months of sinus symptoms reflects chronic inflammation, which is best treated locally with an intranasal steroid.', do: 'Tell him it takes a week or two to work.' },
          { text: 'Reserve antibiotics for a finding that needs one.', why: 'With no fever and no sign of acute infection, the amoxicillin adds side effects and resistance without benefit.', do: 'Before you prescribe an antibiotic, state which finding it is treating.' },
          { text: 'Prescribe for the problems he reported.', why: 'He reported no pain and has no fever, so the ibuprofen has no indication. Each additional drug carries its own risk.', do: 'State the indication for each drug.' },
        ],
      },
      doc: {
        read: 'The chart records his complaint and the findings your diagnosis rests on. It needs your reasoning and a discharge note.',
        change: [
          { text: 'Write a discharge note.', why: 'It tells the next clinician what you found, what you prescribed and when he is due back.', do: 'Record the diagnosis, the treatment, the follow-up and the reasons to return sooner.' },
          { text: 'Record the reasoning behind your decisions.', why: 'Your diagnosis was correct. A line for each decision shows how you reached it.', do: 'Give each decision one line that names the supporting finding.' },
          { text: 'Record the relevant negatives.', why: 'You asked the questions that exclude serious pathology. Once recorded, they save the next clinician asking again.', do: 'Add those answers to your history.' },
        ],
      },
    },
  },

  'melissa-moore': {
    visit: {
      opening: 'You recognised Melissa’s migraine from a well-taken history. The next steps are to exclude a secondary cause for a sudden-onset headache, and to address how often the attacks occur.',
      chain: {
        hx: 'A clear migraine history. Add the red-flag questions, triggers and aura.',
        ex: 'A partial neurological examination. Complete it, and examine the nose, chest and abdomen.',
        dm: 'An appropriate differential and the correct diagnosis.',
        tx: 'Appropriate analgesia. Add propranolol and domperidone.',
        mg: 'Discharge with review. Add advice for between attacks.',
        doc: 'Record your reasoning, and state the diagnosis in the discharge note.',
      },
    },
    skills: {
      hx: {
        read: 'You elicited the defining features of migraine: unilateral, throbbing, with nausea and photophobia. Because she described a sudden onset, the history also needs the questions that exclude a secondary cause.',
        change: [
          { text: 'Follow up a sudden-onset headache.', why: 'A sudden headache can be diagnosed as migraine only once haemorrhage and infection have been excluded.', do: 'Ask “Is this the worst headache you’ve ever had?”, then about neck stiffness, fever, changes in vision and weakness.' },
          { text: 'Ask about triggers and what precedes the attack.', why: 'Both support the diagnosis and point to what she can modify at home.', do: 'Ask whether stress, noise or smells make it worse, and “Do you get any warning before it starts?”' },
          { text: 'Ask one question at a time.', why: 'She answered only part of your combined questions, so some of what you asked went unanswered.', do: 'Ask one question, wait for the answer, then ask the next.' },
        ],
      },
      ex: {
        read: 'Everything you examined was relevant, and you did well to check for neck stiffness. For a headache, the neurological examination is central, and it needs to be complete.',
        change: [
          { text: 'Complete the neurological examination.', why: 'You can diagnose migraine and discharge her only after a complete, normal neurological examination. 24 of the 29 tests were not done.', do: 'Work through it in order: cranial nerves, power, tone, reflexes, sensation, coordination and gait.' },
          { text: 'Examine her nose, chest and abdomen.', why: 'Her nose, deep palpation, percussion and auscultation were not done, and a complete examination identifies causes of headache outside the head.', do: 'Finish the basic examination even when the problem seems to be in the head.' },
        ],
      },
      dm: { read: 'You diagnosed migraine and kept cluster and tension-type headache on your differential, which are the three that fit her presentation.', change: [] },
      mg: {
        read: 'Discharge with a review in two weeks was appropriate. She would benefit from more advice to take home.',
        change: [
          { text: 'Give advice for managing migraine between attacks.', why: 'Safety-net advice is appropriate. Frequent migraine is largely managed at home, and four more pieces of advice would help her.', do: 'Consider reviewing what she told you about her period and about alcohol (History taking, questions 21 and 23) for possible triggers, then what she could add to her routine and what support would help.' },
        ],
      },
      tx: {
        read: 'You chose suitable analgesia. The frequency of her migraines and the associated nausea also need treating.',
        change: [
          { text: 'Start propranolol 20 mg twice a day.', why: 'At 3 or 4 attacks a month and increasing, she needs treatment that reduces the attacks as well as relief during them.', do: 'Tell her it is taken daily to prevent attacks, and takes some weeks to work.' },
          { text: 'Add domperidone 10 mg as needed for the nausea.', why: 'Her nausea occurs with every attack and can reduce the absorption of oral analgesia.', do: 'Treat each symptom she reports, the nausea as well as the pain.' },
          { text: 'Give a clear analgesic plan.', why: 'Two as-needed analgesics with no order of use make overuse more likely, which can lead to medication-overuse headache.', do: 'Choose one, state the maximum daily dose, and limit it to a few days a week.' },
        ],
      },
      doc: {
        read: 'The chart records her history in full. It needs the reasoning behind your decisions, and the discharge note needs to state the diagnosis.',
        change: [
          { text: 'Record the reasoning behind your decisions.', why: 'Your diagnosis was correct. A line for each decision shows why this is migraine and not a secondary headache.', do: 'Give each decision one line that names the supporting finding.' },
          { text: 'State the diagnosis and return precautions in the discharge note.', why: 'They are the first things the next clinician reads, and they tell the patient when to come back.', do: 'Check that the note names the diagnosis and the reasons to return sooner.' },
        ],
      },
    },
  },

  'adha-hunt': {
    visit: {
      opening: 'You took a months-long history of abdominal pain to a biopsy-confirmed diagnosis, and each investigation had a clear reason.',
      chain: {},
    },
    skills: {
      hx: {
        read: 'Your history was thorough and well organised: site, duration, bowel habit, and the features that make gastroenteritis unlikely. One point on technique.',
        change: [
          { text: 'Ask about weight loss as a separate question.', why: 'She answered both parts of your combined question this time. With a less forthcoming patient, weight loss, a red flag, is the part most likely to be missed.', do: 'Ask “Have you lost any weight without trying?” on its own.' },
        ],
      },
      ex: { read: 'Your examination was complete and targeted: vital signs, a full abdominal examination including liver and spleen, a rectal examination and the inguinal lymph nodes.', change: [] },
      dm: { read: 'You kept three causes open, chose tests that could distinguish them, and let the colonoscopy and biopsy decide.', change: [] },
      mg: { read: 'Discharge with a review in a month was appropriate.', change: [] },
      tx: { read: 'You prescribed both medicines she needed, and nothing unnecessary.', change: [] },
      doc: { read: 'The chart reads as a clear line of reasoning: her history, the results that narrowed the differential, and the biopsy that confirmed it.', change: [] },
    },
  },

  'peter-white': {
    visit: {
      opening: 'You recognised Peter’s cluster headache from a well-taken history. The next steps are to address how often the attacks occur, and to document how the dangerous causes were excluded.',
      chain: {
        hx: 'A clear cluster headache history. Ask how long each attack lasts.',
        ex: 'A good eye and neck examination. Add Brudzinski’s and Kernig’s signs, the plantar reflexes and percussion.',
        dm: 'Correct diagnosis. Review one place on the differential.',
        tx: 'Appropriate acute treatment. Add verapamil to prevent the attacks.',
        mg: 'Discharge with review and smoking advice. Add more advice.',
        doc: 'A clear history. Record how the dangerous causes were excluded.',
      },
    },
    skills: {
      hx: {
        read: 'You elicited the defining features: unilateral, retro-orbital, with a red, watering eye, at night. Asking whether it was the worst headache of his life also screened for a haemorrhage.',
        change: [
          { text: 'Ask how long each attack lasts.', why: 'Attack length distinguishes the headaches on your differential: cluster attacks last minutes to a few hours, a migraine lasts hours to days.', do: 'Ask “When it comes on, how long does it last?”' },
          { text: 'Summarise the history before examining.', why: 'A summary shows you what is missing and lets the patient correct you.', do: 'Summarise in two sentences and ask “Have I got that right?”' },
        ],
      },
      ex: {
        read: 'Your eye examination was thorough, and you did well to check for neck stiffness. The meningeal and neurological examinations need completing before discharge.',
        change: [
          { text: 'Test Brudzinski’s and Kernig’s signs.', why: 'With a new, severe headache, neck stiffness, Brudzinski’s and Kernig’s signs together exclude meningitis before discharge.', do: 'Do them as a set, with the patient supine.' },
          { text: 'Check the plantar reflexes, and percuss.', why: 'You can call a neurological examination normal only when it is complete, and the plantar response is part of it.', do: 'Finish the reflexes with the plantar response, and complete inspection, palpation, percussion and auscultation.' },
        ],
      },
      dm: {
        read: 'You diagnosed cluster headache from the right features and kept migraine on your differential. One diagnosis on your differential does not fit his age.',
        change: [
          { text: 'Fit the differential to the patient’s age.', why: 'Temporal arteritis occurs in patients over 50. With a new, severe headache in a 37-year-old, that place should go to a cause that must be excluded.', do: 'Consider the most dangerous cause of a new unilateral headache at his age, and listing it.' },
        ],
      },
      mg: {
        read: 'Discharge with a review in two weeks was appropriate, as was the smoking cessation advice. He would benefit from more advice.',
        change: [
          { text: 'Base the advice on what he told you.', why: 'Safety-net advice is appropriate. He told you what makes the attacks worse, and he can act on that immediately.', do: 'Consider reviewing what he told you makes the attacks worse (History taking, question 14), then what he could add to his routine and how he could identify his triggers.' },
        ],
      },
      tx: {
        read: 'You treated the acute attack correctly. Because the attacks occur nightly, he also needs preventive treatment.',
        change: [
          { text: 'Start verapamil 240 mg twice a day.', why: 'He is having an attack every night, so prevention matters as much as treating each attack.', do: 'Start it alongside the acute treatment, as a daily preventive.' },
          { text: 'Leave out treatments he has already tried.', why: 'He told you simple analgesics have not helped, and fewer analgesics lowers the risk of overuse. The acetaminophen can be omitted.', do: 'Prescribe what treats the attack, and state why for each drug.' },
        ],
      },
      doc: {
        read: 'The chart records his history well and gives a reason for most decisions. It needs a line on how a dangerous headache was excluded, and the reasons to return sooner.',
        change: [
          { text: 'Record why this is not a dangerous headache.', why: 'Your findings and his history justify discharge. Once they are recorded, the next clinician can see what you checked.', do: 'Add one line from your own findings: “No neck stiffness, pupils and coordination normal, not the worst headache of his life.”' },
          { text: 'Record the plan for prevention.', why: 'The chart then shows the plan for the acute attack and for prevention, so the clinician reviewing him in 2 weeks knows what to assess.', do: 'Write one line for acute treatment and one for prevention.' },
          { text: 'Add return precautions to the discharge note.', why: 'He is going home with a severe headache, and the note tells him and the next clinician which changes cannot wait for the follow-up.', do: 'Add one line on the reasons to return before then.' },
        ],
      },
    },
  },
}

/** The Documentation notes the app adds for a chart box none of his points covers (CoachedDoc), in this voice:
 *  [partly done, not written]. */
export const FOCUS_ITEM_GAP: Record<string, [string, string]> = {
  cc: ['Complete the presenting complaint and its history.', 'Record the presenting complaint and its history.'],
  bg: ['Add the background relevant to the complaint.', 'Record the background relevant to the complaint.'],
  hyp: ['Complete your hypotheses.', 'Record your hypotheses.'],
  exam: ['State what each examination finding shows.', 'Record your examination findings, and whether emergent care is needed.'],
  ddx: ['Give a reason for every item on your differential.', 'Record the reasoning for your differential.'],
  lab: ['State what each result supports or excludes.', 'Record what your results support or exclude.'],
  fdx: ['Complete the reasoning for your working diagnosis.', 'Record the reasoning for your working diagnosis.'],
  mgmt: ['Complete the reasoning for your management plan.', 'Record the reasoning for your management plan.'],
  tx: ['Complete the reasoning for your treatment.', 'Record the reasoning for your treatment.'],
  dis: ['Complete the discharge note.', 'Write a discharge note.'],
}

/** The line under a point the score didn't mark down. */
export const FOCUS_UNSCORED = 'This did not affect your score, but it is what I would do.'

function skillIn<At>(f: Feedback<At>, v: FocusSkill | undefined): Feedback<At> {
  if (!v) return f
  return {
    ...f,
    read: v.read,
    next: v.next ?? f.next,
    // Same points, same order, same rows; only the words. A point this file doesn't cover keeps the Coached words.
    change: f.change.map((c, i) => (v.change[i] ? { ...c, ...v.change[i] } : c)),
  }
}

/** The Coached professor, in the Focused voice. */
export function focusProfessor(id: string, p: Professor): Professor {
  const v = FOCUS[id]
  if (!v) return p
  const skills = Object.fromEntries(Object.entries(p.skills).map(([k, f]) => [k, f ? skillIn(f as ProfSkill, v.skills[k as SkillKey]) : f])) as Professor['skills']
  return {
    visit: {
      ...p.visit,
      opening: v.visit.opening,
      oneThing: v.visit.oneThing ?? p.visit.oneThing,
      chain: p.visit.chain.map((c) => ({ ...c, text: v.visit.chain[c.skill] ?? c.text })),
    },
    skills,
  }
}

/** History's notes (they live on the conversation review, not the professor). */
export function focusHistory(id: string, coach: HistoryReview['coach']): HistoryReview['coach'] {
  return skillIn(coach, FOCUS[id]?.skills.hx)
}

/** The Focused Whole visit opening for a patient (the walkthrough's recorded voice is matched by it, data/profAudio.ts). */
export const focusOpening = (id: string): string | undefined => FOCUS[id]?.visit.opening
