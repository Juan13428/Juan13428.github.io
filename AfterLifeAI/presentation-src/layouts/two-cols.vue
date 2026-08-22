<template>
  <div class="slidev-layout default-layout">
    <div class="ds-header">
      <div class="ds-header__label">{{ label || $frontmatter.label || '' }}</div>
      <div class="ds-header__page">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</div>
    </div>
    <div class="two-cols__intro"><slot /></div>
    <div class="two-cols">
      <div class="two-cols__left">
        <slot name="left" />
      </div>
      <div class="two-cols__right">
        <slot name="right" />
      </div>
    </div>
    <div class="ds-footer">
      <div class="ds-footer__section">{{ section || $frontmatter.section || $slidev.configs.title }}</div>
      <div class="ds-footer__page">{{ String($nav.currentPage).padStart(2, '0') }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: String,
  section: String,
  ratio: { type: String, default: '1:1' }, // e.g. "3:2" widens the left column
})

const columns = computed(() => {
  const [l, r] = props.ratio.split(':').map(Number)
  return `${l}fr ${r}fr`
})
</script>

<style scoped>
.default-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 5% 7% 4%;
}
.two-cols {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: v-bind(columns);
  gap: var(--space-8);
}
.two-cols__left,
.two-cols__right {
  min-width: 0;
  overflow: auto;
}
.two-cols__right {
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.two-cols__intro:not(:empty) {
  margin-bottom: var(--space-4);
}
</style>
