// Countries for the account (sign up, About you; Settings). 10 Nov.
/** Countries for the account's About you step. EXAMPLE LIST: production uses the full ISO list (11_Backend_Handoff). */
export const COUNTRIES = ['Australia', 'Bangladesh', 'Brazil', 'Canada', 'China', 'Egypt', 'France', 'Germany', 'Ghana', 'India', 'Ireland', 'Italy', 'Jamaica', 'Japan', 'Kenya', 'Malaysia', 'Mexico', 'Netherlands', 'New Zealand', 'Nigeria', 'Pakistan', 'Philippines', 'Saudi Arabia', 'Singapore', 'South Africa', 'Spain', 'Trinidad and Tobago', 'United Arab Emirates', 'United Kingdom', 'United States']
/** A first guess at the country from the browser's language; the learner can change it. */
export function guessCountry(): string {
  const c = ((typeof navigator !== 'undefined' ? navigator.language : '').split('-')[1] ?? '').toUpperCase()
  return ({ CA: 'Canada', US: 'United States', GB: 'United Kingdom', IN: 'India', AU: 'Australia', IE: 'Ireland', NZ: 'New Zealand', NG: 'Nigeria', PK: 'Pakistan', ZA: 'South Africa' } as Record<string, string>)[c] ?? ''
}
