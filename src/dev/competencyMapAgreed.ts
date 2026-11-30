// The competency map Samyak worked out with the professors (sent as screenshots on 16 Nov: "I had to work with this
// with our professors on this. So I don't want to change this data"). It is the competency map page's starting point,
// so a refresh, a cleared browser or Reset always comes back to it. Keys are `step.sectionType` (dev/caseSections.ts);
// a step mapped day by day falls back to these. Change a line here only when Samyak and the professors change it.
type Comp = 'hx' | 'ex' | 'dm' | 'mg' | 'tx' | 'dc' | 'doc' | 'none'

export const AGREED_ON = '16 Nov 2026'

export const AGREED: Record<string, Comp> = {
  // History taking (2)
  'initial.historyTaking': 'hx',
  'visit.historyTaking': 'hx',

  // Physical examination (2)
  'initial.physicalExam': 'ex',
  'visit.physicalExam': 'ex',

  // Decision making (15)
  'initial.ancillaryCare': 'dm',
  'initial.provisionalDiagnosis': 'dm',
  'decisions.finalDiagnosis': 'dm',
  'decisions.labTests': 'dm',
  'decisions.provisionalDiagnosis': 'dm',
  'decisions.invasiveManagement': 'dm',
  'decisions.ancillaryCare': 'dm',
  'decisions.consultations': 'dm',
  'preop.consultations': 'dm',
  'pod.labTests': 'dm',
  'pod.consultations': 'dm',
  'obs.consultations': 'dm',
  'obs.labTests': 'dm',
  'visit.labTests': 'dm',
  'sendhome.consultations': 'dm',

  // Management (19)
  'ancillary.consultations': 'mg',
  'decisions.hospitalOfficeManagement': 'mg',
  'decisions.managementPlan': 'mg',
  'decisions.followUp': 'mg',
  'pod.hospitalSetting': 'mg',
  'pod.physicalExam': 'mg',
  'pod.historyTaking': 'mg',
  'pod.hospitalOfficeManagement': 'mg',
  'obs.hospitalSetting': 'mg',
  'obs.historyTaking': 'mg',
  'obs.physicalExam': 'mg',
  'obs.hospitalOfficeManagement': 'mg',
  'visit.hospitalOfficeManagement': 'mg',
  'visit.managementPlan': 'mg',
  'sendhome.followUp': 'mg',
  'sendhome.recommendations': 'mg',
  'review.ancillaryCare': 'mg',
  'review.recommendations': 'mg',
  'review.consultations': 'mg',

  // Treatment (22)
  'initial.medications': 'tx',
  'ancillary.generalOrder': 'tx',
  'ancillary.input': 'tx',
  'ancillary.medications': 'tx',
  'ancillary.surgeryPlan': 'tx',
  'decisions.surgeryPlan': 'tx',
  'preop.generalOrder': 'tx',
  'preop.input': 'tx',
  'preop.medications': 'tx',
  'preop.surgery': 'tx',
  'pod.generalOrder': 'tx',
  'pod.medications': 'tx',
  'pod.input': 'tx',
  'pod.surgeryPlan': 'tx',
  'pod.complications': 'tx',
  'pod.surgery': 'tx',
  'obs.medications': 'tx',
  'obs.generalOrder': 'tx',
  'obs.input': 'tx',
  'obs.surgeryPlan': 'tx',
  'sendhome.medications': 'tx',
  'sendhome.homeOrder': 'tx',

  // Discharge and follow-up (0): nothing, as agreed.

  // Documentation (1)
  'oncall.progressNote': 'doc',
}
