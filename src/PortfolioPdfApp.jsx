import { useLayoutEffect, useRef } from 'react'
import './portfolio-pdf.css'
import { ApprovedPage03Motion } from './components/ApprovedMotionPages.jsx'
import { D0919Page01 } from './components/D0919Pages.jsx'
import { D1001AboutCreator, D1001Directory, D1001ProcessWorkflow, D1001ProfessionalProfile } from './components/D1001LockedMasterPages.jsx'
import { AdditionalCharacterDesigns, CharacterSheets, CostumeDetail, PortraitStudies, SelectedWorks } from './components/ContentPortfolioPages.jsx'
import { imageAttrs, Page02Poster, PageMeta } from './components/Page02Poster.jsx'
import { artworkThree } from './data/artworkManifest.js'
import resumeContent from './data/resumeContent.js'
import softwareLogoAssets from './data/softwareLogoAssets.js'
import { initD06Page03Motion } from './motion/innerPagesMotion.js'
import { usePortfolioMotion } from './portfolioNavigation.js'

function HomeV9Preview() {
  const base = import.meta.env.BASE_URL
  const poster = `${base}assets/d11-home/homepage-master-locked-1672x941.png`
  const posterWebp = `${base}assets/d11-home/homepage-master-locked-1672x941.webp`
  const posterSrcSet = [
    `${base}assets/d11-home/homepage-master-locked-480.webp 480w`,
    `${base}assets/d11-home/homepage-master-locked-720.webp 720w`,
    `${base}assets/d11-home/homepage-master-locked-960.webp 960w`,
    `${base}assets/d11-home/homepage-master-locked-1280.webp 1280w`,
    `${posterWebp} 1672w`,
  ].join(', ')

  return <section
    id="title"
    className="home-v9-preview d1101-homepage-locked"
    data-home-visual="d11-01-locked-poster"
    aria-labelledby="d1101-homepage-title"
    tabIndex={-1}
  >
    <div className="d1101-homepage-poster">
      <picture className="performance-picture">
        <source type="image/webp" srcSet={posterSrcSet} sizes="100vw" />
        <img
          className="d1101-homepage-master"
          src={poster}
          alt=""
          width="1672"
          height="941"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          draggable="false"
          aria-hidden="true"
        />
      </picture>

      <span className="d1101-homepage-title-backdrop" aria-hidden="true" />
      <picture className="performance-picture">
        <source type="image/webp" srcSet={posterSrcSet} sizes="100vw" />
        <img
          className="d1101-homepage-title-clone"
          src={poster}
          alt=""
          width="1672"
          height="941"
          loading="eager"
          decoding="async"
          draggable="false"
          aria-hidden="true"
        />
      </picture>
      <span className="d1101-homepage-opening-veil" aria-hidden="true" />

      <h1 id="d1101-homepage-title" className="d1101-visually-hidden" lang="zh-CN">个人作品集</h1>
      <nav className="d1101-homepage-links" aria-label="Homepage poster navigation">
        <a className="d1101-homepage-hotspot d1101-homepage-hotspot-brand" href="#contents" aria-label="Open portfolio directory from Archive Studio" />
        <a className="d1101-homepage-hotspot d1101-homepage-hotspot-prev" href="#about-the-creator" aria-label="Previous section: About the Creator" />
        <a className="d1101-homepage-hotspot d1101-homepage-hotspot-next" href="#contents" aria-label="Next section: Portfolio Directory" />
        <a className="d1101-homepage-hotspot d1101-homepage-hotspot-grid" href="#contents" aria-label="Open portfolio directory grid" />
        <a className="d1101-homepage-hotspot d1101-homepage-hotspot-selected" href="#contents" aria-label="Open Selected Works directory" />
        <a className="d1101-homepage-hotspot d1101-homepage-hotspot-scroll" href="#contents" aria-label="Scroll to explore the portfolio directory" />
      </nav>
    </div>
  </section>
}

function KeyVisualThree() {
  const sectionRef = useRef(null)
  const asset = artworkThree

  useLayoutEffect(() => initD06Page03Motion(sectionRef.current), [])

  return <section ref={sectionRef} id="key-visual-03" className="key-visual-page key-visual-three page d06-page03 d08-page03" data-d06-page="03" data-d08-page="03">
    <ApprovedPage03Motion />
    <div className="d06-desktop-layout d08-page03-canvas">
      <div className="d08-page03-green-field" aria-hidden="true" />
      <div className="d08-page03-orbit d08-page03-orbit-a" aria-hidden="true" />
      <div className="d08-page03-orbit d08-page03-orbit-b" aria-hidden="true" />
      <figure className="d08-page03-art">
        <img {...imageAttrs(asset)} alt={asset.alt} loading="eager" decoding="async" className="d06-critical-art" />
      </figure>
      <div className="d08-page03-ribbon d08-page03-ribbon-a" aria-hidden="true" />
      <div className="d08-page03-ribbon d08-page03-ribbon-b" aria-hidden="true" />
      <div className="d08-page03-lower-wave" aria-hidden="true" />
      <header className="d08-page03-copy">
        <span>03 / CHARACTER ILLUSTRATION</span>
        <h2><span>KEY</span><span>VISUAL</span></h2>
        <p>GREEN DRAGON / CHARACTER STUDY</p>
      </header>
      <div className="d08-page03-index"><b>03</b><span>ARTWORK 03 / 1800 × 1996</span></div>
      <p className="d08-page03-side">FORM / RIBBON / SILHOUETTE</p>
    </div>

    <div className="d06-mobile-legacy">
      <div className="kv-meta kv-title-module">
        <div className="kv-number-row"><b>03</b><i className="kv-title-rule" aria-hidden="true" /></div>
        <div className="kv-title-copy"><h2>GREEN ORACLE</h2><p>CHARACTER ILLUSTRATION</p></div>
      </div>
      <figure className="kv-main">
        <img {...imageAttrs(asset)} alt={asset.alt} loading="lazy" decoding="async" />
      </figure>
      <div className="kv-red-shape" aria-hidden="true" />
      <div className="kv-local-plane" aria-hidden="true" />
      <div className="kv-rule kv-rule-a" aria-hidden="true" />
      <div className="kv-rule kv-rule-b" aria-hidden="true" />
      <div className="kv-mark kv-mark-a" aria-hidden="true">+</div>
      <div className="kv-mark kv-mark-b" aria-hidden="true">03</div>
      <PageMeta number="03" label="KEY VISUAL 03" />
    </div>
  </section>
}

