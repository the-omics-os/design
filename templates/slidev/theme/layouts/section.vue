<script setup lang="ts">
// A divider between parts: one large plain title and an optional line under it.
withDefaults(defineProps<{ tone?: 'light' | 'dark'; footer?: boolean }>(), { tone: 'light', footer: true })
</script>

<template>
  <div class="slidev-layout os-slide os-section" :class="{ dark: tone === 'dark' }">
    <div class="os-section-body"><slot /></div>
    <OsFooter v-if="footer" :dark="tone === 'dark'" />
  </div>
</template>

<style scoped>
.os-section { display: flex; align-items: center; }
.os-section-body { max-width: 720px; }
.os-section-body :deep(h1) { margin-bottom: 12px; font-size: 42px; font-weight: 500; line-height: 1.08; letter-spacing: -0.015em; }
.os-section-body :deep(p) { font-size: 15px; color: var(--os-mute); }
</style>
