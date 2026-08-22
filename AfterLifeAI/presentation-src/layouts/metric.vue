<template>
  <div class="slidev-layout default-layout">
    <div class="ds-header">
      <div class="ds-header__label">{{ label || $frontmatter.label || '' }}</div>
      <div class="ds-header__page">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</div>
    </div>
    <div class="metric-layout__body">
      <slot />
      <div class="metric-grid">
        <div v-for="(m, i) in metrics" :key="i" class="metric-grid__item">
          <div class="metric-grid__value">{{ m.value }}<span v-if="m.unit" class="metric-grid__unit">{{ m.unit }}</span></div>
          <div class="metric-grid__label">{{ m.label }}</div>
          <div v-if="m.desc" class="metric-grid__desc">{{ m.desc }}</div>
        </div>
      </div>
    </div>
    <div class="ds-footer">
      <div class="ds-footer__section">{{ section || $frontmatter.section || $slidev.configs.title }}</div>
      <div class="ds-footer__page">{{ String($nav.currentPage).padStart(2, '0') }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: String,
  section: String,
  metrics: { type: Array, default: () => [] },
})
</script>

<style scoped>
.default-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 5% 7% 4%;
}
.metric-layout__body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.metric-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--space-6);
  margin-top: var(--space-4);
}
.metric-grid__item {
  text-align: center;
  padding: var(--space-6) var(--space-4);
  border-right: 1px solid var(--c-line);
}
.metric-grid__item:last-child { border-right: none; }
.metric-grid__value {
  font-size: 2.6rem;
  font-weight: 800;
  color: var(--c-primary-deep);
  line-height: 1;
}
.metric-grid__unit {
  font-size: 1.1rem;
  font-weight: 600;
  margin-left: 0.15em;
}
.metric-grid__label {
  margin-top: var(--space-2);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--c-text);
}
.metric-grid__desc {
  margin-top: var(--space-1);
  font-size: 0.8rem;
  color: var(--c-text-secondary);
}
</style>