function PortfolioResumeDetails() {
  const {
    contact,
    coreCapabilities,
    identity,
    profile,
    software,
    strengths,
    workflow,
  } = resumeContent

  return <section
    id="pdf-resume-details"
    className="pdf-resume-details page"
    aria-labelledby="pdf-resume-details-title"
  >
    <div className="pdf-resume-atmosphere" aria-hidden="true">
      <i className="pdf-resume-axis pdf-resume-axis-x" />
      <i className="pdf-resume-axis pdf-resume-axis-y" />
      <i className="pdf-resume-corner pdf-resume-corner-a" />
      <i className="pdf-resume-corner pdf-resume-corner-b" />
      <i className="pdf-resume-register pdf-resume-register-a" />
      <i className="pdf-resume-register pdf-resume-register-b" />
    </div>

    <header className="pdf-resume-header">
      <div className="pdf-resume-index">
        <span>11 / FULL RESUME DETAILS</span>
        <span>VISUAL ARCHIVE / PROFESSIONAL PROFILE</span>
      </div>
      <div className="pdf-resume-title">
        <p>CHARACTER CONCEPT ARTIST</p>
        <h2 id="pdf-resume-details-title">PROFESSIONAL<br />PROFILE</h2>
      </div>
      <div className="pdf-resume-identity">
        <strong>{identity.name}</strong>
        <span>{identity.title}</span>
      </div>
    </header>

    <div className="pdf-resume-columns">
      <div className="pdf-resume-column pdf-resume-profile-column">
        <section className="pdf-resume-block">
          <h3><span>01</span>PROFILE</h3>
          <div className="pdf-resume-profile-copy">
            {profile.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>

        <section className="pdf-resume-block pdf-resume-software">
          <h3><span aria-hidden="true"></span>SOFTWARE / TOOLS</h3>
          <div className="pdf-resume-software-list">
            {software.map((item) => <article key={item.name}>
              <img className="pdf-resume-software-logo" src={softwareLogoAssets[item.name]} alt="" width="36" height="36" decoding="async" />
              <div><h4>{item.name}</h4><p>{item.usage}</p></div>
            </article>)}
          </div>
        </section>
      </div>

      <section className="pdf-resume-column pdf-resume-block pdf-resume-capabilities">
        <h3><span>02</span>CORE CAPABILITIES</h3>
        <div className="pdf-resume-capability-list">
          {coreCapabilities.map((item, index) => <article key={item.title}>
            <b>{String(index + 1).padStart(2, '0')}</b>
            <div>
              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          </article>)}
        </div>
      </section>

      <section className="pdf-resume-column pdf-resume-block pdf-resume-workflow">
        <h3><span>03</span>DESIGN WORKFLOW</h3>
        <ol>
          {workflow.map((item) => <li key={item.number}>
            <b>{item.number}</b>
            <div>
              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          </li>)}
        </ol>
      </section>
    </div>

    <section className="pdf-resume-strengths pdf-resume-block">
      <h3><span>04</span>PROFESSIONAL STRENGTHS</h3>
      <ul>
        {strengths.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>

    <footer className="pdf-resume-footer">
      <span>PROFILE RECORD / 11 OF 12</span>
      <span>{identity.name} / {identity.title}</span>
      <span>WECHAT / {contact.wechat}</span>
    </footer>
  </section>
}

function PortfolioPageSequence({ className, includeResumeDetails = false }) {
  return <main className={className}>
    <HomeV9Preview />
    <D1001Directory />
    <D0919Page01 />
    <Page02Poster />
    <KeyVisualThree />
    <D1001ProcessWorkflow />
    <CharacterSheets />
    <CostumeDetail />
    <PortraitStudies />
    <SelectedWorks />
    <AdditionalCharacterDesigns />
    {includeResumeDetails ? <PortfolioResumeDetails /> : <D1001ProfessionalProfile />}
    <D1001AboutCreator />
  </main>
}

export default function PortfolioPdfApp() {
  usePortfolioMotion()
  return <PortfolioPageSequence
    className="home-v9-preview-mode portfolio-pdf-root"
    includeResumeDetails
  />
}
