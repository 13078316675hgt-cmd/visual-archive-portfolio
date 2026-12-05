import { useLayoutEffect } from 'react'
import { initArchiveMotion } from './motion/archiveMotion.js'
import { initD1101HomeMotion } from './motion/d1101HomeMotion.js'

export const PORTFOLIO_URL_ROUTES = Object.freeze([
  { id: 'title', hash: '', aliases: ['#title'] },
  { id: 'featured-works', hash: '#featured-works', aliases: [] },
  { id: 'contents', hash: '#contents', aliases: [] },
  { id: 'key-visual-01', hash: '#key-visual-01', aliases: [] },
  { id: 'key-visual-02', hash: '#key-visual-02', aliases: ['#page-02'] },
  { id: 'key-visual-03', hash: '#key-visual-03', aliases: [] },
  { id: 'process-workflow', hash: '#process-workflow', aliases: [] },
  { id: 'character-sheets', hash: '#character-sheets', aliases: [] },
  { id: 'costume-detail', hash: '#costume-detail', aliases: [] },
  { id: 'portrait-studies', hash: '#portrait-studies', aliases: [] },
  { id: 'selected-works', hash: '#selected-works', aliases: [] },
  { id: 'additional-designs', hash: '#additional-designs', aliases: [] },
  { id: 'professional-profile', hash: '#professional-profile', aliases: ['#resume-contact-resume'] },
  { id: 'about-the-creator', hash: '#about-the-creator', aliases: ['#end', '#resume-contact-contact'] },
])

export function getPortfolioRouteForHash(hash) {
  const mergedCostumeChapter = hash === '#costume-detail'
    && !document.documentElement.classList.contains('portfolio-pdf-mode')
  const destination = mergedCostumeChapter ? '#process-workflow' : hash
  return PORTFOLIO_URL_ROUTES.find((route) => route.hash === destination || route.aliases.includes(destination)) || null
}

function focusChapter(target) {
  if (!(target instanceof HTMLElement)) return
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1
  target.focus({ preventScroll: true })
}

