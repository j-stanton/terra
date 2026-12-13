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
      <div v-if="phase === 'playing'" class="panel d-flex flex-wrap justify-content-between gap-2 mb-3">
        <div>
          <span class="label">Find</span>
          <h2 class="h4 mb-0">{{ target.name }}</h2>
        </div>
        <div class="d-flex align-items-center gap-3">
          <span role="status">{{ message }}</span>
          <button v-if="!revealed" type="button" class="btn btn-outline-secondary" @click="reveal">Skip</button>
          <button v-else type="button" class="btn btn-primary" @click="next">Next</button>
        </div>
      </div>

      <GameResult
        v-else
        class="mb-3"
        title="Round complete"
        :score="`${score} / ${deck.length * 3}`"
        :is-best="isBest"
        @again="phase = 'setup'"
      />

      <WorldMap
        ref="map"
        :states="states"
        :labelled="labelled"
        :region="options.region"
        :interactive="phase === 'playing' && !revealed"
        @select="select"
      />
    </template>
  </GameShell>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import GameSetup from '../components/GameSetup.vue'
import GameResult from '../components/GameResult.vue'
import WorldMap from '../components/WorldMap.vue'
import { gameById } from './catalog'
import { BY_CODE, inRegion } from '../data'
import { sample } from '../lib/random'
import { regionOption, useGameOptions } from '../composables/useGameOptions'
import { useStatsStore } from '../stores/statsStore'

const ROUNDS = 10
const TRIES = 3

const game = gameById['find-country']
const stats = useStatsStore()
const options = useGameOptions('find-country', { region: 'World' })

const phase = ref('setup')
const deck = ref([])
const index = ref(0)
const score = ref(0)
const wrong = ref([])
const revealed = ref(false)
const message = ref('')
const isBest = ref(false)
const map = ref(null)
let advance = null

const target = computed(() => deck.value[index.value])
const states = computed(() => {
  if (phase.value !== 'playing') return {}
  const out = Object.fromEntries(wrong.value.map((code) => [code, 'wrong']))
  if (revealed.value) out[target.value.code] = 'correct'
  return out
})
const labelled = computed(() => new Set(Object.keys(states.value)))

const statsKey = computed(() => `find-country:${options.value.region}`)
const bestText = computed(() => {
  const best = stats.data.games[statsKey.value]?.best
  return best ? `Your best in this region: ${best} points` : ''
})
const hud = computed(() =>
  phase.value === 'playing'
    ? { Country: `${index.value + 1}/${deck.value.length}`, Score: score.value }
    : {}
)

function start() {
  deck.value = sample(inRegion(options.value.region), ROUNDS)
  index.value = 0
  score.value = 0
  phase.value = 'playing'
  ask()
}

function ask() {
  wrong.value = []
  revealed.value = false
  message.value = ''
  map.value?.resetView()
}

function select(code) {
  if (revealed.value || wrong.value.includes(code)) return
  if (code === target.value.code) {
    const points = TRIES - wrong.value.length
    score.value += points
    stats.recordAnswer(code, wrong.value.length === 0)
    revealed.value = true
    message.value = `✓ Correct, +${points}`
    advance = setTimeout(next, 1100)
    return
  }
  wrong.value.push(code)
  if (wrong.value.length === TRIES) reveal()
  else message.value = `That's ${BY_CODE.get(code).name}. ${TRIES - wrong.value.length} left.`
}

function reveal() {
  stats.recordAnswer(target.value.code, false)
  revealed.value = true
  message.value = 'Shown in green.'
  map.value.focus([target.value.code], 4)
}

function next() {
  clearTimeout(advance)
  if (index.value + 1 < deck.value.length) {
    index.value++
    ask()
  } else {
    isBest.value = stats.recordGame(statsKey.value, score.value)
    phase.value = 'done'
  }
}

onUnmounted(() => clearTimeout(advance))
</script>
