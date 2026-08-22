<template>
  <div class="slidev-layout default-layout">
    <div class="ds-header">
      <div class="ds-header__label">{{ label || $frontmatter.label || '' }}</div>
      <div class="ds-header__page">{{ String($nav.currentPage).padStart(2, '0') }} / {{ String($nav.total).padStart(2, '0') }}</div>
    </div>
    <div class="image-text" :class="`image-text--${side}`">
      <div class="image-text__image">
        <img v-if="image" :src="image" :class="rounded ? 'is-rounded' : 'is-rect'" />
        <div v-else class="image-text__placeholder"><slot name="image" /></div>
      </div>
      <div class="image-text__text"><slot /></div>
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
  image: String,
  side: { type: String, default: 'right' }, // 'left' | 'right'
  rounded: { type: Boolean, default: true },
})
</script>

<style scoped>
.default-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 5% 7% 4%;
}
.image-text {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  gap: var(--space-8);
}
.image-text--left { flex-direction: row-reverse; }
.image-text__image {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.image-text__image img.is-rounded {
  max-width: 100%;
  max-height: 60vh;
  border-radius: var(--radius-lg);
  border: 2px solid var(--c-primary-xlight);
  object-fit: cover;
}
.image-text__image img.is-rect {
  max-width: 100%;
  max-height: 60vh;
  border-radius: var(--radius-md);
  object-fit: cover;
}
.image-text__placeholder {
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: var(--radius-lg);
  background: var(--c-bg-soft);
  border: 1px dashed var(--c-primary-xlight);
}
.image-text__text {
  flex: 1;
  min-width: 0;
}
</style>
