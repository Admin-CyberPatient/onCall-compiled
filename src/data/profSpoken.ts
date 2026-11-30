import { PROFESSOR } from './professorLook'
// What the professor says out loud in the Focused walkthrough (18 Nov, Samyak: "the professor should be converting
// what's written on the page into a conversational format and say that. It doesn't have to say word by word what's on
// the screen, because then this is no different from a text reader… you don't need to visually show it").
//
// The page keeps the written feedback (headline, why, what to do); this is the same content said the way a preceptor
// would say it across the desk: plain words, contractions, one idea at a time. Same points, same hints (the hint rule
// still holds: nothing here names an answer the page doesn't), same register (no superlatives, no narrative).
//
// Keyed by the start of the on-screen text it goes with: a point by its "why", a read or opening by its own text.
// Anything without a line here falls back to the written words (ProfWalk.tsx). In production these lines would be
// generated alongside the written feedback (docs/current/11_Backend_Handoff.md).

const SPOKEN: [string, string][] = [
  // ── Shadi Maha ──
  ['You did well to link Shadi’s constipation', 'You did well to connect Shadi’s constipation to the diltiazem she started two weeks ago. I’d like the rest of your plan, the examination, the treatment and the advice, to build on that finding.'],
  ['I appreciated that you asked about recent medication changes', 'I appreciated that you asked about recent medication changes, because it led you to the cause. To round the history out, I’d want the full detail on her medicines, and a bit more about the constipation itself.'],
  ['The dose, frequency and start date', 'When she mentioned her blood pressure medicines, I’d have asked for the details: the dose, how often she takes each one, and when she started it. She’s on two antihypertensives, and those details are what your plan will change.'],
  ['She had to correct your summary.', 'When you summarised, she had to correct you. Try summarising in her own words and then checking, something like “Have I got that right?” It keeps your plan based on what she told you.'],
  ['Those two questions about the constipation itself', 'I’d add two questions about the constipation itself: how it started, and whether she has to strain. Those define the problem you’re treating, so ask “Did it come on suddenly or gradually?” and “Do you have to strain?” before moving on.'],
  ['You had a clear working hypothesis early', 'You had a clear idea of the cause early on, which helps. I’d still examine her before ordering tests, so that what you find decides which tests you need.'],
  ['She is on two antihypertensives, and any change', 'Start with her vital signs, then examine her abdomen: look, feel, tap and listen. If you’re going to change her blood pressure treatment, you need today’s numbers as your baseline.'],
  ['Her symptoms point to the distal bowel', 'She also needed a rectal examination. Her symptoms point low in the bowel, and impacted stool or a mass there is something you find by examining, not from a test. Explain it to her first, and offer a chaperone.'],
  ['Your working diagnosis was correct, and every test', 'Your working diagnosis was right, and every test you ordered was indicated. There’s one place on your differential I’d use differently.'],
  ['A UTI usually presents with dysuria', 'A UTI on the list doesn’t fit here. You’d expect burning, frequency, fever or flank pain, and she described hard stools and not emptying fully. I’d give that place to a cause that fits, or to one you need to exclude at her age. A good habit is to name the finding behind each diagnosis you list.'],
  ['Discharge with a review in two weeks was appropriate. The advice she leaves with', 'Sending her home with a review in two weeks was the right call. The advice would be more useful if it spoke to her situation specifically.'],
  ['She takes two antihypertensives and only one is causing this.', 'Be specific about the medicines. Only one of her two blood pressure medicines is causing this, and the other is keeping her pressure controlled. Tell her which one you’re changing, and what will keep her blood pressure covered.'],
  ['Your fluid advice and the medication change are reasonable.', 'Your fluid advice was reasonable, but she already drinks about four cups of water a day. The more useful advice is in what she told you about her routine. Have a look back at what she told you about her diet and how active she is, in your history, and tie each piece of advice to something she said.'],
  ['You considered her symptomatic relief.', 'You thought about her symptom relief. The treatment also needs to deal with the cause, the medicine that’s slowing her bowel.'],
  ['Her hypertension still needs treatment, so this is a substitution', 'Replace the diltiazem with losartan, 25 milligrams twice a day. Her blood pressure still needs treating, so she needs a replacement, and losartan doesn’t slow the bowel. Stop one and start the other in the same step.'],
  ['She had no fever, no diarrhoea and no sign of infection', 'The metronidazole and the rehydration solution don’t have an indication here. She had no fever, no diarrhoea and no sign of infection, and every extra drug carries its own risk. Before you prescribe something, be clear with yourself what it’s for.'],
  ['She told you she does not eat enough fibre.', 'She told you she doesn’t eat enough fibre, so set her diet at home to high fibre, and tell her why.'],
  ['Her chart has not been completed.', 'Her chart wasn’t completed. The history you took and the decisions you made need to be written down for whoever sees her next.'],
  ['The next clinician who sees Shadi needs', 'The next clinician needs her symptoms, your findings and the medication change. Before you close a visit, get her complaint, the diltiazem history and your plan into the chart.'],
  ['Your diagnosis rested on something she told you.', 'Your diagnosis rested on something she told you, so write that reasoning down. One line per decision, naming the finding behind it, means someone else can follow and check your thinking.'],

  // ── Muhanad Kattan ──
  ['You diagnosed Muhanad’s streptococcal pharyngitis', 'You diagnosed Muhanad’s strep throat and chose the right antibiotic for it. I’d like to go over the investigations, the discharge advice and the documentation.'],
  ['You did well to ask about cough', 'Asking about cough was right, because it helps separate a bacterial sore throat from a viral one. A few more questions would complete the history, including one about red flags.'],
  ['He mentioned swollen neck glands.', 'When he mentioned swollen glands in his neck, I’d follow that up straight away and ask where they are and whether they’re tender. Tender nodes at the front of the neck are one of the features that make strep more likely.'],
  ['Four questions help distinguish', 'A few more questions help tell bacterial from viral: when it started, whether anyone around him has been ill, and whether he has a headache or a blocked nose. I’d ask all four.'],
  ['A sore throat can become an airway emergency', 'Before you close, screen for red flags. A sore throat can occasionally become an airway problem, and that changes where he’s managed. Ask whether he has any trouble breathing, or swallowing his own saliva.'],
  ['Your examination was thorough, and you performed the rapid strep test', 'Your examination was thorough, and you did the rapid strep test, the one special test he needed. Two additions would make it complete.'],
  ['The nose is part of a sore throat examination', 'I’d also look in his nose. It’s part of a sore throat exam, because it’s where a cold, and so a viral cause, often shows. Examine the ears, nose and throat together.'],
  ['With a high fever, the chest should be confirmed clear, and percussion', 'With a fever that high, you want to confirm the chest is clear, so add percussion. Go through inspection, palpation, percussion and auscultation in order.'],
  ['Weighing him does not answer a question', 'Weighing him doesn’t tell you anything about his sore throat. Before each part of the exam, it helps to say what you’re looking for.'],
  ['You listed strep, mononucleosis and a viral cause', 'Strep, mono and a viral cause is a sensible differential for a young man with a sore throat. Each of those needs a test behind it.'],
  ['You ordered one of the three tests he needed.', 'You ordered one of the three tests he needed. A rapid test can miss strep, and one diagnosis on your list has no test answering it at all. For each diagnosis, ask which test confirms or rules it out, and back the rapid test up with a confirmatory one.'],
  ['Discharge without follow-up was appropriate, and your four pieces', 'Sending him home without follow-up was appropriate, and all four pieces of advice were reasonable. I’d add one more.'],
  ['Fluids, rest, staying home and lozenges all help. A simple local', 'Fluids, rest, staying home and lozenges all help. I’d add something simple he can do several times a day at home that soothes the throat itself.'],
  ['You chose an appropriate antibiotic and analgesia.', 'Your choice of antibiotic and pain relief was appropriate.'],
  ['At 300 mg, penicillin V is given three times a day', 'At 300 milligrams, penicillin V is given three times a day, not twice. The right frequency clears the infection and prevents complications, so check the dose and frequency before you sign any antibiotic order.'],
  ['The chart has a clear history and a discharge note. It needs the reasoning', 'The chart has a clear history and a discharge note. It’s missing the reasoning behind your decisions, and one dose doesn’t match what you ordered.'],
  ['The penicillin dose in the note differs', 'The penicillin dose in your discharge note is different from the one you ordered, and the next clinician will act on the note. Check every dose in the note against your orders before you finish.'],
  ['Your diagnosis was correct. A line for each decision shows how you reached it.', 'Your diagnosis was right, so show how you got there: one line per decision, naming the finding that led to it.'],
  ['One finding he reported is missing from your history', 'One thing he told you, which your diagnosis depends on, didn’t make it into your history. Go back through his answers and record each supporting finding.'],

  // ── Emiliano Paris ──
  ['You diagnosed Emiliano’s chronic sinusitis', 'You diagnosed Emiliano’s chronic sinusitis with a complete examination and the right imaging. Now I’d like the treatment and the advice to target the inflammation in his sinuses.'],
  ['You did well to ask about haemoptysis', 'You did well to ask about coughing up blood, weight loss and breathlessness. In a smoker, those are the questions that exclude something serious. I’d add more on how the cough has changed over time.'],
  ['The course of a chronic cough helps distinguish', 'How a chronic cough has behaved over time helps you tell an upper airway cause from a lower one. Ask whether it comes and goes, and whether it’s changed since it started.'],
  ['He mentioned a blocked nose in his first answer.', 'He mentioned a stuffy nose in his first answer. I’d follow that up and ask about his breath, because a blocked nose with bad breath points to the sinuses, which is where this cough is coming from.'],
  ['Your examination was complete and targeted: vital signs, ears', 'Your examination was complete and targeted: vital signs, ears, nose, throat and chest, plus the special test he needed. Nothing to change there.'],
  ['You reached chronic sinusitis with the two imaging studies', 'You reached the diagnosis with the two imaging studies that show it. One diagnosis on your differential doesn’t fit him.'],
  ['Pertussis presents with paroxysms', 'Pertussis doesn’t fit his picture. It causes bouts of dry cough, often with a whoop, and settles over weeks. He’s had a productive cough with yellow sputum and a blocked nose for four months. Think through the common upper airway, lower airway and reflux causes of a chronic cough, and keep the ones with a finding behind them.'],
  ['Discharge was appropriate. The advice and the timing', 'Sending him home was appropriate. The advice and the timing of his review should reflect a cough that’s been going on for four months.'],
  ['Adequate fluids and adherence to treatment are reasonable.', 'Fluids and taking his treatment as prescribed are reasonable. Cleaning surfaces and CBT don’t address what keeps his sinuses inflamed, but something he told you about his habits does. Look back at what he told you about smoking and vaping, in your history, and think about what you’d ask him to change.'],
  ['Sinus treatment takes time to work', 'Sinus treatment takes time to work, so a review before then can’t tell you whether it has. Book the review for when the treatment should have taken effect.'],
  ['You considered his symptomatic relief.', 'You thought about his symptom relief. The treatment should go after the inflammation in his sinuses.'],
  ['Four months of sinus symptoms reflects chronic inflammation', 'Four months of sinus symptoms means chronic inflammation, and that’s best treated locally. He needed a beclomethasone nasal spray, twice a day. Tell him it takes a week or two to work.'],
  ['With no fever and no sign of acute infection, the amoxicillin', 'Without a fever or any sign of acute infection, the amoxicillin adds side effects and resistance without a benefit. Before prescribing an antibiotic, name the finding it’s treating.'],
  ['He reported no pain and has no fever, so the ibuprofen', 'He reported no pain and has no fever, so the ibuprofen doesn’t have an indication. Every extra drug carries its own risk, so give each one a reason.'],
  ['The chart records his complaint and the findings your diagnosis rests on.', 'The chart records his complaint and the findings your diagnosis rests on. It still needs your reasoning and a discharge note.'],
  ['It tells the next clinician what you found, what you prescribed', 'Write a discharge note. It tells the next clinician what you found, what you prescribed and when he’s due back. Include the reasons he should come back sooner, too.'],
  ['You asked the questions that exclude serious pathology. Once recorded', 'You asked the right questions to exclude something serious, so write the answers down. It saves the next clinician asking again.'],

  // ── Melissa Moore ──
  ['You recognised Melissa’s migraine', 'You recognised Melissa’s migraine from a well-taken history. She described a sudden onset, so a secondary cause still has to be excluded, and the attacks are frequent enough to need treatment of their own.'],
  ['You elicited the defining features of migraine', 'You drew out the features that make this migraine: one-sided, throbbing, with nausea and sensitivity to light. Because she described a sudden onset, the history also needs the questions that exclude a secondary cause.'],
  ['A sudden headache can be diagnosed as migraine only once', 'With a sudden headache, you can only call it migraine once you’ve excluded a bleed and an infection. Ask whether it’s the worst headache she’s ever had, then about neck stiffness, fever, changes in her vision and weakness.'],
  ['Both support the diagnosis and point to what she can modify', 'Ask whether stress, noise or smells bring the attacks on, and whether she gets any warning before one starts. Both support the diagnosis, and they show her what she can change at home.'],
  ['She answered only part of your combined questions', 'A few of your questions were combined, and she only answered part of them. Ask one at a time, and wait for the answer before the next.'],
  ['Everything you examined was relevant, and you did well to check for neck stiffness.', 'Everything you examined was relevant, and you were right to check for neck stiffness. With a headache, the neurological examination matters most, and it needs to be complete.'],
  ['You can diagnose migraine and discharge her only after', 'You can only call this migraine and send her home after a complete, normal neurological exam, and most of it wasn’t done. Work through it in order: cranial nerves, power, tone, reflexes, sensation, coordination and gait.'],
  ['Her nose, deep palpation, percussion and auscultation were not done', 'Her nose, chest and abdomen weren’t examined either. A complete exam can turn up causes of headache outside the head, so finish the basic examination even when the problem seems to be in the head.'],
  ['You diagnosed migraine and kept cluster', 'You diagnosed migraine and kept cluster and tension-type headache on your list. Those are the three that fit her presentation, so nothing to change there.'],
  ['Discharge with a review in two weeks was appropriate. She would benefit', 'Sending her home with a review in two weeks was appropriate. She’d benefit from more advice to take with her.'],
  ['Safety-net advice is appropriate. Frequent migraine', 'Your safety-net advice was appropriate. Frequent migraine is mostly managed at home, so she needs more to work with. Look at what she told you about her period and about alcohol, in your history, for possible triggers, then think about what she could add to her routine and what support would help.'],
  ['You chose suitable analgesia. The frequency', 'You chose suitable pain relief. The frequency of the attacks, and the nausea that comes with them, also need treating.'],
  ['At 3 or 4 attacks a month and increasing', 'She’s having three or four attacks a month, and it’s increasing. At that point she needs treatment to cut the number of attacks as well as relief during them. She needed propranolol, 20 milligrams twice a day, taken daily to prevent them.'],
  ['Her nausea occurs with every attack', 'Her nausea comes with every attack, and it can stop oral pain relief being absorbed properly. Add domperidone, 10 milligrams as needed.'],
  ['Two as-needed analgesics with no order of use', 'Two as-needed painkillers with no order of use makes overuse more likely, and that can lead to medication-overuse headache. Pick one, give her the maximum daily dose, and limit it to a few days a week.'],
  ['The chart records her history in full.', 'Her history is recorded in full. The chart needs the reasoning behind your decisions, and the discharge note should state the diagnosis.'],
  ['Your diagnosis was correct. A line for each decision shows why this is migraine', 'Your diagnosis was right. A line for each decision would show why this is migraine and not a secondary headache.'],
  ['They are the first things the next clinician reads', 'The diagnosis and the reasons to come back are the first things the next clinician reads, and they tell her when to return. Make sure the note has both.'],

  // ── Adha Hunt ──
  ['You took a months-long history', 'You took months of abdominal pain all the way to a biopsy-confirmed diagnosis, and each investigation had a clear reason behind it.'],
  ['Your history was thorough and well organised', 'Your history was thorough and well organised: where the pain is, how long it’s been going on, her bowel habit, and the features that make gastroenteritis unlikely. I have one point on technique.'],
  ['She answered both parts of your combined question this time.', 'You asked about weight loss as part of a combined question. She answered both parts this time, but a less forthcoming patient might not, and weight loss is the red flag you’d miss. I’d ask it on its own.'],
  ['Your examination was complete and targeted: vital signs, a full abdominal', 'Your examination was complete and well targeted: vital signs, a full abdominal exam including the liver and spleen, a rectal exam and the inguinal nodes.'],
  ['You kept three causes open', 'You kept three causes open, chose tests that could separate them, and let the colonoscopy and biopsy decide.'],
  ['Discharge with a review in a month was appropriate.', 'Sending her home with a review in a month was appropriate.'],
  ['You prescribed both medicines she needed', 'You prescribed both medicines she needed, and nothing unnecessary.'],
  ['The chart reads as a clear line of reasoning', 'Your chart reads as a clear line of reasoning: her history, the results that narrowed the differential, and the biopsy that confirmed it.'],

  // ── Peter White ──
  ['You recognised Peter’s cluster headache', 'You recognised Peter’s cluster headache from a well-taken history. The next steps are to deal with how often the attacks are happening, and to document how you excluded the dangerous causes.'],
  ['You elicited the defining features: unilateral, retro-orbital', 'You drew out the features of a cluster headache: one-sided, behind the eye, with a red, watering eye, at night. You also asked whether it was the worst headache of his life, which screens for a bleed.'],
  ['Attack length distinguishes the headaches', 'I’d also ask how long each attack lasts, because the length separates the headaches on your list. Cluster attacks last minutes to a few hours; a migraine lasts hours to days. Ask him, “When it comes on, how long does it last?”'],
  ['A summary shows you what is missing', 'Before you examine, summarise the history back to him in a couple of sentences and check you’ve got it right. It shows you what’s missing, and gives him the chance to correct you.'],
  ['Your eye examination was thorough, and you did well to check for neck stiffness.', 'Your eye examination was thorough, and checking for neck stiffness was right. Before he goes home, the meningeal and neurological examinations need finishing.'],
  ['With a new, severe headache, neck stiffness, Brudzinski', 'With a new, severe headache, neck stiffness on its own isn’t enough to exclude meningitis. Test Brudzinski’s and Kernig’s signs as well, as a set, with him lying down.'],
  ['You can call a neurological examination normal only when', 'You can only call the neurological exam normal if it’s complete. Check his plantar reflexes, and finish the inspection, palpation, percussion and auscultation.'],
  ['You diagnosed cluster headache from the right features', 'You diagnosed cluster headache from the right features and kept migraine on your list. One diagnosis on your list doesn’t fit his age.'],
  ['Temporal arteritis occurs in patients over 50.', 'Temporal arteritis is a condition of people over fifty, and Peter is 37. With a new, severe headache at his age, I’d use that place for the dangerous cause you need to exclude.'],
  ['Discharge with a review in two weeks was appropriate, as was the smoking', 'Sending him home with a review in two weeks was appropriate, and so was the advice to stop smoking. He’d benefit from more.'],
  ['Safety-net advice is appropriate. He told you what makes the attacks worse', 'Your safety-net advice was good. He also told you what makes his attacks worse, and he can act on that straight away. Look back at that part of your history, then think about what he could add to his routine and how he could track his triggers.'],
  ['You treated the acute attack correctly.', 'You treated the acute attack correctly. But he’s having attacks every night, so he needs preventive treatment as well.'],
  ['He is having an attack every night, so prevention matters', 'With an attack every night, preventing them matters as much as treating each one. He needed verapamil, 240 milligrams twice a day, alongside the treatment for each attack.'],
  ['He told you simple analgesics have not helped', 'He told you simple painkillers haven’t helped, so the acetaminophen can come off. Fewer painkillers also means less risk of overuse.'],
  ['The chart records his history well and gives a reason for most decisions.', 'Your chart records his history well and gives a reason for most decisions. It needs a line on how you excluded a dangerous headache, and the reasons for him to come back sooner.'],
  ['Your findings and his history justify discharge.', 'Your findings and his history do justify sending him home, so write that down. Something like: no neck stiffness, pupils and coordination normal, not the worst headache of his life. Then the next clinician can see what you checked.'],
  ['The chart then shows the plan for the acute attack and for prevention', 'Add a line for the preventive plan alongside the acute one, so whoever reviews him in two weeks knows what to assess.'],
  ['He is going home with a severe headache, and the note tells', 'He’s going home with a severe headache, so add a line on what should bring him back before the follow-up.'],

  // ── The Documentation notes the app adds for a chart box no point covers (focusVoice.ts FOCUS_ITEM_GAP), any patient ──
  ['Complete the presenting complaint and its history.', 'In the chart, finish the presenting complaint and its history, so the next clinician has the whole picture without asking again.'],
  ['Record the presenting complaint and its history.', 'The chart needs the presenting complaint and its history. It’s the first thing the next clinician reads.'],
  ['Add the background relevant to the complaint.', 'For the chart, also add the background that changes how you read the complaint: how it behaves, what makes it worse, and whether anything like it has happened before.'],
  ['Record the background relevant to the complaint.', 'The chart needs the background that bears on the complaint: anything in the history that changes how you read it.'],
  ['Complete your hypotheses.', 'Finish your hypotheses in the chart, so it’s clear what you were testing for when you examined and ordered.'],
  ['Record your hypotheses.', 'Write down your hypotheses. They show what you were testing for when you examined and ordered.'],
  ['State what each examination finding shows.', 'For each examination finding, add a few words on what it shows. A finding on its own leaves the reader to interpret it.'],
  ['Record your examination findings, and whether emergent care is needed.', 'Record your examination findings, and say whether emergent care is needed. It tells the next clinician how urgent this is.'],
  ['Give a reason for every item on your differential.', 'Give each diagnosis on your differential a reason, so anyone reading can see why it’s there.'],
  ['Record the reasoning for your differential.', 'Write down the reasoning for your differential: which findings point to each diagnosis.'],
  ['State what each result supports or excludes.', 'For each result, say what it supports or rules out. Without that, the results are only a list.'],
  ['Record what your results support or exclude.', 'Write down what your results support or rule out, so your reasoning can be followed.'],
  ['Complete the reasoning for your working diagnosis.', 'Finish the reasoning for your working diagnosis: the findings that make it the most likely one.'],
  ['Record the reasoning for your working diagnosis.', 'Write down why this is your working diagnosis, naming the findings that support it.'],
  ['Complete the reasoning for your management plan.', 'Finish the reasoning for your management plan, so the next clinician knows why you chose it.'],
  ['Record the reasoning for your management plan.', 'Write down the reasoning behind your management plan.'],
  ['Complete the reasoning for your treatment.', 'Finish the reasoning for your treatment: what each drug is for.'],
  ['Record the reasoning for your treatment.', 'Write down why you chose each treatment.'],
  ['Complete the discharge note.', 'Finish the discharge note: the diagnosis, the plan, the follow-up, and when to come back sooner.'],
  ['Write a discharge note.', 'Write a discharge note. It tells the next clinician what you found, what you did, and when the patient should come back.'],
]

