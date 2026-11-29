<script setup lang="ts">
// Two columns under one title. The default slot is the left column, `::right::` the right one.
// Frontmatter: `title`, `leftWidth`, `rightWidth` (grid tracks, default 1fr 1fr), `gap`, `tone`, `footer`.
import { useSlideContext } from '@slidev/client'
withDefaults(defineProps<{ leftWidth?: string; rightWidth?: string; gap?: string; tone?: 'light' | 'dark'; footer?: boolean }>(),
  { leftWidth: '1fr', rightWidth: '1fr', gap: '40px', tone: 'light', footer: true })
// Slidev keeps `title` for the slide list and does not pass it as a prop; read it from the frontmatter.
const { $frontmatter } = useSlideContext()
</script>

<template>
  <div class="slidev-layout os-slide os-two-cols" :class="{ dark: tone === 'dark' }">
    <h1 v-if="$frontmatter.title">{{ $frontmatter.title }}</h1>
    <div class="os-two-cols-grid" :style="{ gridTemplateColumns: `${leftWidth} ${rightWidth}`, gap }">
      <div class="os-col"><slot /></div>
      <div class="os-col"><slot name="right" /></div>
    </div>
    <OsFooter v-if="footer" :dark="tone === 'dark'" />
  </div>
</template>

<style scoped>
.os-two-cols { display: flex; flex-direction: column; }
.os-two-cols-grid { display: grid; flex: 1; min-height: 0; }
.os-col { display: flex; flex-direction: column; min-height: 0; min-width: 0; }
</style>
