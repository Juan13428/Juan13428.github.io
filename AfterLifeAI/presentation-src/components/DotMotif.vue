<template>
  <div class="ds-motif">
    <span
      v-for="i in dots"
      :key="i"
      class="ds-motif__dot"
      :class="{ 'ds-motif__dot--active': i === active }"
    />
    <span v-if="line" class="ds-motif__line" />
  </div>
</template>

<script setup>
defineProps({
  dots: { type: Number, default: 5 },
  active: { type: Number, default: 1 },
  line: { type: Boolean, default: true },
})
</script>
