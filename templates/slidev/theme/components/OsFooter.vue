<script setup lang="ts">
import { useNav } from '@slidev/client'
defineProps<{ dark?: boolean }>()
const { currentPage, total } = useNav()
</script>

<template>
  <div class="os-footer">
    <OsLogo :dark="dark" />
    <span class="os-footer-page">{{ String(currentPage).padStart(2, '0') }} / {{ String(total).padStart(2, '0') }}</span>
  </div>
</template>

<style scoped>
.os-footer { position: absolute; left: var(--os-x); right: var(--os-x); bottom: 0; height: 48px; display: flex; align-items: center; justify-content: space-between; }
.os-footer-page { font-family: var(--os-mono); font-size: 10px; font-variant-numeric: tabular-nums; color: var(--os-mute); }
</style>
