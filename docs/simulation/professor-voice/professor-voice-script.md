# Professor Bailey: voice script for ElevenLabs

Everything the professor says aloud in the simulation, except his step notes (the briefings in `profBrief.ts`).
Patient: Daniel Carter. Each line has an ID: name the audio file after it (`g1-01.mp3`, and so on), so it can be
swapped in for the browser voice line by line.

Source of each line: `simulation/src/professor.tsx` and `profHelp.ts` (26 Nov, v121).

---

## 1. Guided patient 1: technical help

### His hello (pop-up when the visit starts)

| ID | Line |
|---|---|
| g1-01 | Hi, I’m Professor Bailey. |
| g1-02 | I’ll be with you for Daniel’s visit. |
| g1-03 | Want me to show you around each page first? I’ll point out where things are and what to click. |
| g1-04 | *(after "Show me around")* Great. Let’s start with this one. |
| g1-05 | *(after "I know my way around")* No problem. If you get lost, just click me at the top. |

### The first tour (once, on the first page)

| ID | Line |
|---|---|
| tour-01 | This is Daniel. What you do plays out here, and some results show up here too. |
| tour-02 | This is Daniel’s chart. Fill it in as you go. It counts toward your score. |
| tour-03 | And I’m up here. Click me if you’re stuck, or when you want to stop. |

### What each page is (the first time you reach each kind of page)

On the very first page, the line ends with: *"Once you submit a page, you can’t go back."* Record that as its own clip.

| ID | Page | Line |
|---|---|---|
| page-00 | *(added on the first page only)* | Once you submit a page, you can’t go back. |
| page-01 | History taking, AI | This is History taking. Talk to Daniel like you would in clinic, and ask as much as you need. |
| page-02 | History taking, click-through | This is History taking. Pick a topic, then a question for Daniel. Ask as much as you need. |
| page-03 | Inquiry (hospital days) | This is Inquiry. See how Daniel is today: search for a question, then pick it. |
| page-04 | Physical exam | This is the Physical exam. Examine Daniel with the methods and tools below. |
| page-05 | Pick several | Pick every option that fits. The line above the list says how many. |
| page-06 | One answer | One question. Pick the best answer, then submit. |
| page-07 | Two options | Two options. Pick one, then submit. |
| page-08 | Lab tests | Order the tests you want, then open each result to read it. |
| page-09 | General order | Open each order, choose, then save it. |
| page-10 | Inputs | Find a fluid, set how much and how often, then add it. |
| page-11 | Medication | Find a medicine, set the dose and how often, then add it. |
| page-12 | Consultations, recommendations | Type one or pick it from the list, then submit. |

### Pointing at a part of the page (straight after the page line)

