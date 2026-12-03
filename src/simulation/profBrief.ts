// The professor's notes for each step (the Guided patient, patient 2). v53 (25 Nov) spoke a few short lines; v54 (25 Nov, Samyak:
// "what it was a notes situation where the professor opens up a huge block of text, but formatted properly… almost
// like a notes on how to conduct proper history taking… you can't go back and look at what he said before… the amount
// of information here is very small… after they're done talking, they can look at it more"): each step has a page of
// notes in sections. Before you start he opens them and talks you through them, one sentence per section (`say`);
// after that they're a cheat sheet you can open from his card.
// Earlier (v53): "the help should be based on how patient communication works, how to ask questions, how to conduct
// proper history and overall tips that secretly help them get a better score… start with the basics… for all the
// sections… converted to be for this specific patient". Not technical help: the notes never point at the page.
//
// What the notes rest on: the history checks (Calgary–Cambridge, Kalamazoo; app-v2 historyReview CHECKLIST) and the EPA
// crosswalk in docs/current/21 §4 (AAMC Core EPAs 1–5, 10; AFMC EPAs 1–8, 12): what "expected" looks like on each step
// is what the notes say to do; what "developing" looks like is what they say to avoid. Every point is something the
// scoring rewards. The examples (`ex`) show how to say a technique (introduce yourself, open, signpost, sum up), never
// which medical question to ask. He names the patient, never "he/she".
import { PATIENT, type Step } from './data'

const P = PATIENT.name.split(' ')[0]
const AGE = (PATIENT as { age?: number }).age
// Daniel Carter (the new assets case): notes that use what's already known about him at that point.
const DANIEL = PATIENT.name.startsWith('Daniel')

/** A point: plain text, or an example of how to say it. */
export type NotePoint = string | { ex: string }
export type NoteSection = {
  title: string
  /** What he says aloud while this section is lit (one sentence or two). */
  say: string
  points: NotePoint[]
  /** For this patient: a short note in its own box. */
  forPatient?: string
}
export type Notes = { title: string; lead: string; sections: NoteSection[] }

