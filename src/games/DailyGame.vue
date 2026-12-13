<template>
  <GameShell :game="game" :stats="{ Streak: currentStreak }">
    <div class="daily mx-auto">
      <div class="panel mb-3">
        <CountryShape :country="target" />
      </div>

      <template v-if="!entry.done">
        <p class="text-center mb-2">Guess {{ entry.guesses.length + 1 }} of {{ MAX }}</p>
        <CountryInput :exclude="entry.guesses" @guess="guess" />
      </template>

      <div v-else class="panel text-center" role="status">
        <h2 class="h4">{{ entry.won ? '🎉 Solved!' : 'Better luck tomorrow' }}</h2>
        <div class="answer-flag"><FlagIcon :code="target.code" /></div>
        <p class="h5 mt-3">{{ target.name }}</p>
        <button type="button" class="btn btn-primary me-2" @click="share">
          {{ copied ? 'Copied!' : 'Copy result' }}
        </button>
        <router-link to="/" class="btn btn-outline-secondary">All games</router-link>
        <pre v-if="shareFallback" class="mt-3 mb-0">{{ shareFallback }}</pre>
        <p class="text-secondary small mt-3 mb-0">A new country appears at midnight.</p>
      </div>

      <GuessList :guesses="results" />
    </div>
  </GameShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import CountryShape from '../components/CountryShape.vue'
import CountryInput from '../components/CountryInput.vue'
import GuessList from '../components/GuessList.vue'
import FlagIcon from '../components/FlagIcon.vue'
import { gameById } from './catalog'
import { BY_CODE, COUNTRIES } from '../data'
import { compare } from '../lib/geo'
import { dailyCountry, dateKey, shareText, streak } from '../lib/daily'
import { useStatsStore } from '../stores/statsStore'

const MAX = 6

const game = gameById.daily
const stats = useStatsStore()
// Fixed for the visit, so a puzzle does not change mid-game at midnight.
const today = dateKey()
const target = dailyCountry(COUNTRIES, today)

const copied = ref(false)
const shareFallback = ref('')

const entry = computed(() => stats.data.daily[today] ?? { guesses: [], done: false, won: false })
const results = computed(() => entry.value.guesses.map((code) => compare(BY_CODE.get(code), target)))
const currentStreak = computed(() => streak(stats.data.daily, today))

function guess(code) {
  if (entry.value.done || entry.value.guesses.includes(code)) return
  const guesses = [...entry.value.guesses, code]
  const won = code === target.code
  const done = won || guesses.length === MAX
  stats.data.daily[today] = { guesses, done, won }
  if (done) {
    stats.recordAnswer(target.code, won)
    stats.recordGame('daily', won ? MAX + 1 - guesses.length : 0)
  }
}

async function share() {
  const text = shareText(today, results.value, entry.value.won, MAX)
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
  } catch {
    shareFallback.value = text
  }
}
</script>

<style scoped>
.daily {
  max-width: 560px;
}

.answer-flag {
  width: 120px;
  margin-inline: auto;
}
</style>
