import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// The theme reads fonts, logos and tokens from the design repository root; let the dev server (and export) serve them.
export default defineConfig({
  server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
})
