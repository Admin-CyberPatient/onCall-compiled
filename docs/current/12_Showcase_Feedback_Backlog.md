---
title: Showcase feedback backlog (team meeting, 9 Nov 2026)
updated: 2026-11-09
status: Live list. Updates the team asked for after Samyak's prototype showcase (Karim, Mohib). Tick items off here, log each decision in 06, and update 01/02 when a rule or page changes. Show the team again once the "Now" items are done.
---

# Showcase feedback backlog

Source: the meeting summary Samyak pasted on 9 Nov. Karim gave the product feedback. Mohib owns implementation decisions. The CGME LMS discussion is a separate project and is listed only at the end.

Status: **To do** · **Ask first** (it clashes with a current rule or is unclear; see the question) · **Done**.

## Now: changes to the prototype

| # | Update | Who asked | Where it lands | Clash or question | Status |
|---|---|---|---|---|---|
| S1 | **Rename "on call" to "shifts"** everywhere learners see it, for clarity. | Karim (Samyak's next step) | Nav, Rotations / OnCall switch, OnCall pages, sign-off copy ("You're on call for"), Progress "On call for", certificate stamp "Signed off · On call", nurse lines, Admin labels | Does the product name **OnCall** stay, with only the mode and its copy becoming "Shifts"? Admin (`#admin`) uses the same words, so tell the Admin chat. | Done 9 Nov: section called Shifts; brand OnCall and "on call" status kept (Samyak) |
| S2 | **Move the nurse to a more visible place, in the middle of the screen.** | Karim | Nurse layer (`Nurse.tsx`), every page outside the simulation | Today she's a corner avatar by rule. "Middle" could mean a nurse card at the top of Home's main column, or the chat opening centred. Which? | Done 9 Nov: nurse bar at the top of every page + full-height chat panel |
| S3 | **Nurse: offer both text and speech.** Learners can read her lines or listen to them. | Karim | Nurse chat and tips; a setting in Settings | None. Reuse the speaker pattern from the doctor's-voice picker. Real voice comes later. | Done 9 Nov: speaker on every line, Voice on/off, Settings → Nurse’s voice |
| S4 | **AI feedback on mistakes, spoken or conversational,** instead of only static guides: the learner can hear or ask about what went wrong. | Karim; Samyak agreed; Mohib decides the build | Debrief, "What didn't work" and the Breakdown | Rules ban sparkle "AI" icons: present it as the professor explaining, not as an AI feature. Design only; mark the source as Mohib's call. | Done 9 Nov (prototype answers from the debrief text): Hear the professor explain · Ask about this |
| S5 | **More references and papers** on the rotation pages, starting with Gastroenterology. | Karim | Rotation materials and debrief reading; authored in Admin → Materials | Needs real citations from faculty. Design the reference list (title, source, year, link) with placeholders until then. | Done 9 Nov: References and papers on the rotation page; 6 starter references for Gastroenterology (faculty to confirm) |
| S6 | **Competency maps show overall progress, not single patients.** | Karim | Home, Rotations, Patient page, Debrief radar | Which map was meant? The patient page and debrief show one patient's scores by design. Make those show the rotation's overall shape, with this patient's visit on top? | Done 9 Nov: Karim misread the rotation map; labels now say “whole rotation” and “This patient’s map” |
| S7 | **Clinical habits becomes an activity index**: a graph of consistency over days, based on hours inside cases. Karim's starting point: 3 hours a day for 5 days, with missed days able to be made up. | Karim (he defines the formula) | Progress → Clinical habits, Home's This week, maybe certificates | **Clashes with a core rule:** "Visits are the only measure. Never mention time to learners. No timers." Options: (a) keep visits for learners and use time only for the index score, never shown as hours; (b) change the rule. Wait for Karim's formula either way. | Done 9 Nov as a working draft (hours per day chart, index 0–100); waiting on Karim’s formula |
| S8 | **Clinical habits index on certificates and in AI feedback.** | Karim | Certificate, e-portfolio, debrief | Depends on S7. | Done 9 Nov: on certificates and e-portfolio when the learner turns it on (off by default) |
| S9 | **Regional pricing** for the membership tiers. | Discussed by the team | Plans and checkout | Which regions and prices? Today's prices are examples (CA$19 a month, CA$149 a year). | Done 9 Nov with example regions and prices; real ones to set |

Kept as shown (the team liked them): the competency map with graph and numbers, Progress (improvement over time, sorting, patient history, certificates), the e-portfolio, the content library, the Rotations and On call split.

## Next: tools

| # | Update | Who asked | Notes | Status |
|---|---|---|---|---|
| T1 | **Authoring tool rough draft**: set up cases, add rotations, **add certificates**. Mohib starts from Samyak's draft. | Meeting next step | Already built at `#admin` (`10_Admin_Tool_Brief.md`). **Missing: certificates.** Admin needs to set up what each rotation's certificate says (title, rule, sign-off wording, maybe the habits index) and preview it. Hand this to the Admin chat. | Done (9 Nov): Admin → Certificates sets the wording, the stamp and each rotation's title, with a preview; the learner site uses it. Habits index waits for S7/S8. |
| T2 | **LMS prototype** (CGME syllabus, links and questions on CyberPatient), after the shifts work. | Meeting next step | A separate project. Karim is reorganising the CGME files in Google Drive; Mohib moves them to AWS later. Not part of this prototype yet. | Later |

## Waiting on others
- **Karim:** the activity index formula (S7); level-three content, starting with Cardiology (Word documents, to Mohib).
- **Mohib:** whether AI feedback uses ChatGPT or another model (S4); the staging migration.
- **Faculty:** references and papers per rotation (S5).
