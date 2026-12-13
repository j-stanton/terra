import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createMatcher, matchesAny } from '../src/lib/text.js'
import { compare } from '../src/lib/geo.js'
import { randomRoute, shortestPath } from '../src/lib/borders.js'
import { QUIZ_KINDS, makeChoices } from '../src/lib/quiz.js'
import { dailyCountry, shareText, streak } from '../src/lib/daily.js'
import { seededRandom } from '../src/lib/random.js'

const countries = JSON.parse(readFileSync(new URL('../src/data/countries.json', import.meta.url)))
const byCode = new Map(countries.map((c) => [c.code, c]))
const matcher = createMatcher(countries)

test('every country can be named by its own name', () => {
  for (const c of countries) assert.equal(matcher.exact(c.name), c.code, c.name)
})

test('names match despite case, accents, aliases and small typos', () => {
  assert.equal(matcher.exact('  cote divoire '), 'CI')
  assert.equal(matcher.exact('USA'), 'US')
  assert.equal(matcher.exact('the gambia'), 'GM')
  assert.equal(matcher.exact('St Lucia'), 'LC')
  assert.equal(matcher.find('Kazakstan'), 'KZ')
})

test('typo tolerance never confuses similar countries', () => {
  assert.equal(matcher.find('Niger'), 'NE')
  assert.equal(matcher.find('Nigeria'), 'NG')
  assert.equal(matcher.find('Iran'), 'IR')
  assert.equal(matcher.find('Iraq'), 'IQ')
  assert.equal(matcher.find('Xambia'), null)
})

test('a name that starts a longer remaining name is held back', () => {
  const all = new Set(countries.map((c) => c.code))
  assert.equal(matcher.isPrefixOfAnother('niger', all), true)
  assert.equal(matcher.isPrefixOfAnother('france', all), false)
  all.delete('NG')
  assert.equal(matcher.isPrefixOfAnother('niger', all), false)
})

test('typed capitals accept spelling variants', () => {
  assert.ok(matchesAny('washington dc', QUIZ_KINDS.capitals.accepted(byCode.get('US'))))
  assert.ok(matchesAny('Kiev', QUIZ_KINDS.capitals.accepted(byCode.get('UA'))))
  assert.ok(matchesAny('cape town', QUIZ_KINDS.capitals.accepted(byCode.get('ZA'))))
  assert.ok(!matchesAny('Sydney', QUIZ_KINDS.capitals.accepted(byCode.get('AU'))))
})

test('multiple choice has four distinct options with exactly one right', () => {
  const random = seededRandom('choices')
  for (const kind of ['flags', 'capitals', 'languages']) {
    for (const c of countries) {
      const choices = makeChoices(kind, c, countries, random)
      assert.equal(new Set(choices.map((o) => o.label)).size, 4, `${kind} ${c.code}`)
      assert.equal(choices.filter((o) => o.correct).length, 1, `${kind} ${c.code}`)
    }
  }
})

test('distance and direction point towards the answer', () => {
  const result = compare(byCode.get('FR'), byCode.get('EG'))
  assert.ok(result.km > 2500 && result.km < 3500)
  assert.equal(result.arrow, '↘️')
  assert.equal(compare(byCode.get('FR'), byCode.get('FR')).percent, 100)
})

test('border routes are shortest and only cross real borders', () => {
  assert.deepEqual(shortestPath(byCode, 'PT', 'FR'), ['PT', 'ES', 'FR'])
  assert.equal(shortestPath(byCode, 'FR', 'JP'), null)
  const random = seededRandom('routes')
  for (let i = 0; i < 50; i++) {
    const route = randomRoute(byCode, 3, 6, random)
    assert.ok(route.length >= 4 && route.length <= 7)
    route.slice(1).forEach((code, j) => assert.ok(byCode.get(route[j]).borders.includes(code)))
  }
})

test('the daily country is stable and does not repeat soon', () => {
  assert.equal(dailyCountry(countries, '2026-12-13').code, dailyCountry(countries, '2026-12-13').code)
  const month = Array.from({ length: 31 }, (_, i) =>
    dailyCountry(countries, `2026-10-${String(i + 1).padStart(2, '0')}`).code
  )
  assert.equal(new Set(month).size, 31)
})

test('streak counts consecutive wins and survives an unplayed today', () => {
  const won = { done: true, won: true }
  const history = { '2026-02-27': won, '2026-02-28': won, '2026-03-01': won }
  assert.equal(streak(history, '2026-03-01'), 3)
  assert.equal(streak(history, '2026-03-02'), 3)
  assert.equal(streak(history, '2026-03-03'), 0)
  assert.equal(streak({ ...history, '2026-03-02': { done: true, won: false } }, '2026-03-02'), 0)
})

test('share text has one row of five squares per guess and no names', () => {
  const text = shareText('2026-12-13', [{ percent: 55 }, { percent: 100 }], true, 6)
  assert.deepEqual(text.split('\n'), ['GenoQuiz Daily 2026-12-13 2/6', '🟩🟩🟨⬛⬛', '🟩🟩🟩🟩🟩'])
})
