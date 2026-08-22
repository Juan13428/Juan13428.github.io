<template>
  <div class="slidev-layout cover-layout">
    <div class="cover-layout__left">
      <div v-if="category || $frontmatter.category" class="cover-layout__category">
        <DotMotif :dots="4" :active="1" />
        <span>{{ category || $frontmatter.category }}</span>
      </div>
      <h1 class="cover-layout__title">
        <slot name="title">{{ title || $frontmatter.title || $slidev.configs.title }}</slot>
      </h1>
      <p v-if="subtitle || $frontmatter.subtitle" class="cover-layout__subtitle">
        {{ subtitle || $frontmatter.subtitle }}
      </p>
      <slot />
      <div v-if="org || $frontmatter.org" class="cover-layout__org">
        {{ org || $frontmatter.org }}
      </div>
    </div>
    <div class="cover-layout__right">
      <Ring :size="440" :core-ratio="0.5" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  subtitle: String,
  category: String,
  org: String,
})
</script>

<style scoped>
.cover-layout {
  display: flex;
  height: 100%;
}
.cover-layout__left {
  flex: 1.3;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 4% 0 9%;
}
.cover-layout__right {
  flex: 1;
  position: relative;
  background: var(--c-bg-soft);
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-layout__category {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: 0.8rem;
  letter-spacing: 0.16em;
  color: var(--c-primary-deep);
  font-weight: 700;
  margin-bottom: var(--space-6);
  text-transform: uppercase;
}
.cover-layout__title {
  font-size: var(--fs-cover-title);
  font-weight: 800;
  line-height: 1.28;
  margin: 0 0 var(--space-4);
  letter-spacing: -0.02em;
}
.cover-layout__subtitle {
  font-size: 1.05rem;
  color: var(--c-text-secondary);
  margin-bottom: var(--space-8);
}
.cover-layout__org {
  margin-top: var(--space-12);
  font-size: 0.8rem;
  color: var(--c-text-secondary);
}
</style>
