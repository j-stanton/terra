import { computed } from 'vue'
import { useStatsStore } from '../stores/statsStore'
import { REGIONS } from '../data'

export const regionOption = {
  key: 'region',
  label: 'Region',
  choices: REGIONS.map((r) => ({ value: r, label: r }))
}

/** Setup choices for one game, remembered between visits. */
export function useGameOptions(gameId, defaults) {
  const stats = useStatsStore()
  return computed({
    get: () => ({ ...defaults, ...stats.data.settings[gameId] }),
    set: (value) => (stats.data.settings[gameId] = value)
  })
}
