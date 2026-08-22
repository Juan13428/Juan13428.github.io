<template>
  <div class="linechart">
    <svg :viewBox="`0 0 ${w} ${h}`" preserveAspectRatio="none" class="linechart__svg">
      <polyline
        :points="pointsStr"
        fill="none"
        :stroke="color"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle v-for="(p, i) in coords" :key="i" :cx="p.x" :cy="p.y" r="3.5" :fill="color" />
    </svg>
    <div class="linechart__labels">
      <span v-for="(d, i) in data" :key="i">{{ d.label }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true }, // [{ label, value }]
  color: { type: String, default: 'var(--c-primary)' },
})

const w = 320
const h = 140
const pad = 14

const coords = computed(() => {
  const values = props.data.map(d => d.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const step = props.data.length > 1 ? (w - pad * 2) / (props.data.length - 1) : 0
  return props.data.map((d, i) => ({
    x: pad + step * i,
    y: h - pad - ((d.value - min) / range) * (h - pad * 2),
  }))
})

const pointsStr = computed(() => coords.value.map(p => `${p.x},${p.y}`).join(' '))
</script>

<style scoped>
.linechart__svg { width: 100%; height: 140px; overflow: visible; }
.linechart__labels {
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-2);
  font-size: 0.75rem;
  color: var(--c-text-secondary);
}
</style>
