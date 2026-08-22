<template>
  <div class="org">
    <div class="org__node" :class="{ 'org__node--root': root }">
      <div class="org__name">{{ node.name }}</div>
      <div v-if="node.role" class="org__role">{{ node.role }}</div>
    </div>
    <div v-if="node.children && node.children.length" class="org__children">
      <div class="org__drop" />
      <div class="org__row">
        <div v-for="(child, i) in node.children" :key="i" class="org__branch">
          <OrgChart :node="child" :root="false" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  node: { type: Object, required: true }, // { name, role, children: [] }
  root: { type: Boolean, default: true },
})
</script>

<style scoped>
.org {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.org__node {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--c-primary-xlight);
  border-radius: var(--radius-md);
  background: var(--c-white);
  text-align: center;
  min-width: 6.5rem;
}
.org__node--root {
  border-color: var(--c-primary);
  background: var(--c-primary);
}
.org__node--root .org__name { color: var(--c-white); }
.org__node--root .org__role { color: var(--c-primary-xlight); }
.org__name { font-size: 0.85rem; font-weight: 700; }
.org__role { font-size: 0.7rem; color: var(--c-text-secondary); }
.org__drop {
  width: 1px;
  height: var(--space-4);
  background: var(--c-line);
  margin: 0 auto;
}
.org__children { display: flex; flex-direction: column; align-items: center; }
.org__row {
  display: flex;
  gap: var(--space-6);
  position: relative;
  padding-top: 1px;
  border-top: 1px solid var(--c-line);
}
.org__branch {
  position: relative;
  padding-top: var(--space-4);
}
.org__branch::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: 1px;
  height: var(--space-4);
  background: var(--c-line);
}
</style>
