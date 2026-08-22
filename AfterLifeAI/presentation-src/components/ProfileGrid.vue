<template>
  <div class="profile-grid">
    <ProfileCard v-for="(p, i) in people" :key="i" :name="p.name" :role="p.role" :photo="p.photo" />
  </div>
</template>

<script setup>
defineProps({
  people: { type: Array, required: true }, // [{ name, role, photo }]
})
</script>

<style scoped>
.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: var(--space-6);
}
</style>
