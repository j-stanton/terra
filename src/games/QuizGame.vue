<template>
  <GameShell :game="game" :stats="hud">
    <GameSetup
      v-if="phase === 'setup'"
      v-model="options"
      :game="game"
      :options="setupOptions"
      :best="bestText"
      @start="start"
    />

    <div v-else-if="phase === 'playing'" class="panel text-center mx-auto quiz">
      <div class="progress mb-4" role="progressbar" :aria-valuenow="index" :aria-valuemax="deck.length">
        <div class="progress-bar" :style="{ width: `${(index / deck.length) * 100}%` }"></div>
      </div>

      <h2 class="h4 mb-4">{{ prompt }}</h2>
      <div v-if="kind === 'flags'" class="flag-frame mb-4">
        <FlagIcon :code="country.code" />
      </div>

      <div v-if="typed">
        <form class="input-group input-group-lg" @submit.prevent="submitTyped">
          <input
            ref="input"
            v-model="answer"
            class="form-control"
            :placeholder="config.placeholder"
            :aria-label="config.placeholder"
            autocomplete="off"
            spellcheck="false"
            :readonly="!!result"
          />
          <button type="submit" class="btn btn-primary" :disabled="!!result">Submit</button>
        </form>
      </div>

      <div v-else class="row g-2">
        <div v-for="(choice, i) in choices" :key="choice.label" class="col-sm-6">
          <button
            type="button"
            :class="['choice', choiceClass(choice)]"
            :disabled="!!result"
            @click="resolve(choice.correct, choice)"
          >
            <kbd>{{ i + 1 }}</kbd> {{ choice.label }}
          </button>
        </div>
      </div>

      <div v-if="result" class="mt-4" role="status">
        <p :class="['fw-bold', result.correct ? 'text-success' : 'text-danger']">
          {{ result.correct ? '✓ Correct!' : wrongText }}
        </p>
        <button v-if="!result.correct" type="button" class="btn btn-primary" @click="next">
          Next (Enter)
        </button>
      </div>
    </div>

    <GameResult
      v-else
      :title="correctCount === deck.length ? 'Perfect round! 🎉' : 'Round complete'"
      :score="`${score} points`"
      :is-best="isBest"
      @again="phase = 'setup'"
    >
      <p>{{ correctCount }} of {{ deck.length }} correct</p>
      <ul v-if="mistakes.length" class="list-unstyled review">
        <li v-for="c in mistakes" :key="c.code">
          <span class="mini-flag"><FlagIcon :code="c.code" /></span>
          <strong>{{ c.name }}</strong>
          <span v-if="kind !== 'flags'" class="text-secondary">{{ config.answer(c) }}</span>
        </li>
      </ul>
    </GameResult>
  </GameShell>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import GameShell from '../components/GameShell.vue'
import GameSetup from '../components/GameSetup.vue'
import GameResult from '../components/GameResult.vue'
import FlagIcon from '../components/FlagIcon.vue'
import { gameById } from './catalog'
import { BY_CODE, COUNTRIES, inRegion, matcher } from '../data'
import { QUIZ_KINDS, makeChoices } from '../lib/quiz'
import { matchesAny } from '../lib/text'
import { sample } from '../lib/random'
import { regionOption, useGameOptions } from '../composables/useGameOptions'
import { useStatsStore } from '../stores/statsStore'

const ROUNDS = 10

const props = defineProps({ kind: { type: String, required: true } })

const stats = useStatsStore()
const game = gameById[props.kind]
const config = QUIZ_KINDS[props.kind]
const options = useGameOptions(props.kind, { region: 'World', mode: 'choice', pool: 'all' })

const setupOptions = computed(() => [
  regionOption,
  {
    key: 'mode',
    label: 'Answer style',
    choices: [
      { value: 'choice', label: 'Multiple choice' },
      { value: 'typed', label: 'Type it (2× points)' }
    ]
  },
  {
    key: 'pool',
    label: 'Countries',
    choices: [
      { value: 'all', label: 'All' },
      {
        value: 'missed',
        label: `My misses (${stats.missedCodes.length})`,
        disabled: !stats.missedCodes.length
      }
    ]
  }
])

