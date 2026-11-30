# Charge nurse (status bar, first-visit tips, chat panel, Show me around tour)

Prototype: `src/screens/Nurse.tsx` (`NurseBar`, `NurseLayer`, `Tour`, `nurseLine`, `handoverFor`, `nowItems`), `data/content.ts` (`DEFAULT_TOUR`, `TOUR_PAGES`, `OUT_OF_SCOPE`), Admin → Show me around. Rules: PRODUCT_REQUIREMENTS §4.15.

## A. Page information
| | |
|---|---|
| Purpose | Platform help and patient routing outside the simulation. Never clinical guidance. |
| Where | Every Frame page (once per page). Not on Bare pages; onboarding/Your plan use the nurse's face and lines inline (`NurseSays`, `NurseIntro`). |
| Roles | All signed-in learners. |
| Character | Grace, the charge nurse (`NURSE` in `data/content.ts`), 50s, green scrubs, "Charge Nurse" badge; static image today, a talking sprite later (11_Backend_Handoff). Calm, brief, no exclamation marks. Never labelled AI. |
| Voice (24 Nov) | **She runs the ward and she talks like a person.** She books the patients, speaks to them before the learner does, decides who the learner sees, puts them on call and keeps their week. She never describes a page from outside ("this page shows", "all we know"). Plain spoken sentences with contractions; nothing clipped, slangy or cute. She assigns; the professor guides, tests and gives feedback, so the baseline and the help level are always "your professor". Rules: `docs/current/01_Current_Rules.md`. **The strings in the code are the source of truth for her wording;** the tables below are a snapshot. |

## B. Layout
- **Nurse bar** (desktop): a small card with her portrait (`data-tour="nurse"`), label "Charge nurse", the page's one-line status (`nurseLine`), and an "Ask me anything" / "Ask the charge nurse" button. Default position **top middle** of the content area. **Draggable** to another edge ("Drag her, or press Alt and an arrow key, to move her to another edge."); position saved in `localStorage['oncall-nurse-spot']` and reset on sign-in, sign-up and sign-out (`resetNurseSpot`). Production: per learner per session.
- **Phone:** a compact strip; the chat opens as a bottom sheet.
- **Chat panel** (`#nurse-panel`, `aria-label="Talk to the charge nurse"`): slides in beside the page on desktop (no dim; the page stays usable), sheet on phone. Header with her name, **Voice** toggle (read aloud), close × ("Close the chat"). Message list; "Try asking" suggestions; input dock "Or ask me".
- **Tip bubble**: one line from the Admin's tour setup for this page with **Got it** and **Show me around**.
- **Tour card** (24 Nov): a soft navy dim with one element lit (`[data-tour=<target>]`, white hairline ring that glides between stops), and a 440 px card with her portrait tile (`nurse.png`, name tag, "Paused" when paused), her line as a caption, a segment bar (one segment per stop, the current one filling), and **Pause / Play**, **Back**, **Next**, **End**. Docks to the top or bottom on a phone. Rendered in a portal on `document.body` so it sits above her chat.

## C. Sections
### C1. Status line (`nurseLine(page, learner, oncallMode, id)`)
| Page | Line |
|---|---|
| patient | "Handover: " + handover — rotation patient: "{Name}, {age}, has been admitted / is in clinic with {presentation lowercased}. Stable on arrival."; pool: "{Name}, {age}, in {setting}. She's/He's/They're stable for now and waiting to be seen." |
| oncall (Free or no certificate) | "On a shift I send you whoever comes in, with no help and no replays. I can put you on call once you have your first certificate." |
| oncall (none waiting) | "That's everyone I had for you this week. Their debriefs are in your visit history." |
| oncall (waiting) | "Look for whoever could get worse fastest. That's who I'd see first." |
| home (no attempts, no pause) | "Welcome, {name}. I'm Grace, your charge nurse. Your first patient's ready when you are." |
| home (back after break) | "Good to see you again. Everything's where you left it." |
| home (default) | "{v} of {goal} visits this week." + " {n} more and you've met your goal." or " Goal met. Anything more is extra practice." |
| rotations | "Six patients in {Rotation}: two Guided, two Supervised, two Independent. I count your best visit with each." |
| debrief | "Your professor's notes on this visit. Ask them about any mistake, right under it." |
| progress | "Your scores are here. Click a skill and I'll tell you who to see again." |
| library | "Extra reading and videos from CyberPatient's teaching library. Nothing here is required." |
| account | "Your goal, voices and account. Changes save as you go." |
| plans | "Free covers the Guided patients in every rotation. Premium adds the rest, certificates and shifts." |
| portfolio | "Your whole account: certificates, totals and every visit. Your e-portfolio is private until you make it public." |
| eportfolio | "This is what people see when you share your e-portfolio." |
| other | "Not sure who to see or where something is? Ask me." |

