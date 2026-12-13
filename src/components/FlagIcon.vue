<template>
  <img :src="FLAGS[code]" :alt="alt" class="flag" />
</template>

<script>
const files = import.meta.glob('../../node_modules/flag-icons/flags/4x3/??.svg', {
  eager: true,
  query: '?url',
  import: 'default'
})
const FLAGS = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(-6, -4).toUpperCase(), url])
)
</script>

<script setup>
defineProps({
  code: { type: String, required: true },
  // Empty by default: a descriptive alt would give the answer away in quizzes.
  alt: { type: String, default: '' }
})
</script>

<style scoped>
.flag {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 6px;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.15);
}
</style>
