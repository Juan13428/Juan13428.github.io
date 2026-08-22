<template>
  <div class="pyramid">
    <div
      v-for="(level, i) in levels"
      :key="i"
      class="pyramid__level"
      :style="{ width: widthFor(i), background: colorFor(i) }"
    >
      <span class="pyramid__text">{{ level.label }}</span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  levels: { type: Array, required: true }, // top -> bottom, [{ label }]
})

function widthFor(i) {
  const n = props.levels.length
  const min = 42
  const max = 100
  return `${min + ((max - min) * (i + 1)) / n}%`
}
function colorFor(i) {
  const n = props.levels.length
  const t = n > 1 ? i / (n - 1) : 0
  return `color-mix(in srgb, var(--c-primary) ${20 + t * 65}%, white)`
}
</script>

<style scoped>
.pyramid {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.pyramid__level {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  color: var(--c-white);
  font-weight: 700;
  font-size: 0.85rem;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.08);
}
.pyramid__level:first-child { color: var(--c-text); text-shadow: none; }
</style>
