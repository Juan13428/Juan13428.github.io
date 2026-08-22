<template>
  <div class="kpi">
    <div class="kpi__value">{{ value }}<span v-if="unit" class="kpi__unit">{{ unit }}</span></div>
    <div class="kpi__label">{{ label }}</div>
  </div>
</template>

<script setup>
defineProps({
  value: [String, Number],
  unit: String,
  label: String,
})
</script>

<style scoped>
.kpi { text-align: center; }
.kpi__value {
  font-size: 2.2rem;
  font-weight: 800;
  color: var(--c-primary-deep);
  line-height: 1;
}
.kpi__unit {
  font-size: 1rem;
  font-weight: 600;
  margin-left: 0.15em;
}
.kpi__label {
  margin-top: var(--space-2);
  font-size: 0.85rem;
  color: var(--c-text-secondary);
  font-weight: 600;
}
</style>
