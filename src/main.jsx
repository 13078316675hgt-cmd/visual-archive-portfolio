import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './styles.css'
import './gallery.css'
import './content-layout.css'
import './d02-production-fix.css'
import './d03-spread-edge-fix.css'
import './d03-1-directory-motion.css'
import './d03-3-static-integration-motion.css'
import './end-page-responsive.css'
import './d04-motion-art-direction.css'
import './d05-page02-poster.css'
import './d06-inner-pages.css'
import './d07-desktop-art-direction.css'
import './d08-reference-rebuild.css'
import './approved-motion.css'
import './d09-17r-home-end-restoration.css'
import './d09-19-locked-implementation.css'
import './d09-20-home-static.css'
import './performance-loading.css'
import './d10-01-r2-master-integration.css'
import './d11-01-homepage-locked.css'
import './premium-agency-motion.css'
import './marlsa-archive-home.css'
import './marlsa-editorial-pages.css'
import './marlsa-editorial-preview.css'
import './marlsa-artwork-refinement.css'
import { MarlsaChapterReturn, MarlsaDesignCase, MarlsaDirectory, MarlsaFeaturedWorks, MarlsaGreenOracle, MarlsaPortfolioHome } from './components/MarlsaEditorialPages.jsx'
import ViewportPerformance from './components/ViewportPerformance.jsx'
import MarlsaArchiveEnding from './components/MarlsaArchiveEnding.jsx'
import { AdditionalCharacterDesigns, CharacterSheets, MarlsaCostumeDetails, MarlsaPortraitStudies, SelectedWorks } from './components/ContentPortfolioPages.jsx'
import { D0919Page01 } from './components/D0919Pages.jsx'
import { D1001ProfessionalProfile } from './components/D1001LockedMasterPages.jsx'
import { Page02Poster } from './components/Page02Poster.jsx'
import { getPortfolioRouteForHash, PORTFOLIO_URL_ROUTES, usePortfolioMotion } from './portfolioNavigation.js'

const WEBSITE_DEFERRED_SECTIONS = Object.freeze([
  { id: 'contents', Component: MarlsaDirectory, aliases: [] },
  { id: 'key-visual-01', Component: D0919Page01, aliases: [], chapterReturn: true, artwork: 'Dragon Oath' },
  { id: 'key-visual-02', Component: Page02Poster, aliases: ['page-02'], chapterReturn: true, artwork: 'Key Visual 02' },
  { id: 'key-visual-03', Component: MarlsaGreenOracle, aliases: [], chapterReturn: true, artwork: 'Green Oracle' },
  { id: 'process-workflow', Component: MarlsaDesignCase, aliases: [], chapterReturn: true },
  { id: 'character-sheets', Component: CharacterSheets, aliases: [], chapterReturn: true },
  { id: 'costume-detail', Component: MarlsaCostumeDetails, aliases: [], chapterReturn: true },
  { id: 'portrait-studies', Component: MarlsaPortraitStudies, aliases: [] },
  { id: 'selected-works', Component: SelectedWorks, aliases: [], chapterReturn: true },
  { id: 'additional-designs', Component: AdditionalCharacterDesigns, aliases: [], chapterReturn: true },
  { id: 'professional-profile', Component: D1001ProfessionalProfile, aliases: ['resume-contact-resume'], chapterReturn: true },
  { id: 'about-the-creator', Component: MarlsaArchiveEnding, aliases: ['end', 'resume-contact-contact'] },
])

function DeferredPortfolioSection({ definition, mounted, ensureMounted }) {
  const placeholderRef = useRef(null)

  useEffect(() => {
    if (!mounted) return undefined
    let frame = 0
    let disposed = false
    let attempts = 0
    const register = () => {
      if (disposed) return
      const section = document.getElementById(definition.id)
      if (!section || section.classList.contains('performance-section-placeholder')) return
      if (typeof window.__portfolioRegisterMountedSection === 'function') {
        window.__portfolioRegisterMountedSection(section)
        return
      }
      attempts += 1
      if (attempts < 4) {
        frame = window.requestAnimationFrame(register)
        return
      }
      window.dispatchEvent(new CustomEvent('portfolio:section-mounted', {
        detail: { id: definition.id, section },
      }))
    }
    frame = window.requestAnimationFrame(register)
    return () => {
      disposed = true
      window.cancelAnimationFrame(frame)
    }
  }, [definition.id, mounted])

  useEffect(() => {
    if (mounted) return undefined
    const placeholder = placeholderRef.current
    if (!placeholder) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      ensureMounted(definition.id)
      observer.disconnect()
    }, {
      threshold: 0,
      rootMargin: `${Math.round(window.innerHeight * 0.9)}px 0px ${Math.round(window.innerHeight * 0.9)}px 0px`,
    })
    observer.observe(placeholder)
    return () => observer.disconnect()
  }, [definition.id, ensureMounted, mounted])

  if (mounted) return <>
    <definition.Component website />
    {definition.chapterReturn && <MarlsaChapterReturn artwork={definition.artwork} />}
  </>

  return <section
    ref={placeholderRef}
    id={definition.id}
    className="performance-section-placeholder page"
    data-performance-placeholder={definition.id}
    aria-label={`${definition.id} loading boundary`}
    tabIndex={-1}
  >
    {definition.aliases.map((alias) =>
      <span id={alias} className="page-deep-link-alias" aria-hidden="true" key={alias} />,
    )}
    <span className="performance-section-placeholder-mark" aria-hidden="true" />
  </section>
}

