<script setup lang="ts">
// Status is a grey icon plus a word (docs/ui.md). Red only for the live state and for an error; never green or amber.
import { computed } from 'vue'
type Kind = 'live' | 'done' | 'next' | 'planned' | 'vision' | 'error'
const props = withDefaults(defineProps<{ kind?: Kind; label?: string }>(), { kind: 'live' })
const words: Record<Kind, string> = { live: 'Live', done: 'Done', next: 'Next', planned: 'Planned', vision: 'Vision', error: 'Failed' }
const text = computed(() => props.label ?? words[props.kind])
</script>

<template>
  <span class="os-status" :class="`is-${kind}`">
    <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <circle v-if="kind === 'live'" cx="5" cy="5" r="4" fill="currentColor" />
      <path v-else-if="kind === 'done'" d="M1.5 5.2 4 7.6 8.6 2.6" fill="none" stroke="currentColor" stroke-width="1.4" />
      <path v-else-if="kind === 'error'" d="M2 2l6 6M8 2 2 8" stroke="currentColor" stroke-width="1.4" />
      <circle v-else cx="5" cy="5" r="3.8" fill="none" stroke="currentColor" stroke-width="1.2" :stroke-dasharray="kind === 'vision' ? '1.6 1.4' : undefined" />
    </svg>
    <span>{{ text }}</span>
  </span>
</template>

<style scoped>
.os-status { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 600; line-height: 1; color: var(--os-ink); white-space: nowrap; }
.os-status svg { color: var(--os-mute); flex: none; }
.os-status.is-live svg, .os-status.is-error svg { color: var(--os-red); }
.os-status.is-error { color: var(--os-red-text); }
</style>
