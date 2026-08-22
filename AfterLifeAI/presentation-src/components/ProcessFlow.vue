<template>
  <div class="process">
    <template v-for="(step, i) in steps" :key="i">
      <div class="process__step" :class="{ 'process__step--active': step.active }">
        <div class="process__index">{{ String(i + 1).padStart(2, '0') }}</div>
        <div class="process__title">{{ step.title }}</div>
        <div v-if="step.desc" class="process__desc">{{ step.desc }}</div>
      </div>
      <div v-if="i < steps.length - 1" class="process__arrow">→</div>
    </template>
  </div>
</template>

<script setup>
defineProps({
  steps: { type: Array, required: true }, // [{ title, desc, active }]
})
</script>

<style scoped>
.process {
  display: flex;
  align-items: stretch;
  gap: var(--space-3);
}
.process__step {
  flex: 1;
  border: 1px solid var(--c-line);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  text-align: center;
}
.process__step--active {
  border-color: var(--c-primary);
  background: var(--c-bg-soft);
}
.process__index {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--c-primary);
  margin-bottom: var(--space-2);
}
.process__title { font-size: 0.95rem; font-weight: 700; }
.process__desc {
  margin-top: var(--space-1);
  font-size: 0.78rem;
  color: var(--c-text-secondary);
}
.process__arrow {
  align-self: center;
  color: var(--c-primary-light);
  font-size: 1.1rem;
}
</style>
