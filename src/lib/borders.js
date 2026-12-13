import { shuffle } from './random.js'

/** Shortest chain of land neighbours from `from` to `to`, or null. */
export function shortestPath(byCode, from, to) {
  const previous = new Map([[from, null]])
  const queue = [from]
  for (const code of queue) {
    if (code === to) {
      const path = []
      for (let step = to; step; step = previous.get(step)) path.unshift(step)
      return path
    }
    for (const next of byCode.get(code).borders) {
      if (previous.has(next)) continue
      previous.set(next, code)
      queue.push(next)
    }
  }
  return null
}

/** A random start and target whose shortest route needs `min` to `max` moves. */
export function randomRoute(byCode, min = 3, max = 6, random = Math.random) {
  const starts = shuffle(
    [...byCode.values()].filter((c) => c.borders.length),
    random
  )
  for (const start of starts) {
    for (const end of shuffle(starts, random)) {
      const path = shortestPath(byCode, start.code, end.code)
      if (path && path.length - 1 >= min && path.length - 1 <= max) return path
    }
  }
  return null
}
