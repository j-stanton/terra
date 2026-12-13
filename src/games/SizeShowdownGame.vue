<template>
  <GameShell :game="game" :stats="hud">
    <GameSetup
      v-if="phase === 'setup'"
      v-model="options"
      :game="game"
      :options="[regionOption]"
      :best="bestText"
      @start="start"
    />

    <template v-else>
      <h2 class="h5 text-center mb-3">Which is bigger?</h2>
      <div class="row g-3 justify-content-center">
        <div v-for="c in pair" :key="c.code" class="col-6 col-md-4">
          <button type="button" :class="['choice contender', cardClass(c)]" :disabled="!!picked" @click="choose(c)">
            <span class="contender-flag"><FlagIcon :code="c.code" /></span>
            <strong>{{ c.name }}</strong>
            <span class="area">{{ picked ? `${Math.round(c.area).toLocaleString()} km²` : '?' }}</span>
          </button>
        </div>
      </div>

      <GameResult
        v-if="phase === 'done'"
        class="mt-4"
        title="Run over"
        :score="`${run} in a row`"
        :is-best="isBest"
        @again="phase = 'setup'"
      />
    </template>
  </GameShell>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import GameSetup from '../components/GameSetup.vue'
import GameResult from '../components/GameResult.vue'
import FlagIcon from '../components/FlagIcon.vue'
import { gameById } from './catalog'
import { inRegion } from '../data'
import { pick } from '../lib/random'
import { regionOption, useGameOptions } from '../composables/useGameOptions'
import { useStatsStore } from '../stores/statsStore'

const game = gameById['size-showdown']
const stats = useStatsStore()
const options = useGameOptions('size-showdown', { region: 'World' })

const phase = ref('setup')
const pair = ref([])
const picked = ref(null)
const run = ref(0)
const isBest = ref(false)
let advance = null

const statsKey = computed(() => `size-showdown:${options.value.region}`)
const bestText = computed(() => {
  const best = stats.data.games[statsKey.value]?.best
  return best ? `Your longest run here: ${best}` : ''
})
const hud = computed(() => (phase.value === 'setup' ? {} : { Run: run.value }))

// The winner stays on, unless it has become too hard to beat to be interesting.
function deal(champion = null) {
  const pool = inRegion(options.value.region)
  const first = champion && run.value % 3 !== 0 ? champion : pick(pool)
  // Near-identical sizes would be a coin toss.
  const rivals = pool.filter((c) => c !== first && Math.abs(Math.log(c.area / first.area)) > 0.08)
  pair.value = [first, pick(rivals)]
  picked.value = null
}

function start() {
  run.value = 0
  phase.value = 'playing'
  deal()
}

function choose(country) {
  if (picked.value) return
  picked.value = country
  const bigger = pair.value[0].area > pair.value[1].area ? pair.value[0] : pair.value[1]
  if (country === bigger) {
    run.value++
    advance = setTimeout(() => deal(bigger), 1400)
  } else {
    isBest.value = stats.recordGame(statsKey.value, run.value)
    phase.value = 'done'
  }
}

function cardClass(country) {
  if (!picked.value) return ''
  const bigger = pair.value.every((c) => c.area <= country.area)
  if (bigger) return 'is-correct'
  return picked.value === country ? 'is-wrong' : ''
}

onUnmounted(() => clearTimeout(advance))
</script>

<style scoped>
.contender {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  align-items: center;
  height: 100%;
  padding: 1.25rem;
  text-align: center;
}

.contender-flag {
  width: 70%;
}

.area {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
</style>
