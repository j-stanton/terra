<template>
  <div class="panel text-center mx-auto setup">
    <p class="mb-4">{{ game.description }}</p>

    <fieldset v-for="option in options" :key="option.key" class="mb-3">
      <legend class="label">{{ option.label }}</legend>
      <div class="chips">
        <button
          v-for="choice in option.choices"
          :key="choice.value"
          type="button"
          :class="['chip', { selected: modelValue[option.key] === choice.value }]"
          :aria-pressed="modelValue[option.key] === choice.value"
          :disabled="choice.disabled"
          @click="emit('update:modelValue', { ...modelValue, [option.key]: choice.value })"
        >
          {{ choice.label }}
        </button>
      </div>
    </fieldset>

    <p v-if="best" class="text-secondary small">{{ best }}</p>
    <button type="button" class="btn btn-primary btn-lg px-5" @click="emit('start')">Start</button>
  </div>
</template>

<script setup>
defineProps({
  game: { type: Object, required: true },
  options: { type: Array, default: () => [] },
  modelValue: { type: Object, default: () => ({}) },
  best: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue', 'start'])
</script>

<style scoped>
.setup {
  max-width: 560px;
}

legend {
  float: none;
  margin-bottom: 0.4rem;
}
</style>
