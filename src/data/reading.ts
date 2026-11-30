// The debrief's Reading tab (19 Nov, Samyak: "a new section for the debrief where all the reading materials and notes
// would live… it should also include references… acknowledge where we got our assets from").
// Simplified the same day (Samyak: "the reading one needs to be much simpler… what is the second point talking about?
// If it's about the chart, why is it not inside… the documentation section?… I don't know if we need learning
// objectives"): three parts only.
// 1. Read next: published papers and guidelines about this patient's condition, each with the professor's one-line
//    reason. Never advice on a skill (that's the skill's own feedback). 2. References: the case's sources, then the
//    standard the feedback follows. 3. Credits.
// Illustrative for the prototype: the six real cases have empty `references`, so the case sources below are stand-ins,
// and the readings and reasons are written by hand here (docs/current/11_Backend_Handoff.md, "The debrief's Reading section").
// 20 Nov (Samyak): the professor recommends external links the AI picks for what the learner needs most, but only from
// trusted sites (NIH, Mayo and the like), and learners can report a bad pick. After his links he points to the
// rotation's library materials in one line. Then Credits (the people who wrote and peer reviewed the case, et al.,
// and a note for educators), and References last.
import type { DebriefContent } from './content'
import type { Material } from '../types'

/** A case source or a standard: the case file's `references` shape ({ label, link }). */
export interface CaseRef { label: string; link?: string }

/** One paper or guideline to read after the visit. */
export interface Pick {
  kind: 'Review' | 'Guideline' | 'Criteria' | 'Paper' | 'Reading'
  title: string
  /** Who published it, and the year: "May A et al. Nature Reviews Disease Primers, 2018". */
  source?: string
  url?: string
  /** The professor's reason, first person, about this patient: what to look for in it. */
  why: string
  /** What he says about it on the walkthrough (names it the way he'd say it aloud); else its title and `why`. */
  say?: string
}

export interface ReadingView {
  /** His one line above the readings, first person. */
  lead: string
  picks: Pick[]
  caseRefs: CaseRef[]
  standardRefs: CaseRef[]
  /** His line about the rotation's library materials, and the materials (the rotation's study items). */
  libraryLine: string
  library: Material[]
  people: Person[]
}

/** The only sites the professor may recommend from (20 Nov). In production the AI searches within these, the server
 *  checks the link opens, and learners can report a pick (11 Backend handoff, Reading: AI picks). Matched on the
 *  link's host, or a host ending in ".<domain>". */
export const TRUSTED: { domain: string; name: string }[] = [
  { domain: 'nih.gov', name: 'National Institutes of Health' },
  { domain: 'medlineplus.gov', name: 'MedlinePlus' },
  { domain: 'cdc.gov', name: 'CDC' },
  { domain: 'who.int', name: 'World Health Organization' },
  { domain: 'mayoclinic.org', name: 'Mayo Clinic' },
  { domain: 'nice.org.uk', name: 'NICE' },
  { domain: 'cochranelibrary.com', name: 'Cochrane Library' },
  { domain: 'merckmanuals.com', name: 'Merck Manuals' },
  { domain: 'aafp.org', name: 'American Academy of Family Physicians' },
  { domain: 'nejm.org', name: 'NEJM' },
  { domain: 'thelancet.com', name: 'The Lancet' },
  { domain: 'bmj.com', name: 'BMJ' },
  { domain: 'jamanetwork.com', name: 'JAMA Network' },
  { domain: 'cmaj.ca', name: 'CMAJ' },
  { domain: 'nature.com', name: 'Nature' },
  { domain: 'doi.org', name: 'A published paper' },
  { domain: 'ichd-3.org', name: 'International Headache Society' },
]
/** The trusted site a link belongs to, or null. */
export function trustedSource(url: string | undefined): { domain: string; name: string } | null {
  if (!url) return null
  let host = ''
  try { host = new URL(url).hostname.replace(/^www\./, '') } catch { return null }
  return TRUSTED.find((t) => host === t.domain || host.endsWith('.' + t.domain)) ?? null
}

