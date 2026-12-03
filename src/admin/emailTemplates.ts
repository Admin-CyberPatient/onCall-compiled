// Emails (Samyak, 3 Dec: "add a section for emails where we can craft emails and format emails before we send it to
// people"). The templates OnCall sends, in four groups, written in a small markup the Emails page formats and previews.
// Prototype only: nothing is sent. Send test and Send record a line in the template's history (11_Backend_Handoff.md,
// "Emails"): production sends through the email service, fills the placeholders per learner, and handles unsubscribes.
import { PLAN_LABEL } from './people'

export type EmailGroup = 'account' | 'billing' | 'progress' | 'announce'
export const EMAIL_GROUPS: { id: EmailGroup; label: string; note: string }[] = [
  { id: 'account', label: 'Account', note: 'Sent by the system when an account changes. Every learner gets these; they can’t turn them off.' },
  { id: 'billing', label: 'Plan and billing', note: 'Sent when a plan or payment changes. Institution learners never get these.' },
  { id: 'progress', label: 'Progress nudges', note: 'From the charge nurse, about patients and rotations. Learners can turn these off.' },
  { id: 'announce', label: 'Announcements', note: 'One-off emails you write and send to everyone or a group.' },
]

/** Who an announcement goes to. */
export type Audience = 'everyone' | 'free' | 'trial' | 'premium' | 'institution'
export const AUDIENCES: { id: Audience; label: string }[] = [
  { id: 'everyone', label: 'Everyone' },
  ...(['free', 'trial', 'premium', 'institution'] as const).map((id) => ({ id, label: `${PLAN_LABEL[id]} learners` })),
]

export interface EmailTemplate {
  id: string
  group: EmailGroup
  /** The template's name in the Admin. */
  name: string
  /** When it goes out (system emails), for the Admin only. */
  when: string
  /** Who it's from, as the inbox shows it. */
  from: string
  subject: string
  /** The grey line inboxes show after the subject. */
  preheader: string
  /** The body in the Emails markup (see MARKUP_HELP). */
  body: string
  /** The one button, if any. */
  button: { label: string; link: string } | null
  /** Announcements only. */
  audience?: Audience
  /** Sends and test sends (faked). */
  sent?: { at: string; to: string; count: number; test: boolean }[]
  /** Announcements: true once sent; the copy then stays as it went out. */
  done?: boolean
}

/** The placeholders the email service fills, with the preview's sample values. */
export const PLACEHOLDERS: { key: string; means: string; sample: string }[] = [
  { key: 'first_name', means: 'The learner’s first name', sample: 'Aisha' },
  { key: 'plan', means: 'Their plan', sample: 'Premium' },
  { key: 'amount', means: 'What they paid, with currency', sample: 'CA$[Price]' },
  { key: 'trial_end', means: 'The day the trial ends', sample: '17 December' },
  { key: 'patient', means: 'A patient’s name (Progress nudges)', sample: 'Daniel Carter' },
  { key: 'rotation', means: 'A rotation’s name', sample: 'Endocrinology' },
  { key: 'visits', means: 'Visits this week', sample: '4' },
  { key: 'goal', means: 'Their weekly visit goal', sample: '5' },
  { key: 'invited_by', means: 'Who invited them (invitations)', sample: 'Dr Patel, University of Calgary' },
  { key: 'link', means: 'The page the button opens', sample: 'https://oncall.cyberpatient.ca/…' },
]
export const MARKUP_HELP = '**bold**, [link text](https://…), a line starting “# ” is a heading, lines starting “- ” are a list, a blank line starts a new paragraph, {{first_name}} is filled in for each learner.'

const SITE = 'https://oncall.cyberpatient.ca'
const TEAM = 'OnCall by CyberPatient'
const GRACE = 'Grace, charge nurse at OnCall'

