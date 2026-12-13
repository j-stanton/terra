// Forgiving comparison of typed answers.

export function normalize(value) {
  return String(value)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^the /, '')
    .replace(/\bst\b/g, 'saint')
    .replace(/ /g, '')
}

export function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      row[j] = Math.min(row[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost)
    }
    previous = row
  }
  return previous[b.length]
}

const allowedTypos = (key) => (key.length >= 10 ? 2 : key.length >= 5 ? 1 : 0)

/** True when `input` is one of `accepted`, allowing a small typo. */
export function matchesAny(input, accepted) {
  const typed = normalize(input)
  if (!typed) return false
  return accepted.some((answer) => {
    const key = normalize(answer)
    return key === typed || editDistance(typed, key) <= allowedTypos(key)
  })
}

/**
 * Builds a lookup from typed country names to codes.
 * `exact` never guesses. `find` also forgives a typo, but only when exactly one
 * country is close enough, so "Xambia" matches neither Zambia nor Gambia.
 */
export function createMatcher(countries) {
  const keys = new Map()
  // Common names first, so an alias can never take over another country's name.
  for (const c of countries) keys.set(normalize(c.name), c.code)
  for (const c of countries) {
    for (const alias of c.aliases) {
      const key = normalize(alias)
      if (key && !keys.has(key)) keys.set(key, c.code)
    }
  }

  const exact = (input) => keys.get(normalize(input)) ?? null

  const find = (input) => {
    const typed = normalize(input)
    if (!typed) return null
    if (keys.has(typed)) return keys.get(typed)
    let best = Infinity
    let found = new Set()
    for (const [key, code] of keys) {
      const distance = editDistance(typed, key)
      if (distance > allowedTypos(key) || distance > best) continue
      if (distance < best) found = new Set()
      best = distance
      found.add(code)
    }
    return found.size === 1 ? [...found][0] : null
  }

  /** True while the typed text could still grow into one of `codes`. */
  const isPrefixOfAnother = (input, codes) => {
    const typed = normalize(input)
    const own = keys.get(typed)
    for (const [key, code] of keys) {
      if (code !== own && codes.has(code) && key.startsWith(typed)) return true
    }
    return false
  }

  return { exact, find, isPrefixOfAnother }
}
