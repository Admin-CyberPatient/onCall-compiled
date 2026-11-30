// Regional pricing (team showcase, 9 Nov 2026: tiers priced by region).
// EXAMPLE PRICES ONLY: the regions and amounts are placeholders until the team sets them (04_Open_Questions.md).
// Production: the region comes from billing (card country or IP) and prices from the payment provider.
import { useView } from '../state/app'

export interface Region { id: string; label: string; month: number; year: number; fmt: (n: number) => string; free: string }

const money = (sym: string, locale = 'en-CA') => (n: number) => sym + n.toLocaleString(locale)

export const REGIONS: Region[] = [
  { id: 'ca', label: 'Canada', month: 19, year: 149, fmt: money('CA$'), free: 'CA$0' },
  { id: 'us', label: 'United States', month: 15, year: 119, fmt: money('US$', 'en-US'), free: 'US$0' },
  { id: 'uk', label: 'United Kingdom', month: 12, year: 95, fmt: money('£', 'en-GB'), free: '£0' },
  { id: 'eu', label: 'European Union', month: 14, year: 109, fmt: money('€', 'en-IE'), free: '€0' },
  { id: 'in', label: 'India', month: 499, year: 3999, fmt: money('₹', 'en-IN'), free: '₹0' },
  { id: 'row', label: 'Other countries', month: 9, year: 69, fmt: money('US$', 'en-US'), free: 'US$0' },
]

/** A first guess from the browser's language (en-GB → United Kingdom). The learner can change it. */
function guessRegion(): string {
  const tag = (typeof navigator !== 'undefined' ? navigator.language : '').toUpperCase()
  const c = tag.split('-')[1] ?? ''
  if (c === 'CA') return 'ca'
  if (c === 'US') return 'us'
  if (c === 'GB') return 'uk'
  if (c === 'IN') return 'in'
  if (['IE', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'PT', 'AT', 'FI'].includes(c)) return 'eu'
  return 'ca'
}

export function priceOf(id: string) {
  const r = REGIONS.find((x) => x.id === id) ?? REGIONS[0]
  const saving = Math.round((1 - r.year / (r.month * 12)) * 100)
  return { region: r, month: r.fmt(r.month), year: r.fmt(r.year), free: r.free, saving: `Save ${saving}%` }
}

/** The region and its prices, shared by Plans, checkout and Settings. */
export function usePrice() {
  const [region, setRegion] = useView<string>('region', guessRegion())
  return { ...priceOf(region), regionId: region, setRegion }
}
