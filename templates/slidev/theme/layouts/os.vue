<script setup lang="ts">
// Full-bleed canvas from the pitch decks: (0, 0) is the slide corner, 980 x 551, for blocks placed with v-drag.
// Frontmatter: optional `tone: dark`, `footer: false`.
withDefaults(defineProps<{ tone?: 'light' | 'dark'; footer?: boolean }>(), { tone: 'light', footer: true })
</script>

<template>
  <div class="slidev-layout os-slide os-canvas" :class="{ dark: tone === 'dark' }">
    <div class="os-canvas-content"><slot /></div>
    <OsFooter v-if="footer" :dark="tone === 'dark'" />
  </div>
</template>

<style scoped>
.slidev-layout.os-canvas { padding: 0; }
.os-canvas-content { position: absolute; inset: 0; }
</style>