/** One person who wrote or peer reviewed the case. `lead`: shown before et al. (at most three). */
export interface Person { name: string; credentials?: string; org: string; role: 'Authored' | 'Peer reviewed'; date: string; lead?: boolean }

/** What he says about the library, the same for every patient (one shared recording, like the sign-off). 20 Nov
 *  (Samyak: "just let them know that you can also look at the library… for more information about this case or this
 *  rotation"): it points at the library as a whole, not at each item. */
export const LIBRARY_LINE = 'Besides what I’ve picked for you, your library has more on this rotation. These are a good place to start.'
/** The same, when he has no readings of his own for this patient (written only: there is no Reading section on the call). */
export const LIBRARY_LINE_ALONE = 'Your library has more on this rotation. These are a good place to start.'

/** Who wrote and reviewed the case. Prototype placeholder, the same for every patient: the first person is from
 *  Samyak's sample card (20 Nov), the rest are made up. In production each case lists its own (09: credits.people). */
const PEOPLE: Person[] = [
  { name: 'Karim Qayumi', credentials: 'MD, PhD', org: 'University of British Columbia', role: 'Authored', date: '2026-01-08', lead: true },
  { name: 'Hana Rezaei', credentials: 'MD, FRCPC', org: 'CyberPatient clinical team', role: 'Peer reviewed', date: '2026-02-03', lead: true },
  { name: 'Daniel Okafor', credentials: 'MD', org: 'CyberPatient clinical team', role: 'Authored', date: '2026-01-08', lead: true },
  { name: 'Lina Moreau', credentials: 'RN, MSN', org: 'CyberPatient clinical team', role: 'Authored', date: '2026-01-12' },
  { name: 'Arjun Mehta', credentials: 'MD', org: 'CyberPatient clinical team', role: 'Peer reviewed', date: '2026-02-03' },
  { name: 'Emily Chen', credentials: 'PharmD', org: 'CyberPatient clinical team', role: 'Peer reviewed', date: '2026-02-05' },
]

const ICHD3: CaseRef = { label: 'Headache Classification Committee of the International Headache Society. The International Classification of Headache Disorders, 3rd edition. Cephalalgia. 2018;38(1):1–211.', link: 'https://ichd-3.org/' }
const MCC: CaseRef = { label: 'Medical Council of Canada. Examination objectives overview. Retrieved January 31, 2022.', link: 'https://mcc.ca/objectives/' }
const WHOCC: CaseRef = { label: 'WHO Collaborating Centre for Drug Statistics Methodology. ATC/DDD index 2022. Retrieved January 31, 2022.', link: 'https://www.whocc.no/atc_ddd_index/' }

