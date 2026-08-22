<template>
  <div class="swot">
    <div class="swot__cell swot__cell--s">
      <div class="swot__tag">S · Strength</div>
      <ul><li v-for="(t, i) in s" :key="i">{{ t }}</li></ul>
    </div>
    <div class="swot__cell swot__cell--w">
      <div class="swot__tag">W · Weakness</div>
      <ul><li v-for="(t, i) in w" :key="i">{{ t }}</li></ul>
    </div>
    <div class="swot__cell swot__cell--o">
      <div class="swot__tag">O · Opportunity</div>
      <ul><li v-for="(t, i) in o" :key="i">{{ t }}</li></ul>
    </div>
    <div class="swot__cell swot__cell--t">
      <div class="swot__tag">T · Threat</div>
      <ul><li v-for="(t, i) in t" :key="i">{{ t }}</li></ul>
    </div>
  </div>
</template>

<script setup>
defineProps({
  s: { type: Array, default: () => [] },
  w: { type: Array, default: () => [] },
  o: { type: Array, default: () => [] },
  t: { type: Array, default: () => [] },
})
</script>

<style scoped>
.swot {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 2px;
  background: var(--c-line);
  border: 1px solid var(--c-line);
  border-radius: var(--radius-md);
  overflow: hidden;
  height: 100%;
}
.swot__cell {
  background: var(--c-white);
  padding: var(--space-4);
}
.swot__cell--s, .swot__cell--o { background: var(--c-bg-soft); }
.swot__tag {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--c-primary-deep);
  margin-bottom: var(--space-2);
}
.swot__cell ul {
  margin: 0;
  padding-left: 1.1em;
  font-size: 0.8rem;
  color: var(--c-text-secondary);
}
</style>
