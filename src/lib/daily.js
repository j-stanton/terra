import { seededRandom, shuffle } from './random.js'

const DAY_MS = 86400000

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const dayNumber = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / DAY_MS)

/**
 * The puzzle for a date. Countries are walked in a fixed shuffled order, so
 * none repeats until all have appeared. Microstates are left out: their
 * outlines are too coarse to recognise.
 */
export function dailyCountry(countries, key) {
  const pool = countries.filter((c) => c.area >= 1000).sort((a, b) => a.code.localeCompare(b.code))
  const order = shuffle(pool, seededRandom('genoquiz-daily'))
  return order[dayNumber(key) % order.length]
}

/** Consecutive days won, counting back from today (or yesterday if unplayed). */
export function streak(history, today = dateKey()) {
  let day = dayNumber(today)
  if (!history[today]?.done) day--
  let count = 0
  while (history[new Date(day * DAY_MS).toISOString().slice(0, 10)]?.won) {
    count++
    day--
  }
  return count
}

/** Spoiler-free summary to paste to friends. */
export function shareText(key, results, won, maxGuesses) {
  const squares = results.map(({ percent }) => {
    const green = Math.floor(percent / 20)
    const yellow = percent - green * 20 >= 10 && green < 5 ? 1 : 0
    return '🟩'.repeat(green) + '🟨'.repeat(yellow) + '⬛'.repeat(5 - green - yellow)
  })
  const score = won ? results.length : 'X'
  return [`GenoQuiz Daily ${key} ${score}/${maxGuesses}`, ...squares].join('\n')
}
