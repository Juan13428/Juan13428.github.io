<template>
  <div class="slidev-layout end-layout">
    <div class="end-layout__ring">
      <Ring :size="ringSize" :core-ratio="0.5" />
    </div>
    <div class="end-layout__text">
      <h1 class="end-layout__title"><slot name="title">{{ title || $frontmatter.title || 'Thank You' }}</slot></h1>
      <p v-if="subtitle || $frontmatter.subtitle" class="end-layout__subtitle">{{ subtitle || $frontmatter.subtitle }}</p>
      <div class="end-layout__extra"><slot /></div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: String,
  subtitle: String,
  compact: { type: Boolean, default: false },
})

const ringSize = computed(() => (props.compact ? 220 : 360))
</script>

<style scoped>
.end-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: var(--c-bg-soft);
  padding: 4% 8%;
  overflow-y: auto;
}
.end-layout__ring { margin-bottom: var(--space-6); flex-shrink: 0; }
.end-layout__title {
  font-size: var(--fs-cover-title);
  font-weight: 800;
  margin: 0 0 var(--space-3);
}
.end-layout__subtitle {
  font-size: 1rem;
  color: var(--c-text-secondary);
}
.end-layout__extra {
  max-width: 640px;
  margin: 0 auto;
}
.end-layout__extra :deep(blockquote) {
  margin: var(--space-4) 0 0;
  padding: 0;
  border: none;
  font-size: 0.9rem;
  color: var(--c-text-secondary);
  font-style: italic;
  line-height: 1.75;
}
.end-layout__extra :deep(blockquote strong) {
  font-style: normal;
}
</style>
