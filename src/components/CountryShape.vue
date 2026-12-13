<template>
  <svg :viewBox="viewBox" class="silhouette" role="img" aria-label="Outline of the mystery country">
    <clipPath id="silhouette-clip">
      <rect v-bind="clip" />
    </clipPath>
    <path :d="shape" clip-path="url(#silhouette-clip)" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'
import { SHAPES } from './WorldMap.vue'

const props = defineProps({ country: { type: Object, required: true } })

const shape = computed(() => SHAPES.find((s) => s.id === props.country.code).d)
const margin = computed(() => Math.max(props.country.box[2], props.country.box[3]) * 0.05)
const clip = computed(() => {
  const [x, y, width, height] = props.country.box
  const m = margin.value
  return { x: x - m, y: y - m, width: width + 2 * m, height: height + 2 * m }
})
const viewBox = computed(() => {
  const { x, y, width, height } = clip.value
  return `${x} ${y} ${width} ${height}`
})
</script>

<style scoped>
.silhouette {
  display: block;
  width: 100%;
  height: 260px;
}

path {
  fill: var(--accent);
}
</style>
