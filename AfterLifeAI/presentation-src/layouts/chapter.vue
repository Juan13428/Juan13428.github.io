<template>
  <div class="slidev-layout chapter-layout">
    <div class="chapter-layout__motif">
      <DotMotif :dots="6" :active="chapterIndex" />
    </div>
    <div class="chapter-layout__ring-wrap">
      <Ring :size="520" :core-ratio="0.58">
        <div class="chapter-layout__label">{{ chapterNo || $frontmatter.chapterNo }}</div>
        <div class="chapter-layout__title">{{ chapterTitle || $frontmatter.chapterTitle }}</div>
        <div class="chapter-layout__subtitle">{{ subtitle || $frontmatter.subtitle }}</div>
      </Ring>
    </div>
  </div>
</template>

<script setup>
defineProps({
  chapterNo: String,
  chapterTitle: String,
  subtitle: String,
  chapterIndex: { type: Number, default: 1 },
})
</script>

<style scoped>
.chapter-layout {
  position: relative;
  height: 100%;
  background: linear-gradient(180deg, #fbfbff 0%, var(--c-bg-soft) 100%);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 8%;
}
.chapter-layout__motif {
  position: absolute;
  top: 8%;
  left: 8%;
}
.chapter-layout__ring-wrap {
  display: flex;
}
.chapter-layout__label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  opacity: 0.85;
  margin-bottom: 0.6em;
}
.chapter-layout__title {
  font-size: 1.9rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  line-height: 1.2;
  margin-bottom: 0.5em;
}
.chapter-layout__subtitle {
  font-size: 0.85rem;
  opacity: 0.9;
}
</style>