export function usePortfolioMotion() {
  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const root = document.documentElement
    const mobileMotion = window.matchMedia('(max-width: 900px)').matches

    root.classList.toggle('motion-reduced', reduceMotion)

    const resolveAnchorTarget = (hash) => {
      if (!hash || hash === '#') return false

      let targetId
      try {
        targetId = decodeURIComponent(hash.slice(1))
      } catch {
        return null
      }

      return document.getElementById(targetId)
    }

    const navigateToAnchorOnce = (hash, target = resolveAnchorTarget(hash)) => {
      if (!target) return false

      // Deferred sections replace a fixed-height placeholder after the click.
      // Wait for that commit and then calculate the final document position;
      // otherwise scrollIntoView can land on the old placeholder geometry.
      const settle = (attempt = 0) => {
        const resolved = resolveAnchorTarget(hash) || target
        const isPlaceholder = resolved instanceof Element
          && resolved.classList.contains('performance-section-placeholder')
        if (isPlaceholder && attempt < 8) {
          window.requestAnimationFrame(() => settle(attempt + 1))
          return
        }
        resolved.scrollIntoView({
          block: 'start',
          behavior: 'instant',
        })
        const route = getPortfolioRouteForHash(hash)
        focusChapter((route && document.getElementById(route.id)) || resolved)
      }

      window.requestAnimationFrame(() => window.requestAnimationFrame(() => settle()))
      return true
    }

    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    const requestedHash = window.location.hash
    const requestedRoute = getPortfolioRouteForHash(requestedHash)
    const requestedTarget = requestedHash ? resolveAnchorTarget(requestedHash) : document.getElementById('title')

    if (requestedHash && (!requestedRoute || !requestedTarget)) {
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`)
    } else if (requestedHash && requestedTarget) {
      navigateToAnchorOnce(requestedHash, requestedTarget)
    }

    const cleanupArchiveMotion = mobileMotion
      ? initArchiveMotion(document.querySelector('.archive-selection-scene'), { reducedMotion: reduceMotion })
      : () => {}
    const cleanupHomeMotion = initD1101HomeMotion(
      document.querySelector('.d1101-homepage-locked'),
      { reducedMotion: reduceMotion },
    )

    let routeSyncFrame = 0
    let routeSyncUnlockFrame = 0
    let routeSyncSuspended = Boolean(requestedHash && requestedRoute && requestedTarget)
    const routeRoot = document.querySelector('main')
    const routeNodes = new Map()
    const routesAtProbe = new Set()
    let routeObserver
    let routeProbe = 0
    const findViewportRoute = () => {
      for (const element of routesAtProbe) {
        const rect = element.getBoundingClientRect()
        if (rect.top <= routeProbe && rect.bottom > routeProbe) return routeNodes.get(element)
      }
      return null
    }

    const syncViewportRouteToUrl = () => {
      routeSyncFrame = 0
      if (routeSyncSuspended || directoryTransitionFrame) return
      const viewportRoute = findViewportRoute()
      if (!viewportRoute) return
      const currentRoute = getPortfolioRouteForHash(window.location.hash)
      if (currentRoute?.id === viewportRoute.id) return

      const nextUrl = viewportRoute.id === 'title'
        ? `${window.location.pathname}${window.location.search}`
        : `${window.location.pathname}${window.location.search}${viewportRoute.hash}`
      window.history.replaceState(window.history.state, '', nextUrl)
    }

    const scheduleViewportRouteSync = () => {
      if (routeSyncFrame) return
      routeSyncFrame = window.requestAnimationFrame(syncViewportRouteToUrl)
    }

    const observeRouteNodes = () => {
      for (const element of routeNodes.keys()) {
        if (element.parentElement === routeRoot) continue
        routeObserver.unobserve(element)
        routeNodes.delete(element)
        routesAtProbe.delete(element)
      }
      for (const element of routeRoot?.children || []) {
        if (routeNodes.has(element)) continue
        const route = PORTFOLIO_URL_ROUTES.find(({ id }) => id === element.id)
        if (!route) continue
        routeNodes.set(element, route)
        routeObserver.observe(element)
      }
    }

    const observeViewportRoute = () => {
      routeObserver?.disconnect()
      routeNodes.clear()
      routesAtProbe.clear()
      const height = window.innerHeight
      routeProbe = Math.floor(Math.min(height * 0.38, 360))
      // The one-pixel observation band tracks chapter boundaries, including placeholders.
      routeObserver = new IntersectionObserver((entries, observer) => {
        if (observer !== routeObserver) return
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting && routeNodes.has(target)) routesAtProbe.add(target)
          else routesAtProbe.delete(target)
        }
        scheduleViewportRouteSync()
      }, { rootMargin: `-${routeProbe}px 0px -${Math.max(0, height - routeProbe - 1)}px 0px` })
      observeRouteNodes()
    }

    observeViewportRoute()
    const routeMutations = new MutationObserver(observeRouteNodes)
    if (routeRoot) routeMutations.observe(routeRoot, { childList: true })
    window.addEventListener('resize', observeViewportRoute)
    const disposeViewportRoute = () => {
      routeObserver.disconnect()
      routeMutations.disconnect()
      window.removeEventListener('resize', observeViewportRoute)
    }

    const releaseRouteSync = () => {
      window.cancelAnimationFrame(routeSyncUnlockFrame)
      routeSyncUnlockFrame = window.requestAnimationFrame(() => {
        routeSyncSuspended = false
        scheduleViewportRouteSync()
      })
    }

    const navigateHome = (target) => {
      routeSyncSuspended = true
      const shouldReplayHome = Boolean(window.location.hash || window.scrollY > window.innerHeight * 0.6)
      const cleanHomeUrl = window.location.pathname || '/'
      if (window.location.hash || window.location.search) {
        window.history.pushState(null, '', cleanHomeUrl)
      }
      target.scrollIntoView({
        block: 'start',
        behavior: 'instant',
      })
      focusChapter(target)
      document.querySelectorAll('.top-nav a[href^="#"]').forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === '#title')
      })
      if (shouldReplayHome) {
        window.dispatchEvent(new CustomEvent('portfolio:home-enter', { detail: { intentional: true } }))
      }
      releaseRouteSync()
      return true
    }

    let directoryTransitionFrame = 0
    const notifyDirectoryTransition = (phase, detail = {}) => {
      window.dispatchEvent(new CustomEvent(`portfolio:directory-transition-${phase}`, { detail }))
    }

    const cancelDirectoryTransition = () => {
      if (!directoryTransitionFrame) return
      window.cancelAnimationFrame(directoryTransitionFrame)
      directoryTransitionFrame = 0
      document.getElementById('title')?.classList.remove('is-directory-transitioning')
      notifyDirectoryTransition('settled', { interrupted: true })
      routeSyncSuspended = false
      scheduleViewportRouteSync()
    }

    const navigateToDirectory = (target, { fromHome = false } = {}) => {
      routeSyncSuspended = true
      window.cancelAnimationFrame(directoryTransitionFrame)
      notifyDirectoryTransition('start', { fromHome, reducedMotion: reduceMotion })

      const home = document.getElementById('title')
      const homeRect = home?.getBoundingClientRect()
      const homeIsVisible = Boolean(homeRect && homeRect.bottom > 0 && homeRect.top < window.innerHeight * .4)
      const shouldTransition = fromHome && homeIsVisible && !reduceMotion

      if (!shouldTransition) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' })
        target.focus?.({ preventScroll: true })
        notifyDirectoryTransition('settled', { fromHome: false, reducedMotion: reduceMotion })
        releaseRouteSync()
        return true
      }

      home.classList.add('is-directory-transitioning')
      const startY = window.scrollY
      const scrollMargin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
      const destinationY = Math.max(0, target.getBoundingClientRect().top + startY - scrollMargin)
      const duration = 520
      let startTime = 0

      const finish = () => {
        directoryTransitionFrame = 0
        window.scrollTo({ top: destinationY, left: 0, behavior: 'instant' })
        home.classList.remove('is-directory-transitioning')
        target.focus?.({ preventScroll: true })
        notifyDirectoryTransition('settled', { fromHome: true, duration })
        releaseRouteSync()
      }

      const step = (now) => {
        if (!startTime) startTime = now
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = 1 - ((1 - progress) ** 4)
        window.scrollTo({ top: startY + (destinationY - startY) * eased, left: 0, behavior: 'instant' })
        if (progress < 1) directoryTransitionFrame = window.requestAnimationFrame(step)
        else finish()
      }

      directoryTransitionFrame = window.requestAnimationFrame(step)
      return true
    }

    const handleAnchorClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null
      if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return

      const hash = anchor.getAttribute('href')
      const route = getPortfolioRouteForHash(hash)
      if (route && !['title', 'featured-works'].includes(route.id)) window.__portfolioEnsureSection?.(route.id)
      const target = resolveAnchorTarget(hash)
      if (!hash || !target) return

      event.preventDefault()
      cancelDirectoryTransition()
      if (hash === '#title') {
        navigateHome(target)
        return
      }
      if (window.location.hash !== hash) {
        window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
      }
      if (hash === '#contents') {
        const home = document.getElementById('title')
        const homeRect = home?.getBoundingClientRect()
        const fromHome = Boolean(anchor.closest('#title.d1101-homepage-locked') && homeRect && homeRect.bottom > 0 && homeRect.top < window.innerHeight * .4)
        void navigateToDirectory(target, { fromHome })
        return
      }
      routeSyncSuspended = true
      void navigateToAnchorOnce(hash, target)
      releaseRouteSync()
    }

    let historyNavigationFrame = 0
    const handleHistoryNavigation = () => {
      cancelDirectoryTransition()
      routeSyncSuspended = true
      window.cancelAnimationFrame(historyNavigationFrame)
      historyNavigationFrame = window.requestAnimationFrame(() => {
        historyNavigationFrame = 0
        if (window.location.hash) {
          const route = getPortfolioRouteForHash(window.location.hash)
          if (route && !['title', 'featured-works'].includes(route.id)) window.__portfolioEnsureSection?.(route.id)
          if (window.location.hash === '#contents') {
            window.dispatchEvent(new CustomEvent('portfolio:directory-history-enter'))
          }
          void navigateToAnchorOnce(window.location.hash)
          if (window.location.hash === '#contents') {
            window.requestAnimationFrame(() => notifyDirectoryTransition('settled', { history: true }))
          }
          releaseRouteSync()
          return
        }
        const home = document.getElementById('title')
        if (home) {
          navigateToAnchorOnce('#title', home)
          window.dispatchEvent(new CustomEvent('portfolio:home-enter', { detail: { history: true } }))
        }
        releaseRouteSync()
      })
    }

    document.addEventListener('click', handleAnchorClick)
    window.addEventListener('popstate', handleHistoryNavigation)
    window.addEventListener('wheel', cancelDirectoryTransition, { passive: true })
    window.addEventListener('touchstart', cancelDirectoryTransition, { passive: true })
    const cancelOnScrollKey = (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) cancelDirectoryTransition()
    }
    window.addEventListener('keydown', cancelOnScrollKey)
    const disposeAnchorEvents = () => {
      document.removeEventListener('click', handleAnchorClick)
      window.removeEventListener('popstate', handleHistoryNavigation)
      window.removeEventListener('wheel', cancelDirectoryTransition)
      window.removeEventListener('touchstart', cancelDirectoryTransition)
      window.removeEventListener('keydown', cancelOnScrollKey)
    }
    const initialHashFrame = window.requestAnimationFrame(() => {
      releaseRouteSync()
    })

    if (reduceMotion) {
      return () => {
        window.cancelAnimationFrame(initialHashFrame)
        window.cancelAnimationFrame(historyNavigationFrame)
        window.cancelAnimationFrame(directoryTransitionFrame)
        window.cancelAnimationFrame(routeSyncFrame)
        window.cancelAnimationFrame(routeSyncUnlockFrame)
        disposeAnchorEvents()
        disposeViewportRoute()
        window.history.scrollRestoration = previousScrollRestoration
        root.classList.remove('motion-reduced')
        cleanupArchiveMotion()
        cleanupHomeMotion()
      }
    }

    root.classList.add('motion-enabled')

    const touchedNodes = new Set()
    const scenes = []
    const completionTimers = new Set()
    let sceneObserver = null
    const editorialArtwork = '#key-visual-01, #key-visual-02, #key-visual-03, #process-workflow, #character-sheets, #costume-detail, #portrait-studies, #selected-works, #additional-designs'
    const hasEditorialArtwork = (node) => node.closest('.marlsa-site') && node.closest(editorialArtwork)

    const touch = (node) => {
      if (node) touchedNodes.add(node)
      return node
    }

    const scene = (target, name, pattern, duration) => {
      const node = typeof target === 'string' ? document.querySelector(target) : target
      if (!node || hasEditorialArtwork(node)) return null
      node.setAttribute('data-motion-scene', name)
      node.setAttribute('data-motion-pattern', pattern)
      node.style.setProperty('--scene-duration', `var(${duration})`)
      if (!scenes.includes(node)) scenes.push(node)
      return touch(node)
    }

    const setMotion = (selector, type, options = {}, scope = document) => {
      const nodes = Array.from(scope.querySelectorAll(selector)).filter((node) => !hasEditorialArtwork(node))
      nodes.forEach((node, index) => {
        node.setAttribute('data-motion', type)
        if (options.variant) node.setAttribute('data-motion-variant', options.variant)
        if (options.delay != null || options.stagger || options.mobileDelay != null || options.mobileStagger) {
          const baseDelay = mobileMotion && options.mobileDelay != null ? options.mobileDelay : (options.delay || 0)
          const stagger = mobileMotion && options.mobileStagger != null ? options.mobileStagger : (options.stagger || 0)
          const delay = baseDelay + stagger * index
          const requestedMax = mobileMotion
            ? (options.mobileMaxDelay ?? options.maxDelay ?? 110)
            : (options.maxDelay ?? 140)
          const maxDelay = Math.min(requestedMax, mobileMotion ? 110 : 140)
          node.style.setProperty('--motion-delay', `${Math.min(delay, maxDelay)}ms`)
        }
        touch(node)
      })
      return nodes
    }

    scene('#key-visual-01', 'kv01', 'artwork-sequence', '--motion-section')
    scene('#key-visual-03', 'kv03', 'artwork-static-first', '--motion-standard')
    scene('#process-workflow', 'process', 'section-intro', '--motion-standard')
    scene('#character-sheets', 'sheets', 'artwork-sequence', '--motion-section')
    scene('#costume-detail', 'detail', 'artwork-sequence', '--motion-section')
    scene('#portrait-studies', 'portraits', 'artwork-sequence', '--motion-section')
    scene('#selected-works', 'selected', 'artwork-sequence', '--motion-section')
    scene('#additional-designs', 'additional', 'section-intro', '--motion-section')
    scene('#about-the-creator', 'final', 'contact-ending', '--motion-standard')

    setMotion('.title-rule-a, .title-rule-b', 'registration-rule', { stagger: 40, maxDelay: 80 })
    setMotion('.title-lockup h1 span', 'intro-title', { delay: 80, stagger: 60, maxDelay: 200 })
    setMotion('.title-lockup h2, .title-lockup p, .title-contact a, .title-contact p, .title-meta span', 'intro-meta', { delay: 220, stagger: 40, maxDelay: 240 })
    setMotion('.title-cobalt-field', 'intro-field')
    setMotion('.title-scan', 'intro-panel', { stagger: 40, maxDelay: 120 })
    setMotion('.key-visual-page:not(.key-visual-two) .kv-number-row', 'section-title')
    setMotion('.key-visual-page:not(.key-visual-two) .kv-title-rule', 'registration-rule', { delay: 40 })
    setMotion('.key-visual-page:not(.key-visual-two) .kv-title-copy', 'section-copy', { delay: 80 })
    setMotion('.key-visual-one .kv-main', 'artwork-primary', { variant: 'diagonal', delay: 40 })
    setMotion('.key-visual-one .kv-red-shape, .key-visual-one .kv-local-plane, .key-visual-one .kv-rule, .key-visual-one .kv-mark', 'registration-detail', { delay: 160, stagger: 40, maxDelay: 240 })
    setMotion('.key-visual-three .kv-red-shape, .key-visual-three .kv-local-plane, .key-visual-three .kv-rule, .key-visual-three .kv-mark', 'registration-detail', { delay: 80, stagger: 40, maxDelay: 140 })

    setMotion('.editorial-head span, .editorial-head h2', 'section-title', { stagger: 40, maxDelay: 80 })
    setMotion('.editorial-head p', 'section-copy', { delay: 80 })
    setMotion('.sheet-main', 'artwork-primary', { delay: 40 })
    setMotion('.sheet-support', 'artwork-support', { delay: 100, stagger: 40, maxDelay: 220 })
    setMotion('.costume-primary', 'artwork-primary', { delay: 40 })
    setMotion('.detail-crop', 'artwork-support', { delay: 120, stagger: 50, maxDelay: 220 })
    setMotion('.portrait-item', 'artwork-support', { delay: 40, stagger: 70, maxDelay: 120 })
    setMotion('.selected-primary img', 'artwork-primary', { delay: 80, mobileDelay: 40 })
    setMotion('.selected-primary figcaption', 'section-copy', { delay: 160, mobileDelay: 100 })
    setMotion('.selected-support img', 'artwork-support', { delay: 240, stagger: 80, maxDelay: 320, mobileDelay: 160, mobileStagger: 60, mobileMaxDelay: 220 })
    setMotion('.selected-support figcaption', 'section-copy', { delay: 340, stagger: 60, maxDelay: 400, mobileDelay: 200, mobileStagger: 40, mobileMaxDelay: 240 })
    setMotion('.additional-item', 'artwork-support', { delay: 60, stagger: 40, maxDelay: 220 })

    setMotion('.end-page-image', 'end-page-field')
    setMotion('.end-page-hotspot-anchor', 'end-page-control', { delay: 680, stagger: 90, maxDelay: 770, mobileDelay: 520, mobileStagger: 70, mobileMaxDelay: 590 })
    setMotion('.page-meta', 'micro-copy', { delay: 160 })
    setMotion('.selected .page-meta', 'micro-copy', { delay: 400, mobileDelay: 240, mobileMaxDelay: 240 })

    const activateScene = (node) => {
      if (node.classList.contains('is-inview')) return
      node.classList.add('is-inview')
      const completionDelay = window.matchMedia('(max-width: 900px)').matches ? 460 : 520
      const timer = window.setTimeout(() => {
        node.classList.add('is-complete')
        completionTimers.delete(timer)
      }, completionDelay)
      completionTimers.add(timer)
    }

    sceneObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        activateScene(entry.target)
        sceneObserver.unobserve(entry.target)
      })
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' })

    const armScene = (node) => {
      if (!node || node.classList.contains('is-inview')) return
      sceneObserver.observe(node)
      const rect = node.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        activateScene(node)
        sceneObserver.unobserve(node)
      }
    }

    scenes.forEach((node) => sceneObserver.observe(node))

    requestAnimationFrame(() => {
      scenes.forEach((node) => {
        armScene(node)
      })
    })

    const registerMountedSectionMotion = (section) => {
      if (!(section instanceof HTMLElement)) return
      const id = section.id
      let mountedScene = null

      if (id === 'key-visual-01') {
        mountedScene = scene(section, 'kv01', 'artwork-sequence', '--motion-section')
        setMotion('.kv-number-row', 'section-title', {}, section)
        setMotion('.kv-title-rule', 'registration-rule', { delay: 40 }, section)
        setMotion('.kv-title-copy', 'section-copy', { delay: 80 }, section)
        setMotion('.kv-main', 'artwork-primary', { variant: 'diagonal', delay: 40 }, section)
        setMotion('.kv-red-shape, .kv-local-plane, .kv-rule, .kv-mark', 'registration-detail', {
          delay: 160,
          stagger: 40,
          maxDelay: 240,
        }, section)
      } else if (id === 'key-visual-03') {
        mountedScene = scene(section, 'kv03', 'artwork-static-first', '--motion-standard')
        setMotion('.kv-number-row', 'section-title', {}, section)
        setMotion('.kv-title-rule', 'registration-rule', { delay: 40 }, section)
        setMotion('.kv-title-copy', 'section-copy', { delay: 80 }, section)
        setMotion('.kv-red-shape, .kv-local-plane, .kv-rule, .kv-mark', 'registration-detail', {
          delay: 80,
          stagger: 40,
          maxDelay: 140,
        }, section)
      } else if (id === 'character-sheets') {
        mountedScene = scene(section, 'sheets', 'artwork-sequence', '--motion-section')
        setMotion('.editorial-head span, .editorial-head h2', 'section-title', { stagger: 40, maxDelay: 80 }, section)
        setMotion('.editorial-head p', 'section-copy', { delay: 80 }, section)
        setMotion('.sheet-main', 'artwork-primary', { delay: 40 }, section)
        setMotion('.sheet-support', 'artwork-support', { delay: 100, stagger: 40, maxDelay: 220 }, section)
      } else if (id === 'costume-detail') {
        mountedScene = scene(section, 'detail', 'artwork-sequence', '--motion-section')
        setMotion('.editorial-head span, .editorial-head h2', 'section-title', { stagger: 40, maxDelay: 80 }, section)
        setMotion('.editorial-head p', 'section-copy', { delay: 80 }, section)
        setMotion('.costume-primary', 'artwork-primary', { delay: 40 }, section)
        setMotion('.detail-crop', 'artwork-support', { delay: 120, stagger: 50, maxDelay: 220 }, section)
      } else if (id === 'portrait-studies') {
        mountedScene = scene(section, 'portraits', 'artwork-sequence', '--motion-section')
        setMotion('.editorial-head span, .editorial-head h2', 'section-title', { stagger: 40, maxDelay: 80 }, section)
        setMotion('.editorial-head p', 'section-copy', { delay: 80 }, section)
        setMotion('.portrait-item', 'artwork-support', { delay: 40, stagger: 70, maxDelay: 120 }, section)
      } else if (id === 'selected-works') {
        mountedScene = scene(section, 'selected', 'artwork-sequence', '--motion-section')
        setMotion('.editorial-head span, .editorial-head h2', 'section-title', { stagger: 40, maxDelay: 80 }, section)
        setMotion('.editorial-head p', 'section-copy', { delay: 80 }, section)
        setMotion('.selected-primary img', 'artwork-primary', { delay: 80, mobileDelay: 40 }, section)
        setMotion('.selected-primary figcaption', 'section-copy', { delay: 160, mobileDelay: 100 }, section)
        setMotion('.selected-support img', 'artwork-support', {
          delay: 240,
          stagger: 80,
          maxDelay: 320,
          mobileDelay: 160,
          mobileStagger: 60,
          mobileMaxDelay: 220,
        }, section)
        setMotion('.selected-support figcaption', 'section-copy', {
          delay: 340,
          stagger: 60,
          maxDelay: 400,
          mobileDelay: 200,
          mobileStagger: 40,
          mobileMaxDelay: 240,
        }, section)
      } else if (id === 'additional-designs') {
        mountedScene = scene(section, 'additional', 'section-intro', '--motion-section')
        setMotion('.editorial-head span, .editorial-head h2', 'section-title', { stagger: 40, maxDelay: 80 }, section)
        setMotion('.editorial-head p', 'section-copy', { delay: 80 }, section)
        setMotion('.additional-item', 'artwork-support', { delay: 60, stagger: 40, maxDelay: 220 }, section)
      } else if (id === 'professional-profile') {
        mountedScene = scene(section, 'profile', 'section-intro', '--motion-standard')
      } else if (id === 'about-the-creator') {
        mountedScene = scene(section, 'final', 'contact-ending', '--motion-standard')
      }

      setMotion('.page-meta', 'micro-copy', { delay: 160 }, section)
      if (mountedScene) armScene(mountedScene)
    }

    const handleDeferredSectionMounted = (event) => {
      const section = event.detail?.section || document.getElementById(event.detail?.id)
      registerMountedSectionMotion(section)
    }

    window.__portfolioRegisterMountedSection = registerMountedSectionMotion
    window.addEventListener('portfolio:section-mounted', handleDeferredSectionMounted)

    const navLinks = Array.from(document.querySelectorAll('.top-nav a[href^="#"]'))
    const navMap = new Map(navLinks.map((link) => [link.getAttribute('href'), link]))
    const setActiveNav = (href) => {
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === href)
      })
    }

    const activeTargets = [
      ['#title', '#title'],
      ['#contents', '#contents'],
      ['#character-sheets', '#character-sheets'],
      ['#costume-detail', '#character-sheets'],
      ['#portrait-studies', '#character-sheets'],
      ['#selected-works', '#character-sheets'],
      ['#additional-designs', '#character-sheets'],
      ['#professional-profile', '#professional-profile'],
      ['#about-the-creator', '#about-the-creator'],
    ].map(([selector, href]) => {
      const node = document.querySelector(selector)
      return node && navMap.has(href) ? { node, href } : null
    }).filter(Boolean)

    const navObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0]
      const match = activeTargets.find((target) => target.node === visible?.target)
      if (match) setActiveNav(match.href)
    }, { threshold: 0.18, rootMargin: '-18% 0px -58% 0px' })

    activeTargets.forEach(({ node }) => navObserver.observe(node))
    setActiveNav('#title')

    return () => {
      window.cancelAnimationFrame(initialHashFrame)
      window.cancelAnimationFrame(historyNavigationFrame)
      window.cancelAnimationFrame(directoryTransitionFrame)
      window.cancelAnimationFrame(routeSyncFrame)
      window.cancelAnimationFrame(routeSyncUnlockFrame)
      disposeAnchorEvents()
      disposeViewportRoute()
      window.removeEventListener('portfolio:section-mounted', handleDeferredSectionMounted)
      if (window.__portfolioRegisterMountedSection === registerMountedSectionMotion) {
        delete window.__portfolioRegisterMountedSection
      }
      window.history.scrollRestoration = previousScrollRestoration
      sceneObserver.disconnect()
      navObserver.disconnect()
      completionTimers.forEach((timer) => window.clearTimeout(timer))
      completionTimers.clear()
      root.classList.remove('motion-enabled')
      root.classList.remove('motion-reduced')
      navLinks.forEach((link) => link.classList.remove('is-active'))
      cleanupArchiveMotion()
      cleanupHomeMotion()
      scenes.forEach((node) => {
        node.classList.remove('is-inview', 'is-complete')
        node.removeAttribute('data-motion-scene')
        node.removeAttribute('data-motion-pattern')
        node.style.removeProperty('--scene-duration')
      })
      touchedNodes.forEach((node) => {
        node.removeAttribute('data-motion')
        node.removeAttribute('data-motion-variant')
        node.style.removeProperty('--motion-delay')
      })
    }
  }, [])
}
