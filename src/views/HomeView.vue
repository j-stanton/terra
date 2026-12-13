<template>
  <div class="container">
    <header class="text-center py-4">
      <h1 class="display-5 fw-bold"><span class="accent">Geno</span>Quiz</h1>
      <p class="lead text-secondary mb-0">How well do you really know the world?</p>
    </header>

    <router-link :to="`/game/${daily.id}`" class="panel daily mb-4">
      <span class="icon">{{ daily.icon }}</span>
      <span class="flex-grow-1">
        <strong class="h4 d-block mb-1">{{ daily.name }}</strong>
        <span class="text-secondary">{{ daily.description }}</span>
      </span>
      <span class="status">{{ dailyStatus }}</span>
    </router-link>

    <section v-for="group in groups" :key="group.id" class="mb-4">
      <h2 class="label mb-3">{{ group.title }}</h2>
      <div class="row g-3">
        <div v-for="game in group.games" :key="game.id" class="col-sm-6 col-lg-3">
          <router-link :to="`/game/${game.id}`" class="panel card-link">
            <span class="icon">{{ game.icon }}</span>
            <strong>{{ game.name }}</strong>
            <span class="text-secondary small">{{ game.tagline }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <p class="text-center text-secondary mt-4">
      You know <strong>{{ stats.knownCodes.length }}</strong> of {{ COUNTRIES.length }} countries so far.
      <router-link to="/atlas">Explore the atlas</router-link>
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { GAMES, gameById } from '../games/catalog'
import { COUNTRIES } from '../data'
import { dateKey, streak } from '../lib/daily'
import { useStatsStore } from '../stores/statsStore'

const stats = useStatsStore()
const daily = gameById.daily

const groups = [
  { id: 'map', title: 'Map games' },
  { id: 'quiz', title: 'Quick quizzes' }
].map((group) => ({ ...group, games: GAMES.filter((g) => g.group === group.id) }))

const dailyStatus = computed(() => {
  const today = dateKey()
  const days = streak(stats.data.daily, today)
  const played = stats.data.daily[today]?.done
  const label = played ? 'Done today ✓' : 'Play today’s →'
  return days ? `${label} · 🔥 ${days}` : label
})
</script>

<style scoped>
.accent {
  color: var(--accent);
}

.icon {
  font-size: 2.2rem;
}

.daily,
.card-link {
  display: flex;
  color: var(--text);
  text-decoration: none;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.daily {
  flex-wrap: wrap;
  align-items: center;
  gap: 1.25rem;
  border-color: rgba(34, 211, 238, 0.45);
  background: linear-gradient(120deg, rgba(34, 211, 238, 0.14), var(--surface) 60%);
}

.status {
  color: var(--accent);
  font-weight: 700;
}

.card-link {
  flex-direction: column;
  gap: 0.35rem;
  height: 100%;
}

.daily:hover,
.card-link:hover {
  transform: translateY(-3px);
  border-color: var(--accent);
}
</style>
