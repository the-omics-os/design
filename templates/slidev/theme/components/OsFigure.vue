<script setup lang="ts">
// A figure sized by its own aspect ratio (object-fit: contain), so axes are never cropped. Number and caption below.
defineProps<{ src: string; alt: string; n?: number }>()
</script>

<template>
  <figure class="os-figure">
    <img :src="src" :alt="alt" />
    <figcaption v-if="$slots.default"><b v-if="n">Figure {{ n }}.</b> <slot /></figcaption>
  </figure>
</template>
