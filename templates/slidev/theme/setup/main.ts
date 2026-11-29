import { defineAppSetup } from '@slidev/types'

export default defineAppSetup(({ router }) => {
  // Export hook. Slidev 53 no longer adds `print` to <html> during export, so `html.print` rules would never apply.
  // Mirror Slidev's own print mode: the `?print` query or the /export route. Guard: scripts/check-print-effects.mjs
  if (typeof document === 'undefined') return
  const sync = (to: typeof router.currentRoute.value) =>
    document.documentElement.classList.toggle('print', 'print' in to.query || to.name === 'export')
  router.afterEach(sync)
  router.isReady().then(() => sync(router.currentRoute.value))
})