const BY_ID: Record<string, Notes> = {
  history: {
    title: `Taking ${P}’s history`,
    lead: DANIEL
      ? `${P} is ${AGE} and booked in for a yearly checkup. There’s no complaint to go after, so what you find comes down to what you ask.`
      : `Find out why ${P} came in, in ${P}’s own words, then build the whole picture around it.`,
    sections: [
      {
        title: 'Start well',
        say: `I’d start by telling ${P} who you are. Then ask one open question, and give ${P} time to answer it properly.`,
        points: [
          'Say your name and your role.',
          { ex: 'Hi, I’m Sam, one of the medical students. Is it all right if I ask you some questions?' },
          `Ask one open question, then listen. Don’t interrupt.`,
          { ex: DANIEL ? 'What would you like to get out of today’s checkup?' : 'What brings you in today?' },
        ],
      },
      {
        title: 'One thing at a time',
        say: `Keep it to one question at a time, in plain words ${P} would use. And try not to put the answer in the question.`,
        points: [
          'One question at a time. Two at once usually gets one answer.',
          'Everyday words: “passing more urine”, not “polyuria”.',
          'Don’t lead. “Any chest pain?”, not “No chest pain, right?”',
        ],
      },
      {
        title: 'Follow up',
        say: `When ${P} says yes to something, stay with it for a bit. Find out more before you move on.`,
        points: [
          'Let them tell it first, then pin down the details.',
          'When it started, how often, how bad, what makes it better or worse.',
        ],
      },
      {
        title: 'Cover the whole history',
        say: 'Try to cover the whole history, and go through it in order so nothing gets skipped.',
        points: [
          `How ${P} has been lately`,
          'Past health: illnesses, operations, hospital stays',
          'Medicines and allergies',
          'Family: who had what, and at what age',
          `How ${P} lives: work, smoking, alcohol, food, exercise, sleep`,
          'Other body systems, head to toe',
        ],
        forPatient: DANIEL ? 'At a checkup, the risks sit in the background: family, lifestyle and past health. Give them proper time.' : undefined,
      },
      {
        title: 'Say when you change topic',
        say: `When you switch topics, say so. It makes it easier for ${P} to follow you.`,
        points: [
          'It helps them follow you, and shows you have a plan.',
          { ex: 'Thanks. Now I’d like to ask about your family.' },
        ],
      },
      {
        title: 'Notice how they feel',
        say: `If ${P} sounds worried or stressed, notice it out loud before your next question.`,
        points: [
          'Acknowledge a worry before the next question.',
          { ex: 'That sounds stressful. How has it been affecting you?' },
          `Ask what ${P} thinks is going on.`,
        ],
      },
      {
        title: 'Close',
        say: `At the end, sum up what you heard and check you’ve got it right. Then ask ${P} if there’s anything else.`,
        points: [
          `Sum up in a few sentences, and let ${P} correct you.`,
          { ex: 'So you’ve been feeling well, and what you’d like today is… Have I got that right?' },
          'Ask if there’s anything else.',
        ],
      },
    ],
  },
  exam: {
    title: `Examining ${P}`,
    lead: DANIEL
      ? `${P} feels well, so use the exam to check what the history turned up. Have a reason for each exam, and write down what you find.`
      : `Examine with a reason: start where ${P}’s complaint points, then check what could make it serious.`,
    sections: [
      {
        title: 'Take the vital signs first',
        say: 'I’d take the vital signs early. They go straight into the chart for you.',
        points: [
          'Pulse, blood pressure, breathing rate, temperature, oxygen and weight.',
          'A normal reading is still a finding. It helps rule things out.',
        ],
      },
      {
        title: 'Look with a reason',
        say: `Let what ${P} told you guide where you look most closely.`,
        points: [
          'Go back to the history: which body systems did it point to?',
          'Examine those closely, and check the rest briefly.',
          'Before each exam, know what you’re looking for.',
        ],
        forPatient: DANIEL ? 'The family history and lifestyle you found are your reasons. Look where they point.' : undefined,
      },
      {
        title: 'Work in order',
        say: 'For each part of the body, look first. Then feel, tap and listen.',
        points: [
          'Look before you touch.',
          'Then feel, tap and listen, in that order.',
          'Move the patient when an exam needs it: sitting up, lying down, turned.',
        ],
      },
      {
        title: 'Write it down',
        say: 'Write down what you find as you go, including the normal findings. And only write what you actually examined.',
        points: [
          'Write what you examined and what you found, normal findings included.',
          { ex: 'Heart sounds normal, no murmurs. Abdomen soft, not tender.' },
          'Only write what you actually examined.',
          'Say why you chose those exams.',
        ],
      },
    ],
  },
  ddx: {
    title: 'Your differential diagnosis',
    lead: `Now make a list of what could explain what you found in ${P}.`,
    sections: [
      {
        title: 'Start from your findings',
        say: 'Build the list from everything you found. One finding on its own can lead you astray.',
        points: ['List the key findings from the history and exam.', 'For each possibility, ask: does it explain them?'],
      },
      {
        title: 'Think wide',
        say: `Put the common causes for someone ${P}’s age on it, plus anything serious you can’t afford to miss.`,
        points: [`The common causes for someone ${P}’s age come first.`, 'Then anything dangerous, even if it’s less likely.'],
      },
      {
        title: 'Choose',
        say: 'Then keep the ones that explain most of what you found.',
        points: ['A good choice explains most of the findings at once.', 'Drop the ones a finding argues against.'],
      },
    ],
  },
  labs: {
    title: 'Choosing tests',
    lead: `Each test you order should answer a question you have about ${P}.`,
    sections: [
      {
        title: 'Order with a reason',
        say: `Order the tests whose results would change what you do for ${P}.`,
        points: ['Before each one, ask what result you expect, and what you’d do with it.', 'If no result would change your plan, leave it out.'],
      },
      {
        title: 'Less is more',
        say: DANIEL ? `Being a checkup doesn’t mean testing for everything. Tests ${P} doesn’t need will count against you.` : `Tests ${P} doesn’t need will count against you.`,
        points: ['Start with tests for what the history and exam raised.', 'Extra tests cost time and money, and can worry the patient for nothing.'],
      },
    ],
  },
  working: {
    title: 'Your working diagnosis',
    lead: 'Now use your results to pick the diagnosis you’ll act on.',
    sections: [
      {
        title: 'Weigh the results',
        say: 'Go back over your results. Which possibilities do they support, and which do they rule out?',
        points: ['Which possibilities do the results support?', 'Which do they rule out?'],
      },
      {
        title: 'Choose one',
        say: `Pick the one that explains all of ${P}’s findings. If one finding doesn’t fit, think again.`,
        points: [`It should explain all of ${P}’s findings, not just the main one.`, 'If one finding doesn’t fit, think again.'],
      },
    ],
  },
  hospital: {
    title: 'Where to care for ' + P,
    lead: `Decide how much care ${P} needs now.`,
    sections: [
      {
        title: 'How unwell',
        say: `Ask yourself how unwell ${P} really is, and whether this could be handled safely outside hospital.`,
        points: ['Look at the vital signs and results again.', 'Could this be managed safely at home, with follow-up?'],
      },
    ],
  },
  ancillary: {
    title: 'Support beyond the visit',
    lead: `Think about ${P}’s life outside the clinic.`,
    sections: [
      {
        title: 'Life at home',
        say: `Work, home, who’s around ${P}. Does anything there need extra support?`,
        points: ['Work, home and who’s around.', 'Does anything there call for extra support?'],
      },
      {
        title: 'Only what’s needed',
        say: 'And only add what this visit actually needs.',
        points: ['Each referral should have a reason from today.'],
      },
    ],
  },
  'home-orders': {
    title: 'Orders for home',
    lead: `Set what ${P} needs at home, and nothing more.`,
    sections: [
      {
        title: 'Just enough',
        say: `Set the limits ${P} needs. Too many count against you as much as too few.`,
        points: [`Each order should follow from what you found in ${P}.`, 'Too many limits count against you, just like too few.'],
      },
    ],
  },
  'home-recs': {
    title: 'Advice for home',
    lead: `Give advice ${P} can act on.`,
    sections: [
      {
        title: 'Clear and tied to today',
        say: `Give ${P} advice that’s easy to act on and comes from what you found today. Keep it to a few clear points.`,
        points: ['Tie each point to what you found today.', 'A few clear points beat a long list.'],
      },
    ],
  },
  followup: {
    title: 'Follow-up',
    lead: `Decide who should see ${P} next, and how soon.`,
    sections: [
      {
        title: 'What’s still open',
        say: 'Think about what today left open, and base the follow-up on that.',
        points: ['What did today leave unanswered?', 'Who is best placed to answer it, and how soon?'],
      },
    ],
  },
}

