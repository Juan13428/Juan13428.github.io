<template>
  <div class="donut" :style="{ width: size + 'px', height: size + 'px' }">
    <div class="donut__ring" :style="{ background: gradient }">
      <div class="donut__hole">
        <div class="donut__percent">{{ percent }}<span class="donut__percent-sign">%</span></div>
        <div v-if="label" class="donut__label">{{ label }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  percent: { type: Number, required: true },
  size: { type: Number, default: 180 },
  label: String,
  color: { type: String, default: 'var(--c-primary)' },
  track: { type: String, default: 'var(--c-bg-soft)' },
})

const gradient = computed(() => {
  const deg = Math.min(Math.max(props.percent, 0), 100) * 3.6
  return `conic-gradient(${props.color} 0deg ${deg}deg, ${props.track} ${deg}deg 360deg)`
})
</script>

<style scoped>
.donut__ring {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.donut__hole {
  width: 72%;
  height: 72%;
  border-radius: 50%;
  background: var(--c-white);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.donut__percent {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--c-primary-deep);
}
.donut__percent-sign { font-size: 0.9rem; font-weight: 600; }
.donut__label {
  font-size: 0.75rem;
  color: var(--c-text-secondary);
  margin-top: 0.2em;
}
</style>
