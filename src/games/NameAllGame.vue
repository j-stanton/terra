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
      <div v-if="phase === 'playing'" class="d-flex gap-2 mb-3">
        <input
          ref="input"
          v-model="text"
          class="form-control form-control-lg"
          :placeholder="paused ? 'Paused' : 'Type a country name…'"
          aria-label="Country name"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          :disabled="paused"
          @input="tryAccept(false)"
          @keydown.enter="tryAccept(true)"
        />
        <button type="button" class="btn btn-outline-secondary" @click="togglePause">
          {{ paused ? 'Resume' : 'Pause' }}
        </button>
        <button type="button" class="btn btn-outline-danger text-nowrap" @click="finish">Give up</button>
      </div>
      <p v-if="phase === 'playing'" class="small notice" role="status">{{ notice }}</p>

      <GameResult
        v-else
        class="mb-3"
        :title="found.length === pool.length ? 'You named them all! 🎉' : 'Game over'"
        :score="`${found.length} / ${pool.length}`"
        :is-best="isBest"
        @again="phase = 'setup'"
      >
        <p>Time {{ clock }}. Missed countries are red on the map; hover one to see its name.</p>
      </GameResult>

      <div :class="{ blurred: paused }">
        <WorldMap ref="map" :states="states" :labelled="labelled" :region="options.region" />
      </div>

      <div class="row mt-3 g-3">
        <div v-if="phase === 'done' && missed.length" class="col-12">
          <h2 class="h6 text-danger">Missed ({{ missed.length }})</h2>
          <div class="badges">
            <button v-for="c in missed" :key="c.code" type="button" class="tag bad" @click="map.focus([c.code])">
              {{ c.name }}
            </button>
          </div>
        </div>
        <div v-if="found.length" class="col-12">
          <h2 class="h6">Found ({{ found.length }})</h2>
          <div class="badges">
            <button v-for="c in foundCountries" :key="c.code" type="button" class="tag" @click="map.focus([c.code])">
              {{ c.name }}
            </button>
          </div>
        </div>
      </div>
    </template>
  </GameShell>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import GameSetup from '../components/GameSetup.vue'
import GameResult from '../components/GameResult.vue'
import WorldMap from '../components/WorldMap.vue'
import { gameById } from './catalog'
import { BY_CODE, inRegion, matcher } from '../data'
import { regionOption, useGameOptions } from '../composables/useGameOptions'
import { useStopwatch, formatTime } from '../composables/useStopwatch'
import { useStatsStore } from '../stores/statsStore'

const game = gameById['world-map']
const stats = useStatsStore()
const options = useGameOptions('world-map', { region: 'World' })
const { seconds, clock, restart, resume, stop } = useStopwatch()

const phase = ref('setup')
const found = ref([])
const text = ref('')
const notice = ref('')
const paused = ref(false)
const isBest = ref(false)
const input = ref(null)
const map = ref(null)

const pool = computed(() => inRegion(options.value.region))
const poolCodes = computed(() => new Set(pool.value.map((c) => c.code)))
const foundCountries = computed(() =>
  found.value.map((code) => BY_CODE.get(code)).sort((a, b) => a.name.localeCompare(b.name))
)
const missed = computed(() => pool.value.filter((c) => !found.value.includes(c.code)))
const states = computed(() => {
  const out = {}
  if (phase.value === 'done') for (const c of missed.value) out[c.code] = 'missed'
  for (const code of found.value) out[code] = 'found'
  return out
})
// Names stay hidden until they have been earned or the game is over.
const labelled = computed(() => (phase.value === 'done' ? poolCodes.value : new Set(found.value)))

const statsKey = computed(() => `world-map:${options.value.region}`)
const bestText = computed(() => {
  const entry = stats.data.games[statsKey.value]
  return entry?.best ? `Your best: ${entry.best} found in ${formatTime(entry.bestSeconds)}` : ''
})
const hud = computed(() =>
  phase.value === 'setup' ? {} : { Found: `${found.value.length}/${pool.value.length}`, Time: clock.value }
)

function start() {
  found.value = []
  text.value = ''
  notice.value = ''
  paused.value = false
  phase.value = 'playing'
  restart()
  nextTick(() => input.value?.focus())
}

// Accepts as soon as a name is typed. Enter is only needed for typos, or when
// the name is also the start of another one (Niger / Nigeria).
function tryAccept(entered) {
  notice.value = ''
  const code = entered ? matcher.find(text.value) : matcher.exact(text.value)
  if (!code) {
    if (entered && text.value.trim()) notice.value = `"${text.value.trim()}" doesn't match a country.`
    return
  }
  const name = BY_CODE.get(code).name
  if (found.value.includes(code)) {
    if (entered) {
      notice.value = `You already have ${name}.`
      text.value = ''
    }
    return
  }
  if (!poolCodes.value.has(code)) {
    if (entered) notice.value = `${name} is not in ${options.value.region}.`
    return
  }
  const remaining = new Set([...poolCodes.value].filter((c) => !found.value.includes(c)))
  if (!entered && matcher.isPrefixOfAnother(text.value, remaining)) {
    notice.value = `Press Enter for ${name}, or keep typing.`
    return
  }

  found.value.push(code)
  stats.recordAnswer(code, true)
  notice.value = `✓ ${name}`
  text.value = ''
  if (found.value.length === pool.value.length) finish()
}

function togglePause() {
  paused.value = !paused.value
  if (paused.value) stop()
  else {
    resume()
    nextTick(() => input.value?.focus())
  }
}

function finish() {
  stop()
  paused.value = false
  isBest.value = stats.recordGame(statsKey.value, found.value.length, seconds.value)
  phase.value = 'done'
}
</script>

<style scoped>
.notice {
  min-height: 1.3em;
}

.blurred {
  filter: blur(14px);
  pointer-events: none;
}
</style>