const one = (title: string, lead: string, say: string, points: string[]): Notes => ({ title, lead, sections: [{ title: 'What to think about', say, points }] })
const BY_KIND: Partial<Record<Step['kind'], Notes>> = {
  check: one('Before you choose', 'Choose from what you’ve actually found.', 'For each one you pick, you should be able to say why.', ['Each choice should have a reason you could say out loud.']),
  radio: one('Before you choose', 'Choose from what you’ve found so far.', `What does ${P} need most right now? Start there.`, [`What does ${P} need most right now?`]),
  orders: one('Before you order', `Order what ${P} needs, and nothing more.`, 'Ordering too much costs you marks, the same as ordering too little.', ['Too much counts against you, just like too little.']),
  meds: one('Before you prescribe', `Treat what ${P} needs now.`, 'Check the dose and how often, and make sure every medicine has a reason.', ['Check the dose and how often.', 'Each medicine should have a reason you could say out loud.']),
  inputs: one('Before you start', `Give ${P} what’s needed now.`, 'Check the amounts before you submit.', ['Check the amounts.']),
  tags: one('Before you choose', 'Choose what this visit needs.', 'Have a reason for each one, even if you only say it to yourself.', ['Say why to yourself.']),
  labs: BY_ID.labs,
  exam: BY_ID.exam,
  history: BY_ID.history,
}

/* 1 Dec (Samyak: every page gets the same guide): notes for the steps that only had a generic line, and the hospital
   days, which are a different job from the first visit (a ward round, not a new history). Placeholder wording, to show
   the experience; for the doctor to review with the briefings. */
