<template>
  <div class="slidev-layout toc-layout">
    <div class="ds-header">
      <div>
        <div class="ds-header__label">{{ label || 'CONTENTS' }}</div>
        <div class="ds-header__title">{{ title || '목차' }}</div>
      </div>
      <div class="ds-header__page">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</div>
    </div>
    <div class="toc-layout__body">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  label: String,
})
</script>

<style scoped>
.toc-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 6% 9%;
}
.toc-layout__body {
  flex: 1;
  display: flex;
  align-items: center;
}
.toc-layout__body :deep(ol) {
  list-style: none;
  counter-reset: toc;
  padding: 0;
  margin: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.toc-layout__body :deep(li) {
  counter-increment: toc;
  display: flex;
  align-items: center;
  gap: var(--space-4);
  font-size: 1.2rem;
  font-weight: 700;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--c-line);
}
.toc-layout__body :deep(li)::before {
  content: counter(toc, decimal-leading-zero);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  border: 1px solid var(--c-primary);
  color: var(--c-primary-deep);
  font-size: 0.85rem;
  font-weight: 700;
  flex-shrink: 0;
}
</style>
