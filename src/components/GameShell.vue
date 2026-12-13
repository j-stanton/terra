<template>
  <div>
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
      <div>
        <h1 class="h3 mb-1">{{ game.icon }} {{ game.name }}</h1>
        <p class="text-secondary mb-0">{{ game.tagline }}</p>
      </div>
      <dl class="hud">
        <div v-for="(value, label) in stats" :key="label">
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>
    </div>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  game: { type: Object, required: true },
  /** Live numbers shown top right, as label to value. */
  stats: { type: Object, default: () => ({}) }
})
</script>

<style scoped>
.hud {
  display: flex;
  gap: 1.5rem;
  margin: 0;
  text-align: right;
}

dt {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

dd {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
</style>
