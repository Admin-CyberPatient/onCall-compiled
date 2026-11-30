// Which OnCall patients open the simulation.
// 30 Nov, Samyak: every patient's Start opens the simulation, to show what the visit looks like for any patient. The
// simulation has one real case, Daniel Carter (daniel.ts), so every patient plays Daniel's case inside: start Shadi Maha
// and the visit is Daniel's. This is a prototype stand-in only. In production the platform serves each patient's own
// case (docs/DEVELOPER_DECISIONS.md, S2). Eric Thompson is a dummy case that can only be picked from the simulation's
// prototype bar.
export const hasSimulation = (id: string | undefined) => !!id
