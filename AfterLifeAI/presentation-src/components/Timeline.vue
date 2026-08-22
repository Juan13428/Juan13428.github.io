<template>
  <div class="timeline">
    <div class="timeline__line" />
    <div v-for="(item, i) in items" :key="i" class="timeline__item">
      <div class="timeline__node" :class="{ 'timeline__node--active': item.active }" />
      <div class="timeline__date">{{ item.date }}</div>
      <div class="timeline__title">{{ item.title }}</div>
      <div v-if="item.desc" class="timeline__desc">{{ item.desc }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  items: { type: Array, required: true }, // [{ date, title, desc, active }]
})
</script>

<style scoped>
.timeline {
  position: relative;
  display: flex;
  padding-top: var(--space-4);
}
.timeline__line {
  position: absolute;
  top: calc(var(--space-4) + 6px);
  left: 0;
  right: 0;
  height: 1px;
  background: var(--c-line);
}
.timeline__item {
  flex: 1;
  position: relative;
  padding: 0 var(--space-3);
  text-align: left;
}
.timeline__node {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--c-white);
  border: 2px solid var(--c-primary-xlight);
  margin-bottom: var(--space-3);
}
.timeline__node--active {
  border-color: var(--c-primary);
  background: var(--c-primary);
}
.timeline__date {
  font-size: 0.75rem;
  color: var(--c-primary-deep);
  font-weight: 700;
  margin-bottom: 0.2em;
}
.timeline__title {
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 0.2em;
}
.timeline__desc {
  font-size: 0.8rem;
  color: var(--c-text-secondary);
}
</style>
