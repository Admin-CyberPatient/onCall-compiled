// The patient chart the learner fills in during a visit (11 Nov, Samyak: "they're also filling out the patient chart
// in the case. So we want to show them the patient chart based on what they've filled out so far"). Opened from the
// debrief's Breakdown with View patient chart. Fields the learner left empty say so; nothing is filled in for them.
// Adha Hunt's chart uses her real case file (reference/data/Adha-Hunt-case.json): her answers, vitals and results,
// for the questions and tests her breakdown says were done. Every other patient's chart is built from their breakdown
// (what they did, never what they missed) and marked as a sample. The simulation will supply the real chart
// (11 Backend handoff).
import type { CaseBreakdown } from './breakdowns'
import type { Patient } from '../types'

/** A chart field. `value` null = the learner left it empty. A list shows as lines; `rows` as a small two-column table. */
export interface ChartField { label: string; value: string | string[] | null; rows?: [string, string][] }
export interface ChartSection { title: string; fields: ChartField[] }
export interface PatientChart { sample: boolean; sections: ChartSection[] }

const ADHA: ChartSection[] = [
  { title: 'Presenting complaint', fields: [
    { label: 'In her words', value: '“I’ve been suffering from pain in my stomach for a long time.”' },
  ] },
  { title: 'History of present illness', fields: [
    { label: 'Pain', value: 'Right lower abdomen, a couple of months. Started gradually; comes and goes, a couple of hours at a time. Crampy, dull, sometimes sharp. 4 to 8 out of 10, worse lately. No pain now. Sometimes worse after meals.' },
    { label: 'Bowels', value: 'Going more often, at least three times a day. Loose, watery diarrhea, sometimes constipation. No blood in the stool.' },
    { label: 'Weight', value: 'Lost a couple of pounds. Appetite poor.' },
  ] },
  { title: 'Past, family and social history', fields: [
    { label: 'Past medical history', value: 'No previous illnesses, operations or hospital stays. Vaccinations up to date.' },
    { label: 'Medicines', value: 'None' },
    { label: 'Allergies', value: 'None known' },
    { label: 'Family history', value: 'No one with a similar problem. Family alive and well.' },
    { label: 'Social history', value: 'Bank teller. Doesn’t smoke or drink, no recreational drugs. Jogs every day; no special diet.' },
  ] },
  { title: 'Vital signs', fields: [
    { label: 'Measured', value: null, rows: [
      ['Temperature', '37.8 °C'], ['Pulse', '92 /min'], ['Blood pressure', '105/82 mmHg'], ['Respiratory rate', '11 /min'],
      ['Oxygen saturation', '100%'], ['Weight', '54 kg'], ['Height', '173 cm'], ['BMI', '18.0'],
    ] },
  ] },
  { title: 'Physical examination', fields: [
    { label: 'Abdomen', value: null },
    { label: 'Mouth and throat', value: null },
    { label: 'Perianal', value: null },
  ] },
  { title: 'Investigations', fields: [
    { label: 'Ordered', value: null, rows: [
      ['CBC and differential', 'Hb 106 g/L (low), WBC 13'],
      ['Kidney function', 'BUN 4, creatinine 70'],
      ['Electrolytes', 'Na 140, K 4, Cl 101'],
      ['Liver function', 'ALT 25, AST 22, ALP 48, albumin 44'],
      ['ESR, CRP', 'ESR 16, CRP 24'],
      ['Stool analysis', 'C. difficile negative, culture no growth, WBC 30'],
      ['Colonoscopy with biopsy', 'Pending'],
      ['Iron studies', 'Ferritin 11'],
      ['CT abdomen', 'Pending'],
    ] },
  ] },
  { title: 'Diagnosis', fields: [
    { label: 'Differential', value: ['Crohn’s disease', 'Infection of the small intestine or colon'] },
    { label: 'Final', value: 'Crohn’s disease' },
  ] },
  { title: 'Plan', fields: [
    { label: 'Disposition', value: 'Send home' },
    { label: 'Consultation', value: 'Gastroenterology' },
    { label: 'Medicines', value: ['Prednisolone 50 mg tab, once a day, 7 days', 'Mesalazine'] },
    { label: 'Home orders', value: ['Activity: ambulation, no restriction', 'Diet: as tolerated, no restriction'] },
    { label: 'Follow-up', value: 'Phone call in 1 month' },
  ] },
]

const AUTHORED: Record<string, ChartSection[]> = { 'adha-hunt': ADHA }

/** What the learner put down for a competency: everything they did or chose, never what they missed. */
const chosen = (bd: CaseBreakdown, comp: number, match?: RegExp) =>
  (bd.comps[comp]?.groups ?? []).filter((g) => !match || match.test(g.title))
    .flatMap((g) => g.items).filter((x) => x.mark === 'done' || x.mark === 'alt' || x.mark === 'wrong' || x.mark === 'extra').map((x) => x.text)
const orNull = (xs: string[]) => (xs.length ? xs : null)

export function chartFor(p: Patient, bd: CaseBreakdown): PatientChart {
  if (AUTHORED[p.id]) return { sample: false, sections: AUTHORED[p.id] }
  const diag = chosen(bd, 2, /diagnos/i)
  const tests = chosen(bd, 2, /investig|test/i)
  return {
    sample: true,
    sections: [
      { title: 'Presenting complaint', fields: [{ label: 'In their words', value: `“${p.complaint}”` }] },
      { title: 'History', fields: [{ label: 'Asked about', value: orNull(chosen(bd, 0)) }] },
      { title: 'Examination', fields: [{ label: 'Done', value: orNull(chosen(bd, 1)) }] },
      { title: 'Investigations', fields: [{ label: 'Ordered', value: orNull(tests) }] },
      { title: 'Diagnosis', fields: [{ label: 'Working diagnosis', value: orNull(diag.length ? diag : chosen(bd, 2).filter((x) => !tests.includes(x))) }] },
      { title: 'Plan', fields: [
        { label: 'Where they’re cared for', value: orNull(chosen(bd, 3)) },
        { label: 'Treatment', value: orNull(chosen(bd, 4)) },
        { label: 'Follow-up', value: orNull(chosen(bd, 5)) },
      ] },
    ],
  }
}
