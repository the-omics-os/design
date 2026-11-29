<script setup lang="ts">
// The first slide: the mark and name, then the title (# in Markdown), a lead line and a fine line (date, speaker).
withDefaults(defineProps<{ tone?: 'light' | 'dark' }>(), { tone: 'light' })
</script>

<template>
  <div class="slidev-layout os-slide os-cover" :class="{ dark: tone === 'dark' }">
    <OsLogo :size="20" :dark="tone === 'dark'" />
    <div class="os-cover-body"><slot /></div>
  </div>
</template>

<style scoped>
.os-cover { display: flex; flex-direction: column; padding-top: 48px; padding-bottom: 48px; }
.os-cover-body { margin-top: auto; max-width: 860px; }
.os-cover-body :deep(h1) { margin-bottom: 16px; font-size: 42px; font-weight: 500; line-height: 1.08; letter-spacing: -0.015em; }
.os-cover-body :deep(p) { max-width: 600px; font-size: 15px; line-height: 1.45; }
.os-cover-body :deep(p:last-child) { margin: 40px 0 0; font-size: 10px; color: var(--os-mute); }
</style>