const MORE: Record<string, Notes> = {
  emergent: {
    title: 'Is it urgent?',
    lead: `Before anything else, decide whether ${P} needs something done right now.`,
    sections: [{ title: 'Check in order', say: `Go through ${P}’s airway, breathing, circulation, consciousness and anything else on show, in that order.`, points: ['Airway, breathing, circulation, disability, exposure.', 'Use the vital signs you already have.'] },
      { title: 'Then decide', say: 'If nothing needs doing now, say so, and carry on with the full assessment.', points: ['Act now, or carry on: both are decisions.'] }],
  },
  plan: {
    title: `A plan for ${P}`,
    lead: `Choose what fits ${P}, not the disease in general.`,
    sections: [{ title: 'What matters most', say: 'Start with the most important problem, then think about what this patient can actually do.', points: ['The biggest problem first.', 'A plan the patient can follow.'] }],
  },
  orders: {
    title: 'Before you order',
    lead: `Order what ${P} needs, and nothing more.`,
    sections: [{ title: 'Each order has a reason', say: `For each order, ask what you found in ${P} that calls for it.`, points: ['Activity, diet, monitoring: one reason each.', 'Too much counts against you, just like too little.'] }],
  },
  inputs: {
    title: 'Before you give fluids',
    lead: `Decide whether ${P} needs fluids at all.`,
    sections: [{ title: 'A reason, an amount, a check', say: 'If you give a fluid, know why, how much and how fast, and how you’ll check it’s enough.', points: ['Why this fluid?', 'How much, and how fast?', 'How will you know it’s enough?'] }],
  },
  meds: {
    title: 'Before you prescribe',
    lead: `Treat what ${P} needs now.`,
    sections: [{ title: 'Five checks', say: 'Check the medicine, the dose, how often, the route, and any allergies.', points: ['Right medicine, dose, how often and route.', 'Allergies and other medicines checked.', 'Each medicine has a reason you could say out loud.'] }],
  },
  'home-consults': {
    title: 'Who else should see them?',
    lead: `Decide whether ${P} needs another team after going home.`,
    sections: [{ title: 'A clear question', say: 'Only refer with a question you want answered.', points: ['What do you want them to answer?', 'Is it needed now, or can the family doctor decide?'] }],
  },
  'home-meds': {
    title: 'Medicines for home',
    lead: `Make sure ${P} goes home with the right list.`,
    sections: [{ title: 'Reconcile', say: 'Compare what they came in on with what they leave on, and say why anything changed.', points: ['What was stopped, started or changed, and why.', 'How long to take each one.'] }],
  },
}
/** A hospital day (POD1, POD2): the ward round. */
const DAY: Partial<Record<Step['kind'], Notes>> = {
  history: {
    title: `How is ${P} today?`,
    lead: `This isn’t a new history. Find out what’s changed since yesterday.`,
    sections: [{ title: 'Ask about today', say: `Ask ${P} how they feel and how they slept, then about the problem that brought them in.`, points: ['How they feel, and how they slept.', 'Better, the same or worse?'] },
      { title: 'Anything new', say: 'Ask about new symptoms, side effects, and what worries them.', points: ['New symptoms or side effects.', 'What worries them.'] }],
  },
  exam: {
    title: 'Examine for change',
    lead: 'A focused exam: look for what’s different from yesterday.',
    sections: [{ title: 'Compare', say: 'Check the vital signs against the days before, then examine the system that matters.', points: ['The vital signs, and their trend.', 'The system that brought them in.', 'Fluid balance, lines and wounds.'] }],
  },
  labs: {
    title: 'Today’s tests',
    lead: 'Repeat a test only if the answer could change today’s plan.',
    sections: [{ title: 'Ask why', say: 'For each test, ask what you’d do differently with the result.', points: ['What will the result change?', 'Is it too soon to repeat?'] }],
  },
  orders: one('Today’s orders', 'Keep, change or stop each order.', 'Go through yesterday’s orders: keep what’s working, change what isn’t, stop what’s no longer needed.', ['Keep, change or stop.', 'Stop what’s no longer needed.']),
  inputs: one('Today’s fluids', 'Does the patient still need them?', 'Look at what went in and what came out before you change anything.', ['In and out since yesterday.', 'Still needed?']),
  meds: one('Today’s medicines', 'Review every medicine, every day.', 'Is each one still needed, at the right dose, with no side effects?', ['Still needed?', 'Right dose?', 'Any side effects?']),
  tags: one('Asking for help', 'Ask another team a clear question.', 'Only consult with a question you want answered, and say how soon.', ['What’s the question?', 'How soon?']),
  radio: one('Where should they be?', 'Decide where the patient is best cared for today.', 'Think about how they are today, not how they were on admission.', ['How are they today?', 'What do they still need from hospital?']),
}
/** His notes for this step, or null when the step has none. */
export const notesFor = (step: Step): Notes | null =>
  BY_ID[step.id] ?? MORE[step.id] ?? (/^POD/.test(step.section) ? DAY[step.kind] : undefined) ?? BY_KIND[step.kind] ?? null
/** What he says before you start: the lead, then one line per section. */
export const briefFor = (step: Step): { text: string; sec: number }[] => {
  const n = notesFor(step)
  return n ? [{ text: n.lead, sec: -1 }, ...n.sections.map((s, i) => ({ text: s.say, sec: i }))] : []
}