const CASES: Record<string, { lead?: string; picks?: Pick[]; refs: CaseRef[] }> = {
  'peter-white': {
    lead: 'You got Peter’s diagnosis right. Before your next patient with a headache, I’d read these two.',
    picks: [
      { kind: 'Review', title: 'Cluster headache', source: 'May A et al. Nature Reviews Disease Primers, 2018', url: 'https://doi.org/10.1038/nrdp.2018.6',
        why: 'Read the section on preventive treatment, which would cut how often Peter’s attacks come.',
        say: 'The first is a review of cluster headache. Read the section on preventive treatment, which would cut how often Peter’s attacks come.' },
      { kind: 'Criteria', title: 'International Classification of Headache Disorders, 3rd edition: 3.1 Cluster headache', source: 'International Headache Society. Cephalalgia, 2018', url: 'https://ichd-3.org/',
        why: 'Check Peter’s story against these criteria. It shows which of your questions earned the diagnosis.',
        say: 'The second is the international classification of headaches. Check Peter’s story against its criteria for cluster headache. It shows which of your questions earned the diagnosis.' },
    ],
    refs: [MCC, ICHD3, WHOCC],
  },
  'melissa-moore': {
    lead: 'Before your next patient with a headache, I’d read this.',
    picks: [
      { kind: 'Criteria', title: 'International Classification of Headache Disorders, 3rd edition: 1. Migraine', source: 'International Headache Society. Cephalalgia, 2018', url: 'https://ichd-3.org/',
        why: 'Check Melissa’s story against these criteria, and look at what would have made you worry it was something else.',
        say: 'It’s the international classification of headaches. Check Melissa’s story against its criteria for migraine, and look at what would have made you worry it was something else.' },
    ],
    refs: [MCC, ICHD3, WHOCC],
  },
  'muhanad-kattan': {
    lead: 'Before your next patient with a sore throat, I’d read this.',
    picks: [
      { kind: 'Paper', title: 'A clinical score to reduce unnecessary antibiotic use in patients with sore throat', source: 'McIsaac WJ et al. CMAJ, 1998', url: 'https://www.cmaj.ca/content/158/1/75',
        why: 'This is the score behind who needs a strep test and who needs antibiotics. Work it out for Muhanad.',
        say: 'It’s the paper behind the sore throat score: who needs a strep test, and who needs antibiotics. Work it out for Muhanad.' },
    ],
    refs: [MCC, WHOCC],
  },
  'emiliano-paris': {
    lead: 'Before your next patient with a cough like Emiliano’s, I’d read this.',
    picks: [
      { kind: 'Guideline', title: 'Canadian clinical practice guidelines for acute and chronic rhinosinusitis', source: 'Desrosiers M et al. Allergy, Asthma & Clinical Immunology, 2011', url: 'https://doi.org/10.1186/1710-1492-7-2',
        why: 'Read when antibiotics help and when they don’t. That was the decision with Emiliano.',
        say: 'It’s the Canadian guideline on sinusitis. Read when antibiotics help and when they don’t. That was the decision with Emiliano.' },
    ],
    refs: [MCC, WHOCC],
  },
  'shadi-maha': { refs: [MCC, WHOCC] },
  'adha-hunt': { refs: [MCC, WHOCC] },
  'donna-williams': { refs: [MCC, WHOCC] },
}

/** The standard every debrief's feedback follows. */
const STANDARD: CaseRef[] = [
  { label: 'Association of American Medical Colleges. Core Entrustable Professional Activities for Entering Residency: toolkits for the 13 Core EPAs. 2017.' },
  { label: 'Association of Faculties of Medicine of Canada. Entrustable Professional Activities for the Transition from Medical School to Residency. 2016.' },
]

/** The Reading tab for one patient: hand-picked readings, else the case's own reading list (its note as the reason). */
// 20 Nov (Samyak: "do we need these?"): the other credit lines are gone. The CyberPatient line credited the platform to
// itself; the fictional professor and the AI-written feedback are said once, in How this feedback was made.
export function readingFor(id: string, c: DebriefContent, first: string, library: Material[] = []): ReadingView {
  const own = CASES[id]
  // A pick keeps its link only if it is on a trusted site (in production nothing else reaches the page).
  const picks: Pick[] = (own?.picks ?? c.reading.slice(0, 3).map((r): Pick => ({ kind: 'Reading', title: r.title, why: r.note })))
    .map((p) => (p.url && !trustedSource(p.url) ? { ...p, url: undefined } : p))
  const lead = own?.lead ?? (picks.length ? `Before your next patient like ${first}, I’d read ${picks.length === 1 ? 'this' : 'these'}.` : `I don’t have anything for you to read on ${first} yet.`)
  return {
    lead,
    picks,
    caseRefs: own?.refs ?? [],
    standardRefs: STANDARD,
    libraryLine: picks.length ? LIBRARY_LINE : LIBRARY_LINE_ALONE,
    library: library.slice(0, 4),
    people: PEOPLE,
  }
}
