<template>
  <div class="bars">
    <div v-for="(d, i) in data" :key="i" class="bars__row">
      <div class="bars__label">{{ d.label }}</div>
      <div class="bars__track">
        <div
          class="bars__fill"
          :class="{ 'bars__fill--muted': d.muted }"
          :style="{ width: pct(d.value) + '%' }"
        />
      </div>
      <div class="bars__value">{{ d.value }}{{ unit }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true }, // [{ label, value, muted }]
  max: Number,
  unit: { type: String, default: '' },
})

const computedMax = computed(() => props.max ?? Math.max(...props.data.map(d => d.value), 1))
function pct(v) {
  return Math.min(100, (v / computedMax.value) * 100)
}
</script>

<style scoped>
.bars { display: flex; flex-direction: column; gap: var(--space-3); }
.bars__row {
  display: grid;
  grid-template-columns: 5.5rem 1fr 3rem;
  align-items: center;
  gap: var(--space-3);
}
.bars__label { font-size: 0.85rem; color: var(--c-text-secondary); text-align: right; }
.bars__track {
  height: 10px;
  border-radius: 999px;
  background: var(--c-bg-soft);
  overflow: hidden;
}
.bars__fill {
  height: 100%;
  border-radius: 999px;
  background: var(--c-primary);
}
.bars__fill--muted { background: var(--c-primary-xlight); }
.bars__value { font-size: 0.85rem; font-weight: 700; color: var(--c-primary-deep); }
</style>
