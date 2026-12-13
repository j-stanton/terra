<template>
  <div class="country-input">
    <form class="input-group input-group-lg" @submit.prevent="submit">
      <input
        ref="input"
        v-model="text"
        type="text"
        class="form-control"
        :placeholder="placeholder"
        aria-label="Country name"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        :disabled="disabled"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.esc="text = ''"
      />
      <button type="submit" class="btn btn-primary" :disabled="disabled">Guess</button>
    </form>

    <ul v-if="suggestions.length" class="suggestions">
      <li v-for="(c, i) in suggestions" :key="c.code">
        <button type="button" :class="{ active: i === active }" @click="choose(c.code)">
          {{ c.name }}
        </button>
      </li>
    </ul>
    <div v-if="error" class="text-danger small mt-2" role="alert">{{ error }}</div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { COUNTRIES, matcher } from '../data'
import { normalize } from '../lib/text'

const props = defineProps({
  disabled: { type: Boolean, default: false },
  placeholder: { type: String, default: 'Type a country…' },
  /** Codes that should no longer be suggested. */
  exclude: { type: Array, default: () => [] }
})
const emit = defineEmits(['guess'])

const input = ref(null)
const text = ref('')
const error = ref('')
const active = ref(-1)

const suggestions = computed(() => {
  const typed = normalize(text.value)
  if (typed.length < 2) return []
  const starts = []
  const contains = []
  for (const c of COUNTRIES) {
    if (props.exclude.includes(c.code)) continue
    const keys = [c.name, ...c.aliases].map(normalize)
    if (keys.some((k) => k.startsWith(typed))) starts.push(c)
    // Mid-word matches use the English name only; official names in other
    // languages would suggest Denmark for "ger".
    else if (normalize(c.name).includes(typed)) contains.push(c)
  }
  return [...starts, ...contains].slice(0, 6)
})

watch(text, () => {
  active.value = -1
  if (text.value) error.value = ''
})

function move(step) {
  const n = suggestions.value.length
  // -1 means nothing is highlighted, so there are n + 1 positions to cycle through.
  if (n) active.value = ((active.value + 1 + step + n + 1) % (n + 1)) - 1
}

function choose(code) {
  text.value = ''
  emit('guess', code)
  input.value.focus()
}

function submit() {
  if (!text.value.trim()) return
  const highlighted = suggestions.value[active.value]
  const code =
    highlighted?.code ??
    matcher.find(text.value) ??
    (suggestions.value.length === 1 ? suggestions.value[0].code : null)
  if (code) choose(code)
  else error.value = `"${text.value.trim()}" doesn't match a country.`
}

const focus = () => nextTick(() => input.value?.focus())
onMounted(focus)
watch(() => props.disabled, (off) => !off && focus())
</script>

<style scoped>
.country-input {
  position: relative;
}

.suggestions {
  position: absolute;
  z-index: 10;
  left: 0;
  right: 0;
  margin: 4px 0 0;
  padding: 4px;
  list-style: none;
  text-align: left;
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.suggestions button {
  width: 100%;
  padding: 6px 12px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--text);
  text-align: left;
}

.suggestions button:hover,
.suggestions button.active {
  background: var(--accent);
  color: #04121a;
}
</style>
