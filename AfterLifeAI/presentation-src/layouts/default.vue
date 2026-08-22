<template>
  <div class="slidev-layout default-layout">
    <div class="ds-header">
      <div class="ds-header__label">{{ label || $frontmatter.label || '' }}</div>
      <div class="ds-header__page">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</div>
    </div>
    <div class="default-layout__body">
      <slot />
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
.default-layout__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
</style>
