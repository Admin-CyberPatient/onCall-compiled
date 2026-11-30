// The visit's overall score for OnCall (30 Nov, merge): the plain average of every scored page the learner answered,
// from the made-up answer key in data.ts (score() in state.tsx). Pages left unanswered count as 0, so a visit that
// skips ahead scores low. OnCall turns it into the nearest score band for the debrief (data/bands.ts nearestBand).
// In production the server scores the visit (docs/simulation/10-backend-integration.md).
import { STEPS } from './data'
import { score, type Answers } from './state'

export function visitScore(answers: Answers): number {
  const marks = STEPS.map((s) => score(s, answers[s.id])).filter((n): n is number => n !== null)
  if (!marks.length) return 0
  return Math.round(marks.reduce((a, b) => a + b, 0) / marks.length)
}
