// Order categories and option lists shared by both patients (26 Nov: Daniel has every page type too).
import type { OrderCategory } from './data'

export const ACTIVITY: OrderCategory = { name: 'Activity', correct: 'Bed Rest | Complete Bed Rest', groups: [
  { label: 'Active', type: 'radios', options: ['Activity as Tolerated', 'Bed Rest with Bathroom Privileges', 'Up and About with Assistance', 'Up and About without Assistance', 'Day Pass', 'Non-Weight Bearing', 'Full Weight Bearing', 'Ambulation / No Restriction', 'Head of Bed Elevated', 'Restricted Physical Activity'] },
  { label: 'Bed Rest', type: 'radios', options: ['Complete Bed Rest', 'Bed Rest with Bathroom Privileges', 'Head of Bed Elevated'] },
] }
export const DIET: OrderCategory = { name: 'Diet', correct: 'NPO', groups: [
  { label: 'NPO', type: 'none' },
  { label: 'Non NPO', type: 'radios', options: ['Diet As Tolerated/No Restriction', 'Sips Only', 'Clear fluid (CF)', 'Thickened Fluid', 'Advancing Diet', 'Diabetic Diet', 'Cardiac Diet', 'Renal Diet', 'Total Parenteral Nutrition (TPN)', 'High Calorie Diet', 'Dash Diet', 'Low Sodium Diet', 'Soft Diet'] },
] }

export const MONITORING: OrderCategory = { name: 'Monitoring', correct: 'Continuous Monitoring', groups: [
  { label: 'Manual Monitoring', type: 'freq' },
  { label: 'Continuous Monitoring', type: 'none' },
  { label: 'Not Required', type: 'none' },
] }
export const RESPIRATORY: OrderCategory = { name: 'Respiratory monitoring', correct: 'Manual Oxygen Therapy | Nasal Prongs', groups: [
  { label: 'Room Air / No Assistance', type: 'none' },
  { label: 'Manual Oxygen Therapy', type: 'radios', options: ['Nasal Prongs', 'Nasal Cannula (NC)', 'Simple Face Mask', 'Non-Rebreather Mask', 'Venturi Mask'] },
  { label: 'Mechanical Ventilation', type: 'radios', options: ['Non-Invasive (CPAP / BiPAP)', 'Invasive (Intubation)'] },
] }
export const OUTPUT: OrderCategory = { name: 'Output Monitoring', correct: 'Output Required', groups: [
  { label: 'Output Required', type: 'none' },
  { label: 'Output Not Required', type: 'none' },
] }
export const GENERAL_ORDERS = [ACTIVITY, DIET, MONITORING, RESPIRATORY, OUTPUT]
export const CONSULTS = ['Cardiology', 'Gastroenterology', 'Respirology', 'Nephrology', 'Neurology', 'General Surgery', 'Cardiac Surgery', 'Endocrinology', 'Psychiatry', 'Physiotherapy', 'Dietitian', 'Social Work']
export const ROOMS = ['ICU', 'CCU', 'Ward Room', 'Emergency', 'Other', 'Discharge']
