<script setup lang="ts">
// A title and content. Frontmatter: optional `tone: dark`, `footer: false`.
withDefaults(defineProps<{ tone?: 'light' | 'dark'; footer?: boolean }>(), { tone: 'light', footer: true })
</script>

<template>
  <div class="slidev-layout os-slide" :class="{ dark: tone === 'dark' }">
    <slot />
    <OsFooter v-if="footer" :dark="tone === 'dark'" />
  </div>
</template>
