// Generates src/data/countries.json from the world-countries package and the
// bundled SVG map. Run with `npm run data` after upgrading either of them.
//
// Country data: world-countries (https://github.com/mledoze/countries), ODbL-1.0.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathBox } from './path-box.mjs'

const source = JSON.parse(
  readFileSync(new URL('../node_modules/world-countries/countries.json', import.meta.url))
)
const svg = readFileSync(new URL('../src/assets/world.svg', import.meta.url), 'utf8')

const shapes = new Map(
  [...svg.matchAll(/<path\s([^>]*?)\/>/gs)].map(([, attrs]) => [
    attrs.match(/\bid="([^"]+)"/)[1],
    attrs.match(/\bd="([^"]+)"/)[1]
  ])
)

// UN members plus the two observer states, Taiwan and Kosovo.
const sovereign = source.filter((c) => c.unMember || ['VA', 'PS', 'TW', 'XK'].includes(c.cca2))
const codeByCca3 = new Map(sovereign.map((c) => [c.cca3, c.cca2]))

const extraNames = {
  AE: ['UAE', 'Emirates'],
  AG: ['Antigua'],
  BA: ['Bosnia'],
  CD: ['Democratic Republic of the Congo', 'Democratic Republic of Congo', 'DRC', 'Congo Kinshasa'],
  CF: ['CAR'],
  CG: ['Congo', 'Congo Republic', 'Congo Brazzaville'],
  CV: ['Cabo Verde'],
  CZ: ['Czech Republic'],
  DO: ['Dominican Rep'],
  FM: ['Federated States of Micronesia'],
  GB: ['UK', 'Britain', 'Great Britain'],
  KN: ['St Kitts', 'Saint Kitts'],
  MK: ['Macedonia'],
  NL: ['Holland'],
  PG: ['PNG'],
  ST: ['Sao Tome'],
  SZ: ['Swaziland'],
  TL: ['East Timor'],
  TR: ['Turkey'],
  TT: ['Trinidad'],
  US: ['America'],
  VA: ['Vatican', 'Holy See'],
  VC: ['St Vincent', 'Saint Vincent']
}

const capitalOverrides = {
  BO: ['Sucre', 'La Paz'],
  LK: ['Colombo', 'Sri Jayawardenepura Kotte'],
  SZ: ['Mbabane', 'Lobamba']
}

const extraCapitalNames = {
  GT: ['Guatemala'],
  KW: ['Kuwait'],
  KZ: ['Nur-Sultan'],
  MM: ['Nay Pyi Taw'],
  MN: ['Ulaanbaatar'],
  MX: ['Ciudad de Mexico'],
  PA: ['Panama'],
  SM: ['San Marino'],
  UA: ['Kiev'],
  US: ['Washington', 'Washington DC']
}

const languageNames = {
  'Austro-Bavarian German': 'German',
  'Swiss German': 'German',
  Moldavian: 'Romanian',
  'Persian (Farsi)': 'Persian',
  'Norwegian Bokmål': 'Norwegian',
  'Norwegian Nynorsk': 'Norwegian',
  Slovene: 'Slovenian'
}

// Borders are made symmetric so a route works the same in both directions.
const borders = new Map(sovereign.map((c) => [c.cca2, new Set()]))
for (const country of sovereign) {
  for (const cca3 of country.borders) {
    const other = codeByCca3.get(cca3)
    if (!other) continue
    borders.get(country.cca2).add(other)
    borders.get(other).add(country.cca2)
  }
}

const countries = sovereign
  .map((c) => {
    const code = c.cca2
    const d = shapes.get(code)
    if (!d) throw new Error(`No map shape for ${code}`)
    const aliases = [c.name.official, ...c.altSpellings, ...(extraNames[code] ?? [])].filter(
      // Two-letter entries are ISO codes, and non-Latin spellings cannot be typed here.
      (n) => n.length > 2 && /^[\p{Script=Latin}\p{M}\s'’.,()&-]+$/u.test(n)
    )
    return {
      code,
      name: c.name.common,
      aliases: [...new Set(aliases)].filter((n) => n !== c.name.common),
      capitals: capitalOverrides[code] ?? c.capital,
      capitalAliases: extraCapitalNames[code] ?? [],
      region: c.region,
      subregion: c.subregion,
      languages: [...new Set(Object.values(c.languages).map((l) => languageNames[l] ?? l))],
      borders: [...borders.get(code)].sort(),
      latlng: c.latlng,
      area: c.area,
      box: pathBox(d)
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

writeFileSync(
  new URL('../src/data/countries.json', import.meta.url),
  '[\n' + countries.map((c) => JSON.stringify(c)).join(',\n') + '\n]\n'
)
console.log(`Wrote ${countries.length} countries`)
