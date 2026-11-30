# 09 · Content model

Everything the simulation shows comes from one `CaseData` object (`src/simulation/data.ts`). In production this comes from the
platform's case content (the case export), not from bundled TypeScript.

## `CaseData`

```ts
type CaseData = {
  id: string
  patient: { name: string; age: number; sex: string; tag: string }
  rotation: { name: string; key: string | null }   // colour key; null = the app navy (current rule: always navy)
  presentation: string        // "Routine check-up" (patient page)
  reading: string             // the optional reading's title (patient page)
  portrait: string            // image path
  complaint: string           // opening complaint in the patient's words (patient page)
  sections: Section[]         // 'Initial Assessment' | 'Ancillary' | 'Decisions' | 'POD1'…'POD10' | 'Send Home'
  chartTabs: ChartTab[]       // which chart tabs this patient has
  steps: Step[]               // the visit, in order (kinds in 03)
  labs: Record<testName, LabResult>
  optionalAfter: Record<stepId, { choice: string; skip: stepId }>  // an `either` answer that skips the next step
  body?: BodyRegion[]         // exam views, places and findings (patients with body views)
  examRequired: string[]      // exam answer key
}
```

Step types and their fields: `Step` in `src/simulation/data.ts`. History questions: `{ q, a, required?, rel?, lip? }` where
`rel` is the export's relevance (Required / Relevant / Irrelevant) and `lip` the per-letter timings for the talking
mouth. Order categories: `{ name, groups: { label, type: 'radios' | 'freq' | 'none', options? }[], correct? }`
(`correct` as `"Group | Option"`). Lab results: a table (`[field, value, standard, unit][]`) or an image with a
report. Exam: `BodyRegion → views, actions → spots { id, label, view, x, y, finding }` in the 700 × 700 image space.

## Daniel Carter (`src/simulation/daniel.ts`): what's real and what isn't

A real CyberPatient case (Endocrinology), from his case export and his asset folder (images in `public/sim/dc/`).

**Real, from the export:** history answers and their relevance, the timing of each spoken letter, the exam's tools,
views and spots (positions of eyes, ears, nose, mouth, heart points, body-map markers), lab values, the thyroid
ultrasound and its report, which answers are correct, the follow-up.

**Written by hand** (the export has ids only, or nothing): every history question's wording, all exam findings and
vital sign values (a healthy 35-year-old), positions of spots stored as shapes (the export stores a corner, not a
centre), the diagnosis names (fitted to which ids the export marks correct), the 12 recommendation names, lab
reference ranges and units, three extra lab tests (lipids, liver, kidney).

**Sandbox pages** (Samyak: "this is just like a sandbox for us… add all the pages"): Daniel's visit carries every page
type the simulation has, even where his case wouldn't need it: Ancillary, a 5-day hospital stay, every Send home page.
Their answer keys are **placeholders**, and Days 2 to 5 are copies of one hand-written set (`laterDay`).

## Eric Thompson (`src/simulation/data.ts`)

Dummy content copied from screenshots of today's simulation (60-year-old, chest pain, Cardiology). Answers, vital
signs, lab values and the key are made up. Prototype only; useful to see the original exam tool grid layout and the
`either` pages.

## Shared option lists (`src/simulation/orders.ts`)

Activity, diet, monitoring, respiratory and output monitoring, rooms, consultations: the same lists for every patient.
Medicines and fluids lists (`MEDS`, `INPUTS`, `MED_FREQ`) are in `src/simulation/data.ts`.

## For production

- Build the step list from the case's own sections (up to 10 hospital days), with real per-day pages, answer keys,
  monitoring values (including the trend the case should show), and lab flags.
- Serve question wording, findings, vitals and names with the case (next to the ids the export already has).
- Exam media per place (sounds, images, video) for the learner to interpret.
- Per-case content the professor uses (his notes, Help me think lines, recorded clips) as authoring fields.
- Answer keys stay on the server (10).
