// The names under the exam tool tiles in the OnCall look (25 Nov, Samyak: add the tools' names). The tiles are narrow
// (about 48 px in the middle column at 1280), so vital signs use the short forms clinicians write in a chart
// (BP, Resp., Temp., SpO₂); the full name is the button's label and shows on hover. A soft hyphen (\u00ad) lets
// "Ophthalmoscope" break onto two lines.
const NAMES: Record<string, string> = {
  superficial: 'Superficial palpation', deep: 'Deep palpation', percussion: 'Percussion', auscultation: 'Auscultation',
  pulse: 'Pulse', bp: 'Blood pressure', resp: 'Respiration', temp: 'Temperature', spo2: 'Oxygen saturation', ecg: 'Oxygen saturation', weight: 'Weight',
  rotate: 'Rotate', lie: 'Lie down', ophth: 'Ophthalmo\u00adscope', otoscope: 'Otoscope', speculum: 'Nasal speculum', depressor: 'Tongue depressor',
  hammer: 'Reflex hammer', penlight: 'Penlight',
}
/** The name under a tool tile. Lie down / Sit up and Zoom / Zoom out keep the label they're given. */
export const toolName = (id: string, label: string) => NAMES[id] ?? label