### C2. First-visit tip
Shown when: tips not quiet, page tip not seen (`tipsSeen[page]`), the page has a non-empty authored tip, no tour running, no modal open, and not the learner's very first visit (`firstVisit`). **Got it** marks seen. **Show me around** marks seen and starts the tour.

### C3. Show me around (tour) (rebuilt 24 Nov)
- **It plays by itself.** Each stop shows her line as a caption and moves on when the reading time is up: `readMs(text) = max(3400, words × 380 + 1400)` ms. With Listen on, it moves on 650 ms after she finishes speaking. The learner never has to press Next.
- **Controls:** Pause / Play (Space), Back and Next (arrow keys), End (Esc). Reduced motion: the ring and card fade instead of gliding; the timing stays.
- **Stops that wait for a click.** A stop with `click: true` (or the welcome's `cta`) does not advance on its own. The lit element gets a live button over it, the card says "Waiting for your click", and the tour continues when the learner clicks the real control.
- **Stops** = `tourFor(page)`: the Admin's saved stops in order, then today's default stops at places the saved setup never mentions; only stops whose anchor is on screen (`tourEl`: the first visible `[data-tour]` match, since a menu item is in the side menu and the phone's bar). If none, one stop at the nurse. A saved Admin page whose lines are all older defaults is ignored in favour of today's defaults (`OLD_TOUR_LINES`), so a wording change reaches learners.
- **A place can be used more than once on a page** (Rotations has three stops on `path`, one per phase). **Every page ends with a stop on the next page's menu item** (`nav-home`, `nav-rotations`, `nav-oncall`, `nav-progress`, `nav-portfolio`, `nav-library`; `data-tour="nav-<id>"` on the menu items in `Shell.tsx`), a line telling the learner where to go next, not a button.
- **Content shape:** `TourStop = { target: string; text: string; click?: boolean }` (09_Content_Model changelog, 24 Nov). The Admin's editor still allows one stop per place and has no "wait for a click" switch (open, 13_Sync_Log).
- Started from: tip button, chat ("Show me around" / words around|tour|show me → reply "Right, I'll show you. You can just watch." then the tour after 400 ms), Your first week checklist "New here? Show me around".
- The welcome (first sign-in) uses the same component for five stops across Home and the first patient's page: `screens/Overlays.tsx`. The stop on the visit card says the professor guides every visit and that the first one is the baseline.
- Anchors (`data-tour`) exist on each page; adding a new place requires a code anchor + `TOUR_PLACES` entry.

### C4. Chat panel
- Opens on **"Right now"** items (`nowItems`, max 3): "Finish {paused}" (You stopped at {where}) or "Meet {next}" (Next in {rotation}); "{n} patients on your shift" (when on call and waiting) or "How to open shifts" (Shifts page, no certificate); "Lift your {lowest skill}" (Your lowest in {rotation}, at {score}%); "{n} more visits this week" / "Weekly goal met". Each item asks a canned question.
- Default suggestions: "What should I do next?", "Can I stop halfway?", "How do certificates work?".
- Each answer: a "Checking…" line for 550 ms (topic-specific: "Checking your patients…", "Checking your visits…", "Looking at your week…", "Checking your shift…", "Checking your certificates…", "Checking your rotation…"; skipped under reduced motion), then the answer with optional patient card (Open), action button, follow-up questions (2, by topic), **Undo** for anything she changed, **How I know this** (disclosure with the source), **Was this helpful? Yes / No** ("Thanks. That goes to the CyberPatient team." → `POST /api/nurse/feedback`).
- Honesty line under the input: "I can get things wrong. Your scores and patients are always on their own pages." (short: "I can get things wrong. Your pages have the real record.")
- Input placeholder: "Ask about a page, a patient or your week" (narrow: "Ask about a page or patient"); Send button `aria-label="Send"`. Esc closes (unless a modal is open). Closing animates out (`exitMs`).
- Voice: when `nurseVoice` on, each nurse message is spoken (speech synthesis, female voice); each message also has a **Listen** speaker button.

### C5. Intents (prototype keyword rules → production AI with the same scope) [IMPLEMENTED as regex, AI planned D11]
| Matches (lowercase) | Answer | Action |
|---|---|---|
| around, tour, show me | "Right, I'll show you. You can just watch." | Starts tour |
| diagnos, what…wrong with, treat, dose, drug, antibiotic, should i give, medicine, medication, symptom | "That's one for your professor. I look after who you see and where things are." + " Ask in your debrief for {last patient}." or " Your professor covers the medicine in each debrief, once you've seen a patient." | **Ask your professor** → latest debrief |
| quiet, tips | "Fine, I'll keep quiet. Turn my tips back on in Settings if you miss them." | sets `tipsQuiet` (Undo) |
| voice, aloud, read to me, speak | "I'll read my messages out as well. Voice, at the top of this chat, turns it off." / "All right, text only." | toggles `nurseVoice` (Undo) |
| certificate | "For the certificate I need two things: all six patients seen, and every skill at {target}% or more. I go by your best visit with each patient. It goes in your e-portfolio, and that stays private until you share it." | See your certificates |
| shift + how/work/what (not next/who) | "Get a rotation's certificate and I'll start sending you its patients on shifts. They come in mixed, you pick the order, and there are no replays. Shift visits count towards your week too." | Open shifts |
| week, goal | "{v} of {goal} visits so far this week. {n} more and you've hit your goal. Shift patients count too." / "That's your goal met. Anything more is extra practice." | See your week |
| stop, halfway, pause, leave | "Stop whenever you need to. I'll keep your place, and you pick up from the same step. I can only hold one patient for you at a time." | |
| start, happens | "You meet the patient, take a history, examine them, then decide on tests, treatment and follow-up. Your professor's in there with you and steps in when it helps. After that you get your debrief." | |
| phase | "You're in {phase} in {rotation}, with {done} of 2 patients seen." / "You've seen all six of your {rotation} patients." | Open {rotation} |
| skill, work on, weak, improve, see again | "{Skill} is your lowest in {rotation}, at {score}%. I'd see {patient} again. That's the quickest way to lift it." (none yet: "See your first {rotation} patient and I'll tell you which skill to work on.") | patient card; "Your professor's guidance" → Rotations + competency panel |
| next, who, patient, waiting, do now | Ambiguous when on call with shift patients waiting: "In your rotation, or on your shift?" (choices). Shift: "{n} patients are waiting on your shift. I'd look for whoever could get worse fastest. {first} is first on the board." Rotation: "Finish {paused} first. You stopped at {where}." / "{next} is your next one in {rotation}." / "You've finished the rotation. Shifts are next." | patient card / Open shifts |
| rotation, switch | "You're in {rotation}. Switch whenever you like, I'll keep your progress." | All rotations |
| anything else | "That's not one for me. I look after who you see, where things are and your week. For the medicine, ask your professor." | handoff + choices "What I can help with" |

Patients are always named in full ("Shadi Maha", never "Mrs Maha"): `honorific(p)` returns the full name, `pronoun(p)` gives him / her / them.

## D. Interactions (summary)
| Trigger | Result | Data |
|---|---|---|
| Show me around | Tour plays by itself; waits only on a `click` stop | – |
| Click nurse / Ask | Toggle chat; marks page tip seen | `chat` |
| Drag / Alt+arrow | Snap to nearest edge; save spot | device storage |
| Ask a question | Checking line → answer | none (or settings change with Undo) |
| Undo | Reverts the change she made | profile |
| Rate | Sends feedback | `nurse_feedback` |
| Patient card Open | Patient page | – |

## E. Acceptance
TESTING.md §T-NURSE. Key: never outputs a diagnosis, dose or clinical advice; works with keyboard; every page usable with her closed; tour never empty.
