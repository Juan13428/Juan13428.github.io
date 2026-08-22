<template>
  <div class="slidev-layout default-layout">
    <div class="ds-header">
      <div class="ds-header__label">{{ label || $frontmatter.label || '' }}</div>
      <div class="ds-header__page">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</div>
    </div>
    <div class="three-cols__intro"><slot /></div>
    <div class="three-cols">
      <div class="three-cols__col"><slot name="col1" /></div>
      <div class="three-cols__col"><slot name="col2" /></div>
      <div class="three-cols__col"><slot name="col3" /></div>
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
})
</script>

<style scoped>
.default-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 5% 7% 4%;
}
.three-cols {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-6);
}
.three-cols__col {
  min-width: 0;
  overflow: auto;
}
.three-cols__intro:not(:empty) {
  margin-bottom: var(--space-4);
}
</style>
