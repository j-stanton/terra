<template>
  <div class="container">
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
      <div>
        <h1 class="h3 mb-1">🗺️ Atlas</h1>
        <p class="text-secondary mb-0">Study up: click the map or a country in the list.</p>
      </div>
      <div class="d-flex gap-2">
        <input v-model="query" class="form-control" type="search" placeholder="Search countries or capitals" aria-label="Search" />
        <select v-model="region" class="form-select w-auto" aria-label="Region">
          <option v-for="r in REGIONS" :key="r">{{ r }}</option>
        </select>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-lg-8">
        <WorldMap ref="map" :states="states" :labelled="allCodes" :region="region" interactive @select="select" />
      </div>
      <div class="col-lg-4">
        <div v-if="selected" class="panel">
          <div class="flag-frame mb-3"><FlagIcon :code="selected.code" :alt="`Flag of ${selected.name}`" /></div>
          <h2 class="h4">{{ selected.name }}</h2>
          <dl class="facts">
            <dt>Capital</dt>
            <dd>{{ selected.capitals.join(' / ') }}</dd>
            <dt>Region</dt>
            <dd>{{ selected.subregion }}</dd>
            <dt>Languages</dt>
            <dd>{{ selected.languages.join(', ') }}</dd>
            <dt>Area</dt>
            <dd>{{ Math.round(selected.area).toLocaleString() }} km²</dd>
            <dt>Neighbours</dt>
            <dd>
              <span v-if="!selected.borders.length">None by land</span>
              <button v-for="code in selected.borders" :key="code" type="button" class="tag me-1 mb-1" @click="select(code)">
                {{ BY_CODE.get(code).name }}
              </button>
            </dd>
          </dl>
        </div>
        <p v-else class="panel text-secondary">No country selected.</p>
      </div>
    </div>

    <div class="row g-2 mt-2">
      <div v-for="c in list" :key="c.code" class="col-6 col-md-4 col-lg-3">
        <button type="button" class="choice entry" @click="select(c.code, true)">
          <span class="mini-flag"><FlagIcon :code="c.code" /></span>
          <span class="flex-grow-1">{{ c.name }}</span>
          <span v-if="known.has(c.code)" class="text-success" title="You know this one">✓</span>
        </button>
      </div>
      <p v-if="!list.length" class="text-secondary">No matches.</p>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import WorldMap from '../components/WorldMap.vue'
import FlagIcon from '../components/FlagIcon.vue'
import { BY_CODE, COUNTRIES, REGIONS, inRegion } from '../data'
import { normalize } from '../lib/text'
import { useStatsStore } from '../stores/statsStore'

const stats = useStatsStore()
const allCodes = new Set(COUNTRIES.map((c) => c.code))

const query = ref('')
const region = ref('World')
const selected = ref(null)
const map = ref(null)

const known = computed(() => new Set(stats.knownCodes))
const states = computed(() => (selected.value ? { [selected.value.code]: 'found' } : {}))
const list = computed(() => {
  const typed = normalize(query.value)
  return inRegion(region.value).filter((c) =>
    [c.name, ...c.aliases, ...c.capitals].some((n) => normalize(n).includes(typed))
  )
})

function select(code, scroll = false) {
  selected.value = BY_CODE.get(code)
  map.value.focus([code], 4)
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
.flag-frame {
  width: 160px;
}

.facts dt {
  font-size: 0.75rem;
  color: var(--muted);
  text-transform: uppercase;
}

.facts dd {
  margin-bottom: 0.6rem;
}

.entry {
  display: flex;
  gap: 0.6rem;
  align-items: center;
  height: 100%;
}

.mini-flag {
  width: 30px;
  flex-shrink: 0;
}
</style>
