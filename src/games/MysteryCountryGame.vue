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

    <div v-else class="row g-3">
      <div class="col-lg-8">
        <WorldMap ref="map" :states="states" :region="options.region" />
      </div>

      <div class="col-lg-4">
        <template v-if="phase === 'playing'">
          <p class="mb-2">
            Guesses left: <strong class="accent">{{ MAX - guesses.length }}</strong>
          </p>
          <CountryInput :exclude="guessedCodes" @guess="guess" />
          <ul v-if="hints.length" class="list-unstyled mt-3 mb-0">
            <li v-for="hint in hints" :key="hint">💡 {{ hint }}</li>
          </ul>
        </template>

        <GameResult
          v-else
          :title="won ? '🎉 Correct!' : 'Out of guesses'"
          :is-best="isBest"
          :again-label="won ? 'Next country' : 'Play again'"
          @again="next"
        >
          <div class="answer-flag"><FlagIcon :code="target.code" /></div>
          <p class="h4 mt-3">{{ target.name }}</p>
          <p class="text-secondary mb-0">
            Capital: {{ target.capitals.join(' / ') }} · {{ target.subregion }}
          </p>
        </GameResult>

        <GuessList :guesses="guesses" />
      </div>
    </div>
  </GameShell>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import GameSetup from '../components/GameSetup.vue'
import GameResult from '../components/GameResult.vue'
import WorldMap from '../components/WorldMap.vue'
import CountryInput from '../components/CountryInput.vue'
import GuessList from '../components/GuessList.vue'
import FlagIcon from '../components/FlagIcon.vue'
import { gameById } from './catalog'
import { BY_CODE, inRegion } from '../data'
import { compare } from '../lib/geo'
import { pick } from '../lib/random'
import { regionOption, useGameOptions } from '../composables/useGameOptions'
import { useStatsStore } from '../stores/statsStore'

const MAX = 5

const game = gameById['country-guesser']
const stats = useStatsStore()
const options = useGameOptions('country-guesser', { region: 'World' })

const phase = ref('setup')
const target = ref(null)
const guesses = ref([])
const won = ref(false)
const run = ref(0)
const isBest = ref(false)
const map = ref(null)

const guessedCodes = computed(() => guesses.value.map((g) => g.code))
const states = computed(() => {
  const out = Object.fromEntries(guessedCodes.value.map((code) => [code, 'wrong']))
  out[target.value.code] = phase.value === 'done' && won.value ? 'correct' : 'target'
  return out
})
const hints = computed(() => {
  const c = target.value
  const misses = guesses.value.length
  return [
    misses >= 2 && `It is in ${c.subregion}.`,
    misses >= 3 && `Its capital starts with “${c.capitals[0][0]}”.`,
    misses >= 4 && `Its name starts with “${c.name[0]}”.`
  ].filter(Boolean)
})

const statsKey = computed(() => `country-guesser:${options.value.region}`)
const bestText = computed(() => {
  const best = stats.data.games[statsKey.value]?.best
  return best ? `Your longest winning run here: ${best}` : ''
})
const hud = computed(() => (phase.value === 'setup' ? {} : { 'Winning run': run.value }))

function start() {
  run.value = 0
  next()
}

async function next() {
  const pool = inRegion(options.value.region).filter((c) => c.code !== target.value?.code)
  target.value = pick(pool)
  guesses.value = []
  won.value = false
  isBest.value = false
  phase.value = 'playing'
  await nextTick()
  map.value.focus([target.value.code], 4)
}

function guess(code) {
  if (phase.value !== 'playing' || guessedCodes.value.includes(code)) return
  guesses.value.push(compare(BY_CODE.get(code), target.value))
  if (code === target.value.code) finish(true)
  else if (guesses.value.length === MAX) finish(false)
}

function finish(success) {
  won.value = success
  phase.value = 'done'
  stats.recordAnswer(target.value.code, success)
  if (success) {
    run.value++
    isBest.value = stats.recordGame(statsKey.value, run.value)
  } else {
    stats.recordGame(statsKey.value, 0)
    run.value = 0
  }
}
</script>

<style scoped>
.answer-flag {
  width: 120px;
  margin-inline: auto;
}

.accent {
  color: var(--accent);
}
</style>
