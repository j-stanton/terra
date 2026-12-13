<template>
  <GameShell :game="game" :stats="hud">
    <GameSetup v-if="phase === 'setup'" :game="game" :best="bestText" @start="start" />

    <template v-else>
      <div class="panel mb-3">
        <p class="mb-1">
          Travel from <strong class="from">{{ name(route[0]) }}</strong> to
          <strong class="to">{{ name(goal) }}</strong>.
          <span class="text-secondary">Shortest route: {{ par }} crossings.</span>
        </p>
        <p class="mb-0 small trail">{{ trail.map(name).join(' → ') }}</p>
      </div>

      <div v-if="phase === 'playing'" class="mb-3">
        <CountryInput
          :placeholder="`Which neighbour of ${name(here)} next?`"
          :exclude="trail"
          @guess="step"
        />
        <div class="d-flex flex-wrap gap-2 align-items-center mt-2">
          <button type="button" class="btn btn-sm btn-outline-secondary" :disabled="trail.length < 2" @click="undo">
            Undo
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" @click="hint">Hint</button>
          <button type="button" class="btn btn-sm btn-outline-danger" @click="giveUp">Give up</button>
          <span class="small" role="status">{{ message }}</span>
        </div>
      </div>

      <GameResult
        v-else
        class="mb-3"
        :title="arrived ? 'You made it! 🎉' : 'A shortest route'"
        :score="arrived ? `${trail.length - 1} crossings` : ''"
        :is-best="isBest"
        again-label="New route"
        @again="start"
      >
        <p v-if="!arrived">{{ route.map(name).join(' → ') }}</p>
        <p v-else-if="trail.length - 1 === par && !hints">Perfect: no shorter way exists.</p>
        <p v-else>Shortest possible: {{ par }} crossings. Hints used: {{ hints }}.</p>
      </GameResult>

      <WorldMap ref="map" :states="states" :labelled="labelled" />
    </template>
  </GameShell>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import GameSetup from '../components/GameSetup.vue'
import GameResult from '../components/GameResult.vue'
import WorldMap from '../components/WorldMap.vue'
import CountryInput from '../components/CountryInput.vue'
import { gameById } from './catalog'
import { BY_CODE } from '../data'
import { randomRoute, shortestPath } from '../lib/borders'
import { useStatsStore } from '../stores/statsStore'

const game = gameById['border-hop']
const stats = useStatsStore()

const phase = ref('setup')
const route = ref([])
const trail = ref([])
const message = ref('')
const hints = ref(0)
const arrived = ref(false)
const isBest = ref(false)
const map = ref(null)

const name = (code) => BY_CODE.get(code).name
const here = computed(() => trail.value.at(-1))
const goal = computed(() => route.value.at(-1))
const par = computed(() => route.value.length - 1)

const states = computed(() => {
  const out = {}
  if (phase.value === 'done' && !arrived.value) for (const code of route.value) out[code] = 'correct'
  for (const code of trail.value) out[code] = 'path'
  out[route.value[0]] = 'start'
  out[goal.value] = 'target'
  return out
})
const labelled = computed(() => new Set(Object.keys(states.value)))

const bestText = computed(() => {
  const best = stats.data.games['border-hop']?.best
  return best ? `Your best rating: ${best}/100` : ''
})
const hud = computed(() =>
  phase.value === 'setup' ? {} : { Crossings: trail.value.length - 1, Par: par.value }
)

async function start() {
  route.value = randomRoute(BY_CODE)
  trail.value = [route.value[0]]
  message.value = ''
  hints.value = 0
  arrived.value = false
  isBest.value = false
  phase.value = 'playing'
  await nextTick()
  map.value.focus([route.value[0], goal.value])
}

function step(code) {
  if (!BY_CODE.get(here.value).borders.includes(code)) {
    message.value = `${name(code)} doesn't share a land border with ${name(here.value)}.`
    return
  }
  message.value = ''
  trail.value.push(code)
  if (code !== goal.value) return

  arrived.value = true
  phase.value = 'done'
  const extra = trail.value.length - 1 - par.value + hints.value
  isBest.value = stats.recordGame('border-hop', Math.max(10, 100 - extra * 20))
}

function undo() {
  trail.value.pop()
  message.value = ''
}

function hint() {
  const path = shortestPath(BY_CODE, here.value, goal.value)
  hints.value++
  message.value = `Try ${name(path[1])}.`
}

function giveUp() {
  stats.recordGame('border-hop', 0)
  trail.value = [route.value[0]]
  phase.value = 'done'
}
</script>

<style scoped>
.from {
  color: var(--accent);
}

.to {
  color: var(--warn);
}

.trail {
  color: #8fa6ff;
}
</style>
