<template>
  <div class="panel text-center mx-auto result" role="status">
    <h2 class="h3">{{ title }}</h2>
    <p v-if="score" class="score">{{ score }}</p>
    <p v-if="isBest" class="text-warning fw-bold">🏆 New personal best!</p>
    <slot />
    <div class="d-flex flex-wrap gap-2 justify-content-center mt-4">
      <button type="button" class="btn btn-primary" @click="emit('again')">{{ againLabel }}</button>
      <router-link to="/" class="btn btn-outline-secondary">All games</router-link>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  score: { type: String, default: '' },
  isBest: { type: Boolean, default: false },
  againLabel: { type: String, default: 'Play again' }
})
const emit = defineEmits(['again'])
</script>

<style scoped>
.result {
  max-width: 640px;
}

.score {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--accent);
}
</style>