| ID | Page | Line |
|---|---|---|
| point-01 | History taking, AI | **Re-record (3 Dec), now:** Press Talk to Daniel and ask out loud, or use the keyboard beside it to type. Daniel answers like a person would. (Was: Choose Talk or Type, then ask. Daniel answers like a person would. |
| point-02 | History taking, click-through | Pick a topic, then a question. Daniel’s answer shows on the picture. |
| point-03 | Physical exam | Pick a tool, then click where on Daniel to use it. |
| point-04 | One answer, two options | Pick one, then submit. |
| point-05 | Pick several | The line above the list says how many. Submit opens once you’ve picked that many. |
| point-06 | General order | Open each one, choose, then save it. Continue opens when every order is set. |
| point-07 | Inputs, Medication | Find it in the list, set how much and how often, then add it. |
| point-08 | Lab tests | Order a test, then open it. The result shows in the middle. |
| point-09 | Consultations, recommendations | Type it or pick it from the list, then submit. |

### Answers in his "How do I…" menu (when you click him)

| ID | Question | Line |
|---|---|---|
| how-01 | How do I finish? (AI history) | When you’ve asked enough, use Finish patient history at the bottom of the panel. |
| how-02 | How do I finish? (click-through) | When you’ve asked enough, use the button at the bottom of the panel. |
| how-03 | Where is the patient chart? | On the right. Write in it as you go. I read it afterwards. |
| how-04 | Can I go back to a page? | No. Once you submit a page, it’s saved and the visit moves on. |
| how-05 | How do I move on? | Use the button at the bottom of the panel on the left. |
| how-06 | Where do my findings go? | Vital signs go into the chart by themselves. Everything else, you write in Findings. |
| how-07 | How do I turn Daniel or lie Daniel down? | Use Rotate and Lie down, on the left of the tools. |
| how-08 | How do tries work? (Guided) | Three tries on each question. History taking has none. |
| how-09 | How do tries work? (Guided replay) | Three tries on each question. On a replay I don’t give hints. |
| how-10 | How do tries work? (Supervised) | Two tries on each question. History taking has none. |
| how-11 | How do tries work? (Independent) | One try on each question. I’ll go through everything with you afterwards. |
| how-12 | How do I stop? | Use Stop for today, at the top of this menu. I’ll keep your place. |
| how-13 | *(typed a medical question, Guided 2)* | That’s one for Help me think, below. |
| how-14 | *(typed a medical question, other phases)* | That one’s yours to work out. I’ll go through it with you afterwards. |
| how-15 | *(no answer found)* | I don’t have an answer for that one yet. Try one of the questions above. |

---

## 2. Guided patient 2: technical and medical help

### His hello

| ID | Line |
|---|---|
| g2-01 | Hi, I’m Professor Bailey. |
| g2-02 | I’ll be with you for Daniel’s visit. |
| g2-03 | Before each step, I can talk you through the medical side: what to ask Daniel, what to examine, what to watch out for. |
| g2-04 | Would that help, or do you feel confident on your own? |
| g2-05 | *(after "Yes, talk me through it")* Okay. I’ll open my guide on the side and talk you through it while you work. |
| g2-06 | *(after "I’m confident")* Sounds good. I’ll be here if you get stuck. |

g2-01 and g2-02 are the same words as g1-01 and g1-02, so one recording can serve both.

### When you’ve been still a while

| ID | Line |
|---|---|
| stuck-01 | ~~Stuck? My guide for this step might help.~~ (removed 30 Nov; no longer said) |

### As each step opens

| ID | Step | Line |
|---|---|---|
| open-01 | History taking | First, find out what brought Daniel in. Let Daniel tell it in their own words, then fill in the gaps. |
| open-02 | Inquiry | New day. Find out how Daniel has been since yesterday. |
| open-03 | Physical exam | Now examine Daniel. Take the vital signs, then examine what the story points to. Write what you find in the chart. |
| open-04 | Physical exam, hospital day | Check how Daniel is doing today compared with yesterday. |
| open-05 | Emergent care | Before going further: does anything need doing right now? |
| open-06 | Differential diagnosis | Time to narrow it down. Which conditions fit what you’ve heard and found? |
| open-07 | Lab tests | Order the tests that answer the questions you still have. You won’t need all of them. |
| open-08 | Lab tests, hospital day | Which results do you need to see how Daniel is doing? |
| open-09 | Working diagnosis | Now commit to one diagnosis. Your results can help. |
| open-10 | Plan | Decide how you’ll manage Daniel from here. |
| open-11 | Hospital setting (admission) | Where should Daniel be looked after: in hospital, under observation, or at home? |
| open-12 | Ancillary | Think about Daniel’s life outside the clinic. Is extra support needed? |
| open-13 | Follow-up | Last step: who should see Daniel next, and when? |
| open-14 | Room (hospital day) | Where should Daniel stay today? It depends on how closely Daniel needs watching. |
| open-15 | General order | These are Daniel’s orders: diet, activity, and how often to check in. |
| open-16 | Inputs | Fluids and anything else going into Daniel. |
| open-17 | Medication | Choose Daniel’s medicines: what, how much and how often. |
| open-18 | Consultations | Who else should be involved in Daniel’s care? |
| open-19 | Two options | A choice about today. Think about what it would add. |
| open-20 | *(any other step)* | New step. Take a moment to read what it’s asking. |

### Help me think (first press)

| ID | Step | Line |
|---|---|---|
| think-01 | History taking | Think back over what Daniel has said. Is there anything Daniel mentioned that you haven’t asked more about? |
| think-02 | Inquiry | What’s changed since yesterday, and what hasn’t? |
| think-03 | Physical exam | Start from Daniel’s complaint. Which systems does it point to? |
| think-04 | Physical exam, hospital day | What would tell you Daniel is getting better, or worse? |
| think-05 | Emergent care | Is anything you’ve found an immediate danger? |
| think-06 | Differential diagnosis | Which conditions would explain most of what you’ve found? |
| think-07 | Lab tests | Which results would change what you do next? |
| think-08 | Lab tests, hospital day | Which results would tell you Daniel is on track? |
| think-09 | Working diagnosis | Which option explains all of the findings? |
| think-10 | Plan | How unwell is Daniel right now, and what does that call for? |
| think-11 | Hospital setting (admission) | Is Daniel safe to go home today? What would make you keep Daniel in? |
| think-12 | Ancillary | Does anything about Daniel’s life at home call for extra support? |
| think-13 | Follow-up | Who should see Daniel next, and how soon? |
| think-14 | Room (hospital day) | How closely does Daniel need watching, given what you’ve found? |
| think-15 | General order | What does Daniel need, and what would be too much? |
| think-16 | Inputs | What does Daniel need now, and what can wait? |
| think-17 | Medication | What needs treating now, and what can wait? |
| think-18 | Consultations | Who else needs to be involved, given what you’ve found? |
| think-19 | Two options | What would you gain by doing it today? |
| think-20 | *(any other step)* | Go back over what you’ve found so far. What matters most? |

### Help me think (second press)

| ID | Step | Line |
|---|---|---|
| deeper-01 | History taking | Cover the symptoms, past illnesses, medicines, family and how Daniel lives. |
| deeper-02 | Physical exam | Vital signs first. Then look most closely at the part of the body the symptoms point to. |
| deeper-03 | Emergent care | Look at Daniel’s vital signs again. Are any of them dangerous? |
| deeper-04 | Differential diagnosis | Look at your chart. Which findings stand out? Pick the conditions that would explain them. |
| deeper-05 | Lab tests | For each test, ask yourself: would the result change what I do? |
| deeper-06 | Working diagnosis | Which of your possibilities do the results not support? Rule those out. |
| deeper-07 | Hospital setting (admission) | How stable is Daniel? Could Daniel be looked after safely at home? |
| deeper-08 | Ancillary | Does Daniel live alone, work, care for anyone? What would help at home? |
| deeper-09 | Follow-up | Think about what still needs checking, and who is best placed to check it. |
| deeper-10 | *(any other step)* | Read the question again, then check your chart for what you’ve found. |

### Hint after a second miss (Guided 2 only)

| ID | When | Line |
|---|---|---|
| hint-01 | Pick several, orders, consultations | At least one of your choices isn’t right. |
| hint-02 | One answer | Put the history and the exam together. What fits all of it? |

After a first miss in Guided 2, he says that step’s Help me think line (think-01 to think-20) instead.

---

## 3. Every phase: reactions and reminders

### His greeting when the hello pop-up is skipped (Supervised, Independent, or a reload)

| ID | Line |
|---|---|
| greet-01 | I’m Professor Bailey, and I’ll be keeping an eye on things. Click me if you get stuck on how something works, or when you want to stop. |

### Wrong answers

Each is spoken as the title, then the text.

| ID | Title | Text |
|---|---|---|
| miss-01 | Not quite. | Have another look, then choose again. |
| miss-02 | Still not it. | Think back to what Daniel told you, then choose again. |
| miss-03 | Let’s keep going. | That’s not the one. We’ll go through it together in your debrief. |

In Guided 2, miss-01 and miss-02 use a hint line (see 2) as the text in place of the ones above.

### Praise

| ID | When | Line |
|---|---|---|
| praise-01 | Right after one or more misses | There it is. Nice recovery. |
| praise-02 | A whole section with no misses | Nice. No slips in that section. |

### Chart reminders (title, then text)

These lines change with how many fields are empty, so record each version you need.

| ID | When | Line |
|---|---|---|
| chart-01 | One field empty, button is Continue | Fill in your chart first. One field in *[section]* is still empty. Then press Continue. |
| chart-02 | Several fields empty, button is Continue | Fill in your chart first. *[Two / Three / …]* fields in *[section]* are still empty. Then press Continue. |
| chart-03 | Button is Finish | … Then press Finish again. |
| day-01 | Leaving a hospital day, all four empty | Write your Day *[N]* note. Before you leave Day *[N]*, fill in its progress note. Subjective, Objective, Assessment and Plan are still empty. Then press the same button again. |
| day-02 | Leaving a hospital day, some empty | Write your Day *[N]* note. Before you leave Day *[N]*, fill in its progress note. *[Subjective and Plan]* are still empty. Then press the same button again. |

**Suggestion for the variable lines:** record them in parts so they can be joined: the title ("Write your Day 2 note."), the middle ("Before you leave Day 2, fill in its progress note."), the list ("Subjective, Objective, Assessment and Plan are still empty."), and the close ("Then press the same button again."). Sections that appear in chart-01/02: History taking, Physical exam, Working diagnosis, Management, Progress notes, Discharge plan, Discharge summary.

---

## Recording notes

- One voice for everything: Professor Bailey, calm and warm, a little quick (the browser voice now speaks at 1.15).
- ElevenLabs Multilingual v2, each batch under 5,000 characters. Spoken text is about 7,300 characters in all: section 1 is about 2,800, sections 2 and 3 together about 4,550, so two batches.
- Lines that name Daniel are written for Daniel Carter. Every other patient needs its own recording of those lines
  (or record the name separately and join it).
