const artworkSelectors = [
  '.d0919-page01-art img',
  '.kv02-art-main',
  '#key-visual-02 .kv-main img',
  '.marlsa-oracle-art img',
  '.d06-sheet-primary img',
  '.sheet-opening-art img',
  '.marlsa-portrait-lead img',
  '.d06-presentation-art img',
  '.selected-presentation img',
  '.d06-archive-support-a img',
  '.additional-major img',
  '.marlsa-case-art img',
].join(',')

const navigationKeys = new Set(['Tab', 'Enter', ' ', 'Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown'])

export function observeMarlsaArtwork(site) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const entries = new Map()
  const watched = new WeakSet()
  let keyboardNavigation = false

  const finish = (target) => {
    target.removeEventListener('animationend', finishAnimation)
    delete target.dataset.artworkArrival
    observer.unobserve(target)
    entries.delete(target)
  }

  function finishAnimation(event) {
    if (event.target === event.currentTarget && event.animationName === 'marlsa-artwork-arrival') finish(event.currentTarget)
  }

  const observer = new IntersectionObserver((intersections) => {
    for (const { target, isIntersecting } of intersections) {
      const state = entries.get(target)
      if (!state) continue
      state.visible = isIntersecting
      if (!state.visible) {
        if (state.played) finish(target)
        continue
      }
      if (state.pending || state.played) continue
      if (reducedMotion.matches || keyboardNavigation) {
        finish(target)
        continue
      }

      const images = target instanceof HTMLImageElement ? [target] : [...target.querySelectorAll('img')]
      state.pending = true
      Promise.allSettled(images.map((image) => image.decode())).then(() => {
        state.pending = false
        if (!entries.has(target) || !state.visible) return
        if (reducedMotion.matches || keyboardNavigation || !images.some((image) => image.naturalWidth > 1)) {
          finish(target)
          return
        }
        state.played = true
        target.addEventListener('animationend', finishAnimation)
        target.dataset.artworkArrival = 'playing'
      })
    }
  })

  const register = () => {
    for (const target of entries.keys()) if (!target.isConnected) finish(target)
    for (const target of site.querySelectorAll(artworkSelectors)) {
      if (watched.has(target)) continue
      watched.add(target)
      entries.set(target, { visible: false, pending: false, played: false })
      observer.observe(target)
    }
  }
  const mutations = new MutationObserver(register)
  const onKeyDown = (event) => {
    if (navigationKeys.has(event.key)) keyboardNavigation = true
  }
  const onPointerInput = () => { keyboardNavigation = false }
  const onPreferenceChange = () => {
    if (!reducedMotion.matches) return
    for (const [target, state] of entries) if (state.played) finish(target)
  }

  mutations.observe(site, { childList: true })
  window.addEventListener('keydown', onKeyDown, { capture: true })
  window.addEventListener('pointerdown', onPointerInput, { passive: true })
  window.addEventListener('wheel', onPointerInput, { passive: true })
  reducedMotion.addEventListener('change', onPreferenceChange)
  register()

  return () => {
    mutations.disconnect()
    for (const target of entries.keys()) finish(target)
    observer.disconnect()
    window.removeEventListener('keydown', onKeyDown, { capture: true })
    window.removeEventListener('pointerdown', onPointerInput)
    window.removeEventListener('wheel', onPointerInput)
    reducedMotion.removeEventListener('change', onPreferenceChange)
  }
}
