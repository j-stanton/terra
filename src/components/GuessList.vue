<template>
  <ol v-if="guesses.length" class="guesses" aria-live="polite">
    <li v-for="g in guesses" :key="g.code">
      <span class="name">{{ g.name }}</span>
      <span>{{ g.km.toLocaleString() }} km</span>
      <span class="arrow" title="Direction to the answer">{{ g.arrow }}</span>
      <span class="percent">{{ g.percent }}%</span>
      <span class="bar" :style="{ width: `${g.percent}%` }"></span>
    </li>
  </ol>
</template>

<script setup>
defineProps({ guesses: { type: Array, required: true } })
</script>

<style scoped>
.guesses {
  list-style: none;
  margin: 1rem 0 0;
  padding: 0;
}

li {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 6.5rem 2rem 3.5rem;
  gap: 0.5rem;
  align-items: center;
  margin-bottom: 6px;
  padding: 0.55rem 0.8rem;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 8px;
  text-align: right;
}

.name {
  text-align: left;
}

.percent {
  color: var(--accent);
  font-weight: 700;
}

.bar {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 3px;
  background: var(--accent);
}
</style>
