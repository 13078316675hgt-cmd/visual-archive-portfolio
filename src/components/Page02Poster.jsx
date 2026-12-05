import { useLayoutEffect, useRef } from 'react'
import { artworkTwo } from '../data/artworkManifest.js'
import { initPage02PosterMotion } from '../motion/page02PosterMotion.js'
import { PerformancePicture, performanceImageAttrs, performanceKeyForAsset, performanceWidthsForAsset } from './PerformancePicture.jsx'

export function PageMeta({ number, label }) {
  return <div className="page-meta"><span>{label}</span><b>{number}</b></div>
}

function getAssetDimensions(asset) {
  const [width, height] = asset.resolution.split(/\s*[x脳]\s*/).map(Number)
  return { width, height }
}

function WebsiteKeyVisualArtwork({ asset, className }) {
  return <PerformancePicture
    sourceKey={performanceKeyForAsset(asset)}
    widths={performanceWidthsForAsset(asset)}
    fallback={asset.src}
    sizes={asset.sizes}
    {...getAssetDimensions(asset)}
    className={className}
    alt={asset.alt}
    loading="lazy"
    decoding="async"
  />
}

export function Page02Poster({ website = false }) {
  const sectionRef = useRef(null)
  const asset = artworkTwo
  const pdfMode = document.documentElement.classList.contains('portfolio-pdf-mode')

  useLayoutEffect(() => initPage02PosterMotion(sectionRef.current), [])

  return <section ref={sectionRef} id="key-visual-02" className="key-visual-page key-visual-two kv02-poster page">
    <span id="page-02" className="page-deep-link-alias" aria-hidden="true" />

    <div className="kv02-poster-canvas">
      <div className="kv02-blue-field" aria-hidden="true" />
      <div className="kv02-paper-plane" aria-hidden="true" />
      {!website && <div className="kv02-ghost-title" aria-hidden="true">
        <span>CHARACTER</span>
        <span>ARCHIVE</span>
      </div>}

      <div className="kv02-art-field">
        {website ? <WebsiteKeyVisualArtwork asset={asset} className="kv02-art kv02-art-main" /> : <img
          className="kv02-art kv02-art-main"
          {...imageAttrs(asset)}
          alt={asset.alt}
          loading="eager"
          decoding="async"
        />}
        {pdfMode && <>
        <div className="kv02-art-mask kv02-mask-upper" aria-hidden="true">
          <img className="kv02-art" {...imageAttrs(asset)} alt="" loading="eager" decoding="async" />
        </div>
        <div className="kv02-art-mask kv02-mask-left" aria-hidden="true">
          <img className="kv02-art" {...imageAttrs(asset)} alt="" loading="eager" decoding="async" />
        </div>
        <div className="kv02-art-mask kv02-mask-right" aria-hidden="true">
          <img className="kv02-art" {...imageAttrs(asset)} alt="" loading="eager" decoding="async" />
        </div>
        </>}
      </div>

      <header className="kv02-poster-copy">
        {website ? <>
          <p className="kv02-poster-index" lang="en"><i aria-hidden="true" /> CHARACTER ILLUSTRATION</p>
          <h2 lang="en"><span>KEY VISUAL</span>{' '}<small>02</small></h2>
          <p className="kv02-poster-subtitle">黑白角色主视觉</p>
        </> : <>
          <p className="kv02-poster-index">02 / POSTER PLATE <i aria-hidden="true" /></p>
          <h2><span>KEY VISUAL</span><span>NO. 02</span></h2>
          <p className="kv02-poster-subtitle">CHARACTER ILLUSTRATION / SINGLE WORK<br />BLACK · WHITE · BLUE · SIGNAL RED</p>
        </>}
      </header>

      <p className="kv02-vertical-meta">VISUAL ARCHIVE / CHARACTER CONCEPT</p>
      <p className="kv02-bottom-meta">ARTWORK 02 / 1800 × 2326</p>
      <p className="kv02-field-meta">FIELD 02 / FINAL POSTER</p>
      <i className="kv02-bottom-rule" aria-hidden="true" />
      <i className="kv02-registration" aria-hidden="true" />
    </div>

    <div className="kv02-mobile-legacy">
      <div className="kv-meta kv-title-module">
        <div className="kv-number-row">
          <b>02</b>
          <i className="kv-title-rule" aria-hidden="true" />
        </div>
        <div className="kv-title-copy">
          <h2>KEY VISUAL{' '}<span>02</span></h2>
          <p>CHARACTER ILLUSTRATION</p>
        </div>
      </div>
      <figure className="kv-main">
        {website ? <WebsiteKeyVisualArtwork asset={asset} /> : <img {...imageAttrs(asset)} alt={asset.alt} loading="lazy" decoding="async" />}
        <span className="motion-curtain" aria-hidden="true" />
      </figure>
      <div className="kv-red-shape" aria-hidden="true" />
      <div className="kv-local-plane" aria-hidden="true" />
      <div className="kv-rule kv-rule-a" aria-hidden="true" />
      <div className="kv-rule kv-rule-b" aria-hidden="true" />
      <div className="kv-mark kv-mark-a" aria-hidden="true">+</div>
      <div className="kv-mark kv-mark-b" aria-hidden="true">02</div>
      <PageMeta number="02" label="KEY VISUAL 02" />
    </div>
  </section>
}

export function imageAttrs(asset) {
  const { width, height } = getAssetDimensions(asset)
  return {
    ...performanceImageAttrs(asset, {
      disabled: document.documentElement.classList.contains('portfolio-pdf-mode'),
    }),
    width,
    height,
  }
}
