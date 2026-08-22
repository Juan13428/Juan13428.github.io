<template>
  <div class="ring" :style="{ width: size + 'px', height: size + 'px' }">
    <div class="ring__ring ring__ring--outer" />
    <div class="ring__ring ring__ring--mid" />
    <div class="ring__arc" />
    <div class="ring__core" :style="{ inset: coreInset }">
      <div class="ring__core-hole" />
      <div class="ring__core-text">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: { type: Number, default: 420 },
  coreRatio: { type: Number, default: 0.56 },
})

const coreInset = computed(() => `${(1 - props.coreRatio) * 50}%`)
</script>

<style scoped>
.ring {
  position: relative;
  flex-shrink: 0;
}
.ring__ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid var(--c-primary-xlight);
}
.ring__ring--mid {
  inset: 9%;
  border-color: var(--c-primary-light);
}
.ring__arc {
  position: absolute;
  inset: -6%;
  border-radius: 50%;
  border: 1px solid transparent;
  border-top-color: var(--c-primary);
  border-right-color: var(--c-primary);
  transform: rotate(35deg);
}
.ring__core {
  position: absolute;
  border-radius: 50%;
  background: var(--c-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ring__core-hole {
  position: absolute;
  width: 34%;
  height: 34%;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.7);
  top: 12%;
  left: 12%;
}
.ring__core-text {
  position: relative;
  color: var(--c-white);
  text-align: center;
  padding: 12%;
}
</style>