function WebsitePortfolioPageSequence({ className, forceContents = false }) {
  const initialRoute = getPortfolioRouteForHash(window.location.hash)
  const initialMounted = WEBSITE_DEFERRED_SECTIONS.some(({ id }) => id === initialRoute?.id)
    ? [initialRoute.id]
    : (forceContents ? ['contents'] : [])
  const [viewer, setViewer] = useState(null)
  const viewerRequest = useRef(0)
  const [deferHomeArtwork] = useState(() => Boolean(initialRoute && initialRoute.id !== 'title'))
  const openArtwork = async (event) => {
    const trigger = event.target.closest?.('a[data-artwork-viewer]')
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const request = ++viewerRequest.current
    const location = window.location.href
    try {
      const { default: Viewer, resolveArtworkGallery } = await import('./MarlsaArtworkViewer.jsx')
      if (request !== viewerRequest.current || location !== window.location.href || !trigger.isConnected) return
      const { gallery, start } = resolveArtworkGallery(trigger)
      setViewer({ Viewer, gallery, start, trigger })
    } catch {
      if (request === viewerRequest.current && window.location.href === location) window.location.assign(trigger.href)
    }
  }

  const closeArtwork = () => {
    const trigger = viewer?.trigger
    setViewer(null)
    trigger?.focus({ preventScroll: true })
  }

  const [mountedSections, setMountedSections] = useState(() => new Set(initialMounted))

  const ensureMounted = useCallback((id) => {
    setMountedSections((current) => {
      if (current.has(id)) return current
      const next = new Set(current)
      next.add(id)
      return next
    })
  }, [])

  useLayoutEffect(() => {
    const ensureSection = (value) => {
      const normalized = String(value || '')
      const hash = normalized.startsWith('#') ? normalized : `#${normalized}`
      const route = getPortfolioRouteForHash(hash)
        || PORTFOLIO_URL_ROUTES.find((candidate) => candidate.id === normalized)
      if (!route) return null
      if (['title', 'featured-works'].includes(route.id)) return document.getElementById(route.id)
      flushSync(() => {
        ensureMounted(route.id)
      })
      return document.getElementById(route.id)
    }
    window.__portfolioEnsureSection = ensureSection
    return () => {
      if (window.__portfolioEnsureSection === ensureSection) {
        delete window.__portfolioEnsureSection
      }
    }
  }, [ensureMounted])

  return <main className={`marlsa-site ${className || ''}`} onClick={openArtwork}>
    <ViewportPerformance />
    <MarlsaPortfolioHome deferArtwork={deferHomeArtwork} />
    <MarlsaFeaturedWorks />
    {WEBSITE_DEFERRED_SECTIONS.map((definition) =>
      <DeferredPortfolioSection
        definition={definition}
        ensureMounted={ensureMounted}
        mounted={mountedSections.has(definition.id)}
        key={definition.id}
      />,
    )}
    {viewer && createElement(viewer.Viewer, { gallery: viewer.gallery, start: viewer.start, closeViewer: closeArtwork })}
  </main>
}

function App() {
  usePortfolioMotion()
  const query = new URLSearchParams(window.location.search)
  const directContentsCapture = query.get('contentsCapture') === '1'

  return <WebsitePortfolioPageSequence
    className={[directContentsCapture ? 'contents-capture-direct' : '', 'home-v9-preview-mode'].filter(Boolean).join(' ') || undefined}
    forceContents={directContentsCapture}
  />
}

const portfolioPdfRoute = /\/portfolio-pdf\/?$/.test(window.location.pathname)

if (portfolioPdfRoute) {
  document.documentElement.classList.add('portfolio-pdf-mode', 'motion-reduced')
}

const rootElement = document.getElementById('root')
const portfolioRoot = import.meta.hot && globalThis.__marlsaPortfolioRoot
  ? globalThis.__marlsaPortfolioRoot
  : createRoot(rootElement)

if (import.meta.hot) globalThis.__marlsaPortfolioRoot = portfolioRoot

if (portfolioPdfRoute) {
  import('./PortfolioPdfApp.jsx').then(({ default: PortfolioPdfApp }) => portfolioRoot.render(<PortfolioPdfApp />))
} else {
  portfolioRoot.render(<App />)
}
