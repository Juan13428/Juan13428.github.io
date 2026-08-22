<template>
  <div class="ds-card" :class="{ 'ds-card--soft': soft }">
    <div v-if="icon || $slots.icon" class="ds-card__icon">
      <slot name="icon">{{ icon }}</slot>
    </div>
    <div v-if="title" class="ds-card__title">{{ title }}</div>
    <div class="ds-card__body"><slot /></div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  icon: String,
  soft: { type: Boolean, default: false },
})
</script>

<style scoped>
.ds-card__icon {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  border: 1px solid var(--c-primary);
  color: var(--c-primary-deep);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  margin-bottom: var(--space-3);
}
.ds-card__title {
  font-weight: 700;
  font-size: 1.05rem;
  margin-bottom: var(--space-2);
  color: var(--c-text);
}
.ds-card__body {
  font-size: 0.9rem;
  color: var(--c-text-secondary);
}
</style>