const phase = ref('setup')
const deck = ref([])
const index = ref(0)
const choices = ref([])
const answer = ref('')
const result = ref(null)
const score = ref(0)
const streak = ref(0)
const mistakes = ref([])
const isBest = ref(false)
const input = ref(null)
let advance = null

const country = computed(() => deck.value[index.value])
const typed = computed(() => options.value.mode === 'typed')
const correctCount = computed(() => deck.value.length - mistakes.value.length)
const prompt = computed(() =>
  ((typed.value && config.typedPrompt) || config.prompt)(country.value)
)

const wrongText = computed(() =>
  props.kind === 'flags'
    ? `✗ That was ${country.value.name}`
    : `✗ ${country.value.name}: ${config.answer(country.value)}`
)

const statsKey = computed(() => `${props.kind}:${options.value.region}:${options.value.mode}`)
const bestText = computed(() => {
  const best = stats.data.games[statsKey.value]?.best
  return best ? `Your best with these settings: ${best} points` : ''
})

const hud = computed(() =>
  phase.value === 'playing'
    ? { Question: `${index.value + 1}/${deck.value.length}`, Streak: streak.value, Score: score.value }
    : {}
)

function start() {
  const usingMisses = options.value.pool === 'missed' && stats.missedCodes.length
  const pool = usingMisses
    ? stats.missedCodes.map((code) => BY_CODE.get(code))
    : inRegion(options.value.region)
  deck.value = sample(pool, ROUNDS)
  index.value = 0
  score.value = 0
  streak.value = 0
  mistakes.value = []
  phase.value = 'playing'
  ask()
}

function ask() {
  result.value = null
  answer.value = ''
  if (typed.value) nextTick(() => input.value?.focus())
  else choices.value = makeChoices(props.kind, country.value, COUNTRIES)
}

function submitTyped() {
  if (result.value || !answer.value.trim()) return
  // For flags, a name that exactly matches another country is never a typo.
  const named = props.kind === 'flags' && matcher.exact(answer.value)
  resolve(named ? named === country.value.code : matchesAny(answer.value, config.accepted(country.value)))
}

function resolve(correct, choice = null) {
  if (result.value) return
  result.value = { correct, choice }
  stats.recordAnswer(country.value.code, correct)
  if (correct) {
    streak.value++
    score.value += typed.value ? 20 : 10
    advance = setTimeout(next, 900)
  } else {
    streak.value = 0
    mistakes.value.push(country.value)
  }
}

function next() {
  clearTimeout(advance)
  if (index.value + 1 < deck.value.length) {
    index.value++
    ask()
  } else {
    // Practice rounds are not comparable with normal ones, so keep them out of records.
    isBest.value =
      options.value.pool === 'all' && stats.recordGame(statsKey.value, score.value)
    phase.value = 'done'
  }
}

function choiceClass(choice) {
  if (!result.value) return ''
  if (choice.correct) return 'is-correct'
  return choice === result.value.choice ? 'is-wrong' : ''
}

function onKey(e) {
  if (phase.value !== 'playing' || e.metaKey || e.ctrlKey || e.altKey) return
  if (result.value && !result.value.correct && e.key === 'Enter') {
    // Stops the same keypress also submitting the next question.
    e.preventDefault()
    next()
  } else if (!typed.value && !result.value) {
    const choice = choices.value[Number(e.key) - 1]
    if (choice) resolve(choice.correct, choice)
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  clearTimeout(advance)
})
</script>

<style scoped>
.quiz {
  max-width: 640px;
}

.flag-frame {
  width: min(260px, 70%);
  margin-inline: auto;
}

.progress {
  height: 6px;
}

.review li {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  justify-content: center;
}

.mini-flag {
  width: 30px;
}
</style>
