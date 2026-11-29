<script setup lang="ts">
// The mark and the name (docs/logo.md): red file with its own clear space on light, the cropped white file on dark.
// `size` is the height of the shape itself, at least 16 px.
import red from '../../../../assets/logo/omics-os_logo_orange_moreSpaceAroundLogo.svg'
import white from '../../../../assets/logo/omics-os_logo_white.svg'
const props = withDefaults(defineProps<{ size?: number; dark?: boolean }>(), { size: 16 })
// Shape inside the red file: 50 % of its width, 54 % of its height; 27 % free on the left, 20 % right, 21 % top.
const file = props.size / 0.542
const gap = props.size * 0.93 // about the shape's width
const style = props.dark
  ? { height: `${props.size}px`, marginRight: `${gap}px` }
  : { height: `${file}px`, margin: `${-0.21 * file}px ${gap - 0.2 * file}px ${-0.24 * file}px ${-0.269 * file}px` }
</script>

<template>
  <span class="os-logo" :style="{ fontSize: `${size * 0.8}px` }">
    <img :src="dark ? white : red" alt="" :style="style" />
    <span>Omics-OS</span>
  </span>
</template>

<style scoped>
.os-logo { display: inline-flex; align-items: center; font-weight: 650; letter-spacing: -0.01em; line-height: 1; color: var(--os-ink); }
.os-logo img { display: block; width: auto; }
</style>
