import COUNTRIES from './countries.json'
import { createMatcher } from '../lib/text.js'

export { COUNTRIES }
export const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]))
export const matcher = createMatcher(COUNTRIES)

export const REGIONS = ['World', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania']

export const inRegion = (region) =>
  region === 'World' ? COUNTRIES : COUNTRIES.filter((c) => c.region === region)

// Map areas framed when a region is chosen: [x, y, width, height].
export const REGION_BOXES = {
  World: [0, 0, 1009.67, 665.96],
  Africa: [420, 305, 250, 270],
  Americas: [50, 90, 350, 560],
  Asia: [560, 170, 340, 310],
  Europe: [440, 160, 160, 180],
  Oceania: [780, 370, 229, 230]
}
