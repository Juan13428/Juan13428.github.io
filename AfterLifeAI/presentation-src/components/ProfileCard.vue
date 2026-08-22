<template>
  <div class="profile">
    <div class="profile__avatar">
      <img v-if="photo" :src="photo" />
      <span v-else>{{ initials }}</span>
    </div>
    <div class="profile__name">{{ name }}</div>
    <div v-if="role" class="profile__role">{{ role }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  role: String,
  photo: String,
})

const initials = computed(() =>
  props.name
    .split(' ')
    .map(s => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase(),
)
</script>

<style scoped>
.profile { text-align: center; }
.profile__avatar {
  width: 5rem;
  height: 5rem;
  margin: 0 auto var(--space-3);
  border-radius: 50%;
  border: 2px solid var(--c-primary-xlight);
  background: var(--c-bg-soft);
  color: var(--c-primary-deep);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.profile__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profile__name { font-size: 0.95rem; font-weight: 700; }
.profile__role { font-size: 0.78rem; color: var(--c-text-secondary); }
</style>
