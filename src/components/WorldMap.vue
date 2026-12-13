<template>
  <div class="map-shell">
    <svg
      ref="svg"
      :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`"
      :class="['map', { interactive }]"
      role="img"
      aria-label="World map"
      @wheel.prevent="onWheel"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @pointerleave="hovered = null"
    >
      <path
        v-for="shape in SHAPES"
        :key="shape.id"
        :d="shape.d"
        :data-code="BY_CODE.has(shape.id) ? shape.id : undefined"
        :class="['land', states[shape.id], { inert: !BY_CODE.has(shape.id) }]"
      />
      <!-- Countries too small to see or click get a dot. -->
      <circle
        v-for="dot in dots"
        :key="dot.code"
        :cx="dot.x"
        :cy="dot.y"
        :r="dotRadius"
        :data-code="dot.code"
        :class="['dot', states[dot.code]]"
      />
    </svg>

    <div v-if="hoverName" class="map-label">{{ hoverName }}</div>

    <div class="map-controls">
      <button type="button" aria-label="Zoom in" @click="zoomBy(1 / 1.5)">+</button>
      <button type="button" aria-label="Zoom out" @click="zoomBy(1.5)">−</button>
      <button type="button" aria-label="Reset view" @click="resetView">⟲</button>
    </div>
  </div>
</template>

<script>
import worldSvg from '../assets/world.svg?raw'

// Parsed once and shared by every map on the page.
export const SHAPES = [
  ...new DOMParser().parseFromString(worldSvg, 'image/svg+xml').querySelectorAll('path')
].map((p) => ({ id: p.getAttribute('id'), d: p.getAttribute('d') }))
</script>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { BY_CODE, COUNTRIES, REGION_BOXES } from '../data'

const props = defineProps({
  /** Country code to CSS state: found, missed, target, correct, wrong, start, path. */
  states: { type: Object, default: () => ({}) },
  interactive: { type: Boolean, default: false },
  /** Codes whose name may be shown on hover. */
  labelled: { type: Object, default: () => new Set() },
  region: { type: String, default: 'World' }
})
const emit = defineEmits(['select'])

const WIDTH = REGION_BOXES.World[2]
const MIN_WIDTH = 12

const svg = ref(null)
const view = reactive({ x: 0, y: 0, w: WIDTH, h: REGION_BOXES.World[3] })
const hovered = ref(null)
const aspect = WIDTH / REGION_BOXES.World[3]

const dots = COUNTRIES.filter((c) => c.box[2] < 3 && c.box[3] < 3).map((c) => ({
  code: c.code,
  x: c.box[0] + c.box[2] / 2,
  y: c.box[1] + c.box[3] / 2
}))
// Grows more slowly than the map when zooming, so close dots come apart.
const dotRadius = computed(() => 2.6 * Math.sqrt(view.w / WIDTH))

const hoverName = computed(() =>
  hovered.value && props.labelled.has(hovered.value) ? BY_CODE.get(hovered.value).name : ''
)

function frame([x, y, w, h]) {
  const width = Math.min(WIDTH, Math.max(MIN_WIDTH, w, h * aspect))
  view.w = width
  view.h = width / aspect
  view.x = x + w / 2 - view.w / 2
  view.y = y + h / 2 - view.h / 2
  clamp()
}

function clamp() {
  view.x = Math.max(0, Math.min(WIDTH - view.w, view.x))
  view.y = Math.max(0, Math.min(REGION_BOXES.World[3] - view.h, view.y))
}

const resetView = () => frame(REGION_BOXES[props.region])

/** Frames the given countries with some space around them. */
function focus(codes, padding = 3) {
  const boxes = codes.map((code) => BY_CODE.get(code).box)
  const x1 = Math.min(...boxes.map((b) => b[0]))
  const y1 = Math.min(...boxes.map((b) => b[1]))
  const x2 = Math.max(...boxes.map((b) => b[0] + b[2]))
  const y2 = Math.max(...boxes.map((b) => b[1] + b[3]))
  const w = Math.max(x2 - x1, 40)
  const h = Math.max(y2 - y1, 30)
  const grow = codes.length > 1 ? 1.3 : padding
  frame([(x1 + x2 - w * grow) / 2, (y1 + y2 - h * grow) / 2, w * grow, h * grow])
}

// The viewBox is letterboxed inside the element, so convert through the screen matrix.
function toMap(clientX, clientY) {
  return new DOMPoint(clientX, clientY).matrixTransform(svg.value.getScreenCTM().inverse())
}

function zoomBy(factor, at = { x: view.x + view.w / 2, y: view.y + view.h / 2 }) {
  const width = Math.min(WIDTH, Math.max(MIN_WIDTH, view.w * factor))
  const scale = width / view.w
  view.x = at.x - (at.x - view.x) * scale
  view.y = at.y - (at.y - view.y) * scale
  view.w = width
  view.h = width / aspect
  clamp()
}

const onWheel = (e) => zoomBy(Math.exp(e.deltaY * 0.002), toMap(e.clientX, e.clientY))

const pointers = new Map()
let press = null

const codeAt = (e) => e.target.dataset?.code ?? null

function onPointerDown(e) {
  if (e.button > 0) return
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  press =
    pointers.size === 1
      ? { x: e.clientX, y: e.clientY, code: codeAt(e), dragged: false }
      : { ...press, dragged: true }
}

function onPointerMove(e) {
  const last = pointers.get(e.pointerId)
  if (!last) {
    hovered.value = codeAt(e)
    return
  }
  const next = { x: e.clientX, y: e.clientY }

  if (pointers.size === 2) {
    // Pinch to zoom around the midpoint of the two fingers.
    const other = [...pointers].find(([id]) => id !== e.pointerId)[1]
    const before = Math.hypot(last.x - other.x, last.y - other.y)
    const after = Math.hypot(next.x - other.x, next.y - other.y)
    if (after > 0) zoomBy(before / after, toMap((next.x + other.x) / 2, (next.y + other.y) / 2))
  } else {
    if (!press.dragged && Math.hypot(next.x - press.x, next.y - press.y) < 5) return
    if (!press.dragged) {
      press.dragged = true
      svg.value.setPointerCapture(e.pointerId)
    }
    const from = toMap(last.x, last.y)
    const to = toMap(next.x, next.y)
    view.x -= to.x - from.x
    view.y -= to.y - from.y
    clamp()
  }
  pointers.set(e.pointerId, next)
}

function onPointerUp(e) {
  if (!pointers.delete(e.pointerId)) return
  if (props.interactive && press && !press.dragged && press.code) emit('select', press.code)
}

function onPointerCancel(e) {
  pointers.delete(e.pointerId)
}

watch(() => props.region, resetView)
onMounted(resetView)

defineExpose({ focus, resetView })
</script>

<style scoped>
.map-shell {
  position: relative;
}

.map {
  display: block;
  width: 100%;
  aspect-ratio: 1009.67 / 665.96;
  max-height: max(320px, calc(100vh - 280px));
  background: var(--sea);
  border: 1px solid var(--line);
  border-radius: 12px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.map:active {
  cursor: grabbing;
}

.land,
.dot {
  fill: var(--land);
  stroke: var(--coast);
  stroke-width: 0.6;
  vector-effect: non-scaling-stroke;
  transition: fill 0.2s ease;
}

.inert {
  fill: #16222d;
}

.interactive [data-code] {
  cursor: pointer;
}

.interactive [data-code]:hover {
  fill: #47657d;
}

/* !important keeps a highlighted country coloured while hovered. */
.found {
  fill: var(--accent) !important;
}

.correct {
  fill: var(--good) !important;
}

.wrong,
.missed {
  fill: var(--bad) !important;
}

.target {
  fill: var(--warn) !important;
}

.start {
  fill: var(--accent) !important;
}

.path {
  fill: #6d8cff !important;
}

.map-controls {
  position: absolute;
  right: 10px;
  bottom: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.map-controls button {
  width: 34px;
  height: 34px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: rgba(10, 14, 20, 0.85);
  color: var(--text);
  font-size: 1.1rem;
  line-height: 1;
}

.map-controls button:hover {
  border-color: var(--accent);
}

.map-label {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 6px;
  background: rgba(10, 14, 20, 0.9);
  pointer-events: none;
}
</style>
