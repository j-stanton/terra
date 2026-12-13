<template>
  <div class="container">
    <h1 class="h3 mb-3">📊 Your stats</h1>

    <div class="row g-3 mb-4">
      <div v-for="(value, label) in summary" :key="label" class="col-6 col-md-3">
        <div class="panel text-center h-100">
          <div class="big">{{ value }}</div>
          <div class="label">{{ label }}</div>
        </div>
      </div>
    </div>

    <h2 class="label">Countries you know, by region</h2>
    <div class="panel mb-4">
      <div v-for="r in regions" :key="r.name" class="mb-2">
        <div class="d-flex justify-content-between small">
          <span>{{ r.name }}</span><span>{{ r.known }}/{{ r.total }}</span>
        </div>
        <div class="progress"><div class="progress-bar" :style="{ width: `${(r.known / r.total) * 100}%` }"></div></div>
      </div>
    </div>

    <h2 class="label">Records</h2>
    <div class="panel mb-4 table-responsive">
      <table v-if="records.length" class="table table-sm mb-0">
        <thead>
          <tr><th>Game</th><th>Settings</th><th class="text-end">Played</th><th class="text-end">Best</th></tr>
        </thead>
        <tbody>
          <tr v-for="r in records" :key="r.key">
            <td>{{ r.game }}</td>
            <td class="text-secondary">{{ r.variant }}</td>
            <td class="text-end">{{ r.played }}</td>
            <td class="text-end">{{ r.best }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="text-secondary mb-0">Play a game and your records will show up here.</p>
    </div>

    <template v-if="missed.length">
      <h2 class="label">Worth another look</h2>
      <p class="mb-4">{{ missed.join(', ') }}</p>
    </template>

    <button type="button" class="btn btn-sm btn-outline-danger" @click="reset">Reset all progress</button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { gameById } from '../games/catalog'
import { BY_CODE, COUNTRIES, REGIONS, inRegion } from '../data'
import { streak } from '../lib/daily'
import { formatTime } from '../composables/useStopwatch'
import { useStatsStore } from '../stores/statsStore'

const stats = useStatsStore()

const summary = computed(() => ({
  'Games played': stats.gamesPlayed,
  'Countries known': `${stats.knownCodes.length}/${COUNTRIES.length}`,
  'Daily streak': streak(stats.data.daily),
  'Daily solved': Object.values(stats.data.daily).filter((d) => d.won).length
}))

const regions = computed(() => {
  const known = new Set(stats.knownCodes)
  return REGIONS.slice(1).map((name) => {
    const all = inRegion(name)
    return { name, total: all.length, known: all.filter((c) => known.has(c.code)).length }
  })
})

const records = computed(() =>
  Object.entries(stats.data.games).map(([key, entry]) => {
    const [id, ...variant] = key.split(':')
    let best = entry.best ?? '–'
    if (entry.bestSeconds !== null) best = `${entry.best} in ${formatTime(entry.bestSeconds)}`
    return { key, game: gameById[id].name, variant: variant.join(', '), played: entry.played, best }
  })
)

const missed = computed(() => stats.missedCodes.map((c) => BY_CODE.get(c).name).sort())

function reset() {
  if (window.confirm('Erase all scores, streaks and progress on this device?')) stats.reset()
}
</script>

<style scoped>
.big {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--accent);
}

.table {
  --bs-table-bg: transparent;
}

.progress {
  height: 8px;
}
</style>