export const DEFAULT_EMAILS: EmailTemplate[] = [
  // Account
  { id: 'welcome', group: 'account', name: 'Welcome', when: 'Right after sign-up', from: TEAM, subject: 'Welcome to OnCall, {{first_name}}',
    preheader: 'Your first patient is waiting on the ward.',
    body: 'Hi {{first_name}},\n\nWelcome to OnCall. You’ll see real CyberPatient patients, one visit at a time, with your professor beside you while you learn.\n\n# What happens next\n- Your first patient shows what you already know.\n- Your professor helps you with the next one.\n- Then you take more on yourself, until you’re ready for shifts.\n\nGrace, the charge nurse, has your first patient ready.',
    button: { label: 'See your first patient', link: SITE + '/#home' } },
  { id: 'verify', group: 'account', name: 'Verify email', when: 'Right after sign-up, and when they change their email', from: TEAM, subject: 'Confirm your email for OnCall',
    preheader: 'One click and you’re set.',
    body: 'Hi {{first_name}},\n\nPlease confirm this is your email address, so we can send your certificates and let you back in if you forget your password.\n\nIf you didn’t sign up for OnCall, you can ignore this email.',
    button: { label: 'Confirm my email', link: '{{link}}' } },
  { id: 'reset', group: 'account', name: 'Password reset', when: 'When they ask to reset their password', from: TEAM, subject: 'Reset your OnCall password',
    preheader: 'The link works once.',
    body: 'Hi {{first_name}},\n\nSomeone asked to reset the password for your OnCall account. If it was you, choose a new one below. The link works once.\n\nIf it wasn’t you, ignore this email: your password stays as it is.',
    button: { label: 'Choose a new password', link: '{{link}}' } },
  { id: 'invite', group: 'account', name: 'Invitation', when: 'When an institution adds a learner', from: TEAM, subject: '{{invited_by}} has invited you to OnCall',
    preheader: 'Your place is ready.',
    body: 'Hi {{first_name}},\n\n**{{invited_by}}** has given you a place on OnCall, a virtual hospital where you practise on real CyberPatient patients.\n\nYour rotations are set up already. Accept the invitation to choose a password and meet your first patient.',
    button: { label: 'Accept the invitation', link: '{{link}}' } },
  // Plan and billing
  { id: 'trial-start', group: 'billing', name: 'Trial started', when: 'When a trial starts', from: TEAM, subject: 'Your OnCall trial has started',
    preheader: 'Everything is open until {{trial_end}}.',
    body: 'Hi {{first_name}},\n\nYour trial is on. Until **{{trial_end}}** you have everything Premium has:\n- Every patient in every rotation\n- Your professor’s feedback on every skill\n- Certificates, and shifts once you earn one\n\nWe’ll email you before it ends.',
    button: { label: 'Back to OnCall', link: SITE + '/#home' } },
  { id: 'trial-end', group: 'billing', name: 'Trial ending', when: 'Three days before the trial ends', from: TEAM, subject: 'Your OnCall trial ends on {{trial_end}}',
    preheader: 'Keep your patients and progress with Premium.',
    body: 'Hi {{first_name}},\n\nYour trial ends on **{{trial_end}}**. Your patients, scores and certificates stay with you whatever you choose.\n\nWith Premium you keep seeing Supervised and Independent patients, your professor’s feedback and shifts. On the free plan you keep the first patients of each rotation.',
    button: { label: 'See plans', link: SITE + '/#plans' } },
  { id: 'receipt', group: 'billing', name: 'Receipt', when: 'After every payment', from: TEAM, subject: 'Your OnCall receipt',
    preheader: '{{plan}}: {{amount}}',
    body: 'Hi {{first_name}},\n\nThanks for your payment.\n\n- Plan: **{{plan}}**\n- Paid: **{{amount}}**\n\nYou can change or cancel your plan any time from your account.',
    button: { label: 'Your account', link: SITE + '/#account' } },
  { id: 'cancelled', group: 'billing', name: 'Plan cancelled', when: 'When they cancel', from: TEAM, subject: 'Your OnCall plan is cancelled',
    preheader: 'You keep everything you’ve done.',
    body: 'Hi {{first_name}},\n\nYour {{plan}} plan is cancelled. It stays open until the end of what you’ve paid for, then moves to the free plan.\n\nYour patients, scores and certificates stay with you. You can come back any time.',
    button: { label: 'Your account', link: SITE + '/#account' } },
  // Progress nudges (from the charge nurse: she runs the ward)
  { id: 'weekly', group: 'progress', name: 'Weekly summary', when: 'Every Monday, if they saw a patient last week', from: GRACE, subject: 'Your week on the ward: {{visits}} visits',
    preheader: 'Here’s where you are.',
    body: 'Hi {{first_name}},\n\nYou saw **{{visits}} of {{goal}}** patients last week. You’re on **{{rotation}}**.\n\nI’ve got your next patient ready when you are.',
    button: { label: 'See your next patient', link: SITE + '/#home' } },
  { id: 'waiting', group: 'progress', name: 'Patient waiting', when: 'When a visit has been paused for a while', from: GRACE, subject: '{{patient}} is still waiting for you',
    preheader: 'Pick up where you stopped.',
    body: 'Hi {{first_name}},\n\n{{patient}} is still on the ward. Your visit is saved where you stopped, so you can pick it up straight away.',
    button: { label: 'Back to {{patient}}', link: '{{link}}' } },
  { id: 'certificate', group: 'progress', name: 'Certificate earned', when: 'When they earn a rotation’s certificate', from: GRACE, subject: 'You’ve earned your {{rotation}} certificate',
    preheader: 'You’re on call for {{rotation}} now.',
    body: 'Hi {{first_name}},\n\nWell done: every skill in **{{rotation}}** is at the target. Your certificate is ready to download and share.\n\nYou’re on call for {{rotation}} now, so its patients can turn up on your shifts.',
    button: { label: 'See your certificate', link: SITE + '/#portfolio' } },
  { id: 'new-shift', group: 'progress', name: 'New shift ready', when: 'When a new shift is ready', from: GRACE, subject: 'A new shift is ready for you',
    preheader: 'New patients on the ward.',
    body: 'Hi {{first_name}},\n\nA new shift is ready, with patients from the rotations you’re on call for. I’ve put the most urgent one first.',
    button: { label: 'Start your shift', link: SITE + '/#oncall' } },
  // Announcements
  { id: 'announce-blank', group: 'announce', name: 'New announcement', when: 'Sent when you choose', from: TEAM, subject: '', preheader: '',
    body: 'Hi {{first_name}},\n\n', button: null, audience: 'everyone' },
]

