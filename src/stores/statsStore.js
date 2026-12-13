import { defineStore } from 'pinia'
import { computed, reactive, watch } from 'vue'

const STORAGE_KEY = 'genoquiz.v1'

const blank = () => ({ games: {}, mastery: {}, daily: {}, settings: {} })

function load() {
  try {
    return { ...blank(), ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return blank()
  }
}

export const useStatsStore = defineStore('stats', () => {
  const data = reactive(load())

  watch(
    data,
    () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      } catch {
        // Private browsing or a full quota: play on without saving.
      }
    },
    { deep: true }
  )

  /**
   * Records a finished game and reports whether it beat the previous best.
   * `key` separates variants, e.g. "flags:Europe:choice".
   */
  function recordGame(key, score, seconds = null) {
    const entry = (data.games[key] ??= { played: 0, best: null, bestSeconds: null })
    const isBest =
      score > 0 &&
      (entry.best === null ||
        score > entry.best ||
        (score === entry.best && seconds !== null && seconds < entry.bestSeconds))
    entry.played++
    if (isBest) {
      entry.best = score
      entry.bestSeconds = seconds
    }
    return isBest
  }

  /** Tracks which countries the player knows, to drive practice and the atlas. */
  function recordAnswer(code, correct) {
    const entry = (data.mastery[code] ??= { right: 0, wrong: 0, missed: false })
    entry[correct ? 'right' : 'wrong']++
    entry.missed = !correct
  }

  const gamesPlayed = computed(() =>
    Object.values(data.games).reduce((sum, g) => sum + g.played, 0)
  )
  const knownCodes = computed(() =>
    Object.keys(data.mastery).filter((c) => !data.mastery[c].missed)
  )
  const missedCodes = computed(() =>
    Object.keys(data.mastery).filter((c) => data.mastery[c].missed)
  )

  function reset() {
    Object.assign(data, blank())
  }

  return { data, recordGame, recordAnswer, gamesPlayed, knownCodes, missedCodes, reset }
})