/** The spoken version of a piece of on-screen feedback (the longest matching key wins), or undefined. */
export function spokenFor(text: string | undefined): string | undefined {
  if (!text) return undefined
  let best: [string, string] | undefined
  for (const e of SPOKEN) if (text.startsWith(e[0]) && (!best || e[0].length > best[0].length)) best = e
  return best?.[1]
}

/** How he says the parts the page shows as labels. */
export const SPOKEN_UNSCORED = 'That one didn’t affect your score, but it’s what I’d do.'
// 19 Nov (Samyak: "my recommendation for you in the future would be, and then whatever the recommendation is"): his rule
// for the next patient, said as his recommendation. A rule that still starts "Next time," drops it.
// 20 Nov (Samyak: "instead of pause and saying this, can you make it a run on sentence. eg, in the future my
// recommendation for you would be to blah blah blah"): one sentence, "In the future, my recommendation for you would be
// to …". Rules don't all start with a verb ("For a headache that…, get…", "Advice comes from…"), so each existing rule
// has its run-on written by hand (NEXT, keyed by the rule); a new rule falls back to a template.
const NEXT_LEAD = 'In the future, my recommendation for you would be to '
// 24 Nov (Samyak: "make sure that there's honestly no AI like feeling to the debrief… including the script"): the same
// eleven words opened all six recommendations in one call, and "On X, you scored N%" opened all six skills. Heard back
// to back, that is what a generated script sounds like, so each skill has its own way in. His 20 Nov sentence stays on
// History taking, the first one he says. Every lead ends in "to", so the run-ons in NEXT still read straight on.
// The same lists as skills/oncall-shared/scoring.mjs (SCORE_LEADS, NEXT_LEADS), which every patient's script is checked against; change both.
const NEXT_LEADS: Record<string, string> = {
  hx: NEXT_LEAD,
  ex: 'In your next visits, I’d like you to ',
  dm: 'My recommendation here is to ',
  mg: 'From here on, I’d ask you to ',
  tx: 'When you prescribe, my recommendation is to ',
  doc: 'For your charts, my recommendation is to ',
}
const SCORE_LEADS: Record<string, (n: number) => string> = {
  hx: (n) => `On history taking, you scored ${n}%. `,
  ex: (n) => `Your physical exam came to ${n}%. `,
  dm: (n) => `For decision making, you scored ${n}%. `,
  mg: (n) => `Management was ${n}%. `,
  tx: (n) => `On treatment, you scored ${n}%. `,
  doc: (n) => `Your documentation came to ${n}%. `,
}
/** How he opens a skill: its score, said a little differently for each skill. */
export const spokenScore = (skill: string, score: number) => (SCORE_LEADS[skill] ?? SCORE_LEADS.hx)(score)
const NEXT: [string, string][] = [
  ['For a headache that comes in attacks, get the attack itself: where, how long, how often and what comes with it.', 'get the attack itself whenever a headache comes in attacks: where it is, how long it lasts, how often it comes and what comes with it.'],
  ['For a severe headache, a complete neurological and meningeal examination is what supports a safe discharge.', 'do a complete neurological and meningeal examination for any severe headache, because a safe discharge depends on it.'],
  ['With any new headache, keep one dangerous cause on the list, and name what rules it out.', 'keep one dangerous cause on the list with any new headache, and to name what rules it out.'],
  ['Send every patient home with what to change, built from what they told you.', 'send every patient home with what to change, built from what they told you.'],
  ['For a headache that keeps coming back, treat the attack and how often it comes.', 'treat both the attack and how often it comes whenever a headache keeps coming back.'],
  ['For every patient you send home, write what you ruled out and what should bring them back sooner.', 'write, for every patient you send home, what you ruled out and what should bring them back sooner.'],
  ['When a patient names a medicine, take the full history of it: what it is, the dose, how often, and since when.', 'take the full history of any medicine a patient names: what it is, the dose, how often, and since when.'],
  ['Examine before you order: what you find decides which tests you need.', 'examine before you order, because what you find decides which tests you need.'],
  ['Build the list from her story and her age, then test to rule out the dangerous cause.', 'build the list from her story and her age, then test to rule out the dangerous cause.'],
  ['Advice comes from the patient’s own story. Tie each piece to something she said.', 'build your advice from the patient’s own story, tying each piece to something she said.'],
  ['When a medicine is the cause, the treatment is changing the medicine.', 'change the medicine whenever a medicine is the cause, because that is the treatment.'],
  ['A visit isn’t finished until the chart says what you found and why you acted on it.', 'treat a visit as unfinished until the chart says what you found and why you acted on it.'],
  ['Follow every yes with one more question before you move on.', 'follow every yes with one more question before you move on.'],
  ['Examine everything the complaint touches before you order tests.', 'examine everything the complaint touches before you order tests.'],
  ['Every diagnosis on your list needs a test that answers it.', 'give every diagnosis on your list a test that answers it.'],
  ['Give advice he can act on at home, and tell him what should bring him back sooner.', 'give advice he can act on at home, and to tell him what should bring him back sooner.'],
  ['Check the dose and how often for every antibiotic before you sign.', 'check the dose and how often for every antibiotic before you sign.'],
  ['Write the reason next to every choice, and copy every dose from the order.', 'write the reason next to every choice, and to copy every dose from the order.'],
  ['For a long-standing symptom, ask how it has behaved over time as well as when it began.', 'ask how a long-standing symptom has behaved over time as well as when it began.'],
  ['Say what you expect each exam to show before you do it, so the findings test your thinking.', 'say what you expect each exam to show before you do it, so the findings test your thinking.'],
  ['Build the list from his story: each cause should have a finding behind it.', 'build the list from his story, so each cause has a finding behind it.'],
  ['Tie the advice and the review to this patient: his habits, and how long his treatment takes.', 'tie the advice and the review to this patient, to his habits and to how long his treatment takes.'],
  ['For chronic sinus inflammation, consider topical treatment delivered intranasally.', 'consider topical treatment delivered intranasally for chronic sinus inflammation.'],
  ['Finish the chart before you finish the visit: the reasons and a discharge note.', 'finish the chart before you finish the visit, with the reasons and a discharge note.'],
  ['With any headache, rule out the dangerous kind before you name the common one.', 'rule out the dangerous kind of headache before you name the common one.'],
  ['For a headache, complete the full neurological examination.', 'complete the full neurological examination for any headache.'],
  ['Add the one dangerous cause you’re ruling out, and say what rules it out.', 'add the one dangerous cause you’re ruling out, and to say what rules it out.'],
  ['Send every patient home with what to do, what to avoid and what should bring them back sooner.', 'send every patient home with what to do, what to avoid and what should bring them back sooner.'],
  ['For a headache that keeps coming back, treat the attack, the symptoms that come with it, and how often it comes.', 'treat the attack, the symptoms that come with it, and how often it comes whenever a headache keeps coming back.'],
  ['Write the reason next to every choice, and name the diagnosis in the discharge note.', 'write the reason next to every choice, and to name the diagnosis in the discharge note.'],
  ['You have the whole story. Try reaching it in fewer questions, letting your likeliest causes choose the next one.', 'reach the whole story in fewer questions, letting your likeliest causes choose the next one.'],
  ['Say what you’re looking for before each part of the exam, so a normal finding means something in your chart.', 'say what you’re looking for before each part of the exam, so a normal finding means something in your chart.'],
  ['Say which result would have changed your mind: what would have pointed to ulcerative colitis instead?', 'say which result would have changed your mind, such as what would have pointed to ulcerative colitis instead.'],
  ['Say what the review is for: what you’ll check, and what would change her plan.', 'say what the review is for, what you’ll check and what would change her plan.'],
  ['Say how long the budesonide runs and what happens after it. A plan should say what comes next.', 'say how long the budesonide runs and what happens after it, because a plan should say what comes next.'],
  ['Keep it this tight: one line per choice, each with the finding behind it.', 'keep it this tight, with one line per choice and the finding behind each.'],
]
const VERB = /^(Add|Ask|Build|Check|Complete|Examine|Finish|Follow|Get|Give|Keep|Make|Name|Record|Say|Send|Start|Stop|Take|Tie|Treat|Use|Write)\b/
export const spokenNext = (rule: string, skill?: string) => {
  const lead = (skill && NEXT_LEADS[skill]) || NEXT_LEAD
  const r = rule.replace(/^Next time,\s*(\S)/, (_m, c: string) => c.toUpperCase()).trim()
  const hit = NEXT.find(([k]) => k === r)
  if (hit) return lead + hit[1]
  const lower = r.charAt(0).toLowerCase() + r.slice(1)
  // A rule that starts with a verb ("Send every patient home…") reads straight on after "to"; anything else after "that".
  return VERB.test(r) ? lead + lower : `In the future, my recommendation for you would be that ${lower}`
}
export const spokenOneThing = (rule: string) => `I’d put one recommendation ahead of the others. ${rule}`
/** What he says first when the walkthrough starts (18 Nov, Samyak: "a very short preamble… it can't be too long"):
 *  one line that opens the conversation, about the patient, neutral on how it went. Never a tour of the page. */
// 19 Nov: he introduces himself in one sentence first (`PROFESSOR.intro`, data/professorLook.ts).
export const spokenPreamble = (first: string) => `${PROFESSOR.intro} I’ve gone through your visit with ${first}.`