/** Sample learners per audience, for the prototype's fake send count. */
export const AUDIENCE_SIZE: Record<Audience, number> = { everyone: 1248, free: 612, trial: 141, premium: 309, institution: 186 }

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
/** Fill the placeholders with the preview's samples. */
export const fillSample = (t: string) => t.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k: string) => PLACEHOLDERS.find((p) => p.key === k)?.sample ?? m)
/** Placeholders the email service doesn't know. */
export const unknownPlaceholders = (t: string) => [...t.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).filter((k) => !PLACEHOLDERS.some((p) => p.key === k))
/** Inline markup: escaped, then bold and links (http and https only). */
function inlineHtml(t: string) {
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')
}
/** The body markup as email HTML (paragraphs, headings, lists). */
export function bodyHtml(body: string): string {
  return body.split(/\n{2,}/).map((para) => {
    const lines = para.split('\n').filter((l) => l.trim())
    if (!lines.length) return ''
    const out: string[] = []
    let list: string[] = []
    const flush = () => { if (list.length) out.push(`<ul>${list.map((x) => `<li>${inlineHtml(x)}</li>`).join('')}</ul>`); list = [] }
    let text: string[] = []
    const flushText = () => { if (text.length) out.push(`<p>${text.map(inlineHtml).join('<br>')}</p>`); text = [] }
    for (const l of lines) {
      if (/^#\s+/.test(l)) { flushText(); flush(); out.push(`<h2>${inlineHtml(l.replace(/^#\s+/, ''))}</h2>`) }
      else if (/^-\s+/.test(l)) { flushText(); list.push(l.replace(/^-\s+/, '')) }
      else { flush(); text.push(l) }
    }
    flushText(); flush()
    return out.join('')
  }).join('')
}
/** The body as plain text, for the text part of the email. */
export const bodyText = (body: string) => body.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)').replace(/^#\s+/gm, '')
