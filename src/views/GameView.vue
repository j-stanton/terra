<template>
  <div class="container">
    <router-link to="/" class="d-inline-block mb-3">← All games</router-link>
    <component :is="entry.component" v-bind="entry.props" :key="type" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import QuizGame from '../games/QuizGame.vue'
import NameAllGame from '../games/NameAllGame.vue'
import FindCountryGame from '../games/FindCountryGame.vue'
import MysteryCountryGame from '../games/MysteryCountryGame.vue'
import DailyGame from '../games/DailyGame.vue'
import SizeShowdownGame from '../games/SizeShowdownGame.vue'
import BorderHopGame from '../games/BorderHopGame.vue'

const props = defineProps({ type: { type: String, required: true } })

const GAMES = {
  daily: { component: DailyGame },
  'world-map': { component: NameAllGame },
  'find-country': { component: FindCountryGame },
  'country-guesser': { component: MysteryCountryGame },
  'border-hop': { component: BorderHopGame },
  flags: { component: QuizGame, props: { kind: 'flags' } },
  capitals: { component: QuizGame, props: { kind: 'capitals' } },
  languages: { component: QuizGame, props: { kind: 'languages' } },
  'size-showdown': { component: SizeShowdownGame }
}

const entry = computed(() => GAMES[props.type])
</script>
