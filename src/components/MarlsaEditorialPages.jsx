import { useEffect, useRef, useState } from 'react'
import { DirectorySymbol } from './D1001LockedMasterPages.jsx'
import { additionalCharacterDesigns } from '../data/artworkManifest.js'
import { marlsaFeaturedWorks } from '../data/marlsaFeaturedWorks.js'
import resumeContent from '../data/resumeContent.js'
import { PerformancePicture, performanceKeyForAsset, performanceWidthsForAsset } from './PerformancePicture.jsx'

const dragonOath = marlsaFeaturedWorks[0]
const greenOracle = marlsaFeaturedWorks.find(({ href }) => href === '#key-visual-03')
const industrialDesign = additionalCharacterDesigns.find(({ id }) => id === 'design-tianzi')

function EditorialArtwork({ artwork, sizes, ...props }) {
  const [width, height] = artwork.resolution.split(' x ').map(Number)
  return <PerformancePicture
    sourceKey={performanceKeyForAsset(artwork)}
    widths={performanceWidthsForAsset(artwork)}
    fallback={artwork.src}
    sizes={sizes}
    width={width}
    height={height}
    alt={artwork.alt}
    decoding="async"
    {...props}
  />
}

function Arrow({ diagonal = false }) {
  return <span className="marlsa-link-arrow" aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

export function MarlsaPortfolioHome({ deferArtwork = false }) {
  const artworkFrame = useRef(null)
  const [showArtwork, setShowArtwork] = useState(!deferArtwork)

  useEffect(() => {
    if (showArtwork) return undefined
    // Deep links settle before the offscreen homepage competes for the first image request.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setShowArtwork(true)
      observer.disconnect()
    })
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => observer.observe(artworkFrame.current))
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [showArtwork])

  return <section id="title" className="marlsa-portfolio-home" aria-labelledby="marlsa-portfolio-title" tabIndex={-1}>
    <header className="marlsa-front-header marlsa-editorial-frame">
      <a className="marlsa-front-brand" href="#title" aria-label="MARLSA 首页">
        <span aria-hidden="true" />MARLSA
      </a>
      <nav aria-label="作品集导航">
        <a href="#featured-works">精选作品</a>
        <a href="#character-sheets">角色设定</a>
        <a href="#process-workflow">设计案例</a>
        <a className="marlsa-front-contact" href="#about-the-creator">联系 <Arrow diagonal /></a>
      </nav>
    </header>

    <div className="marlsa-front-grid marlsa-editorial-frame">
      <header className="marlsa-front-copy">
        <p className="marlsa-editorial-label" lang="en">CHARACTER CONCEPT ART</p>
        <h1 id="marlsa-portfolio-title" lang="en">MARLSA</h1>
        <p className="marlsa-front-name">{resumeContent.identity.name} <span aria-hidden="true" /> 角色概念设计师</p>
        <p className="marlsa-front-summary">从幻想角色的轮廓到工业服装的结构，探索形象如何讲述角色的身份。</p>
        <div className="marlsa-front-actions">
          <a className="marlsa-editorial-button" href="#featured-works">浏览精选作品 <Arrow /></a>
          <a className="marlsa-editorial-text-link" href="#process-workflow">查看设计案例 <Arrow diagonal /></a>
        </div>
      </header>

      <figure className="marlsa-front-work">
        <a ref={artworkFrame} className="marlsa-front-art" href={dragonOath.href} aria-label={`查看 ${dragonOath.title}`}>
          {showArtwork && <EditorialArtwork artwork={dragonOath.artwork} sizes="(max-width: 720px) 82vw, (max-width: 1024px) 48vw, 540px" loading="eager" fetchPriority={deferArtwork ? 'auto' : 'high'} />}
        </a>
        <figcaption>
          <span><b lang="en">{dragonOath.title}</b><span>{dragonOath.category}</span></span>
          <a href={dragonOath.href} aria-label={`查看 ${dragonOath.title} 详情`}><Arrow diagonal /></a>
        </figcaption>
      </figure>
    </div>
  </section>
}

export function MarlsaGreenOracle() {
  return <section id="key-visual-03" className="marlsa-oracle" aria-labelledby="marlsa-oracle-title" tabIndex={-1}>
    <div className="marlsa-editorial-frame marlsa-oracle-frame">
      <div className="marlsa-oracle-index marlsa-editorial-label" lang="en">
        <span>MARLSA / CONCEPT ARCHIVE</span>
        <span>KV–03</span>
      </div>
      <div className="marlsa-oracle-spread">
        <header className="marlsa-oracle-copy">
          <p className="marlsa-oracle-category">{greenOracle.category}</p>
          <h2 id="marlsa-oracle-title" lang="en"><span>Green</span>{' '}<span>Oracle</span></h2>
          <p className="marlsa-oracle-description">绿色龙形沿角色身后盘卷，飘带与外扩的轮廓延续同一个方向。</p>
        </header>
        <figure className="marlsa-oracle-art">
          <a className="marlsa-artwork-zoom-target" href={greenOracle.artwork.src} data-artwork-viewer="key-visuals" aria-label="放大 Green Oracle" target="_blank" rel="noreferrer">
            <EditorialArtwork
              artwork={greenOracle.artwork}
              sizes="(max-width: 900px) and (orientation: portrait) min(90vw, 535px), (max-width: 720px) min(90vw, 535px), (max-width: 1300px) min(57vw, 74svh), min(760px, 74svh)"
              loading="lazy"
            />
          </a>
        </figure>
      </div>
    </div>
  </section>
}

export function MarlsaFeaturedWorks() {
  return <section id="featured-works" className="marlsa-featured-works marlsa-editorial-frame" aria-labelledby="marlsa-featured-title" tabIndex={-1}>
    <header className="marlsa-editorial-heading">
      <h2 id="marlsa-featured-title"><span lang="en">Selected Works</span><small>精选作品</small></h2>
      <a className="marlsa-editorial-text-link" href="#contents">全部章节 <Arrow /></a>
    </header>
    <div className="marlsa-featured-grid">
      {marlsaFeaturedWorks.map(({ number, title, category, href, artwork }) =>
        <a className="marlsa-featured-card" href={href} key={href}>
          <div className="marlsa-featured-image">
            <EditorialArtwork artwork={artwork} sizes="(max-width: 600px) 78vw, (max-width: 1024px) 27vw, 340px" loading="lazy" fetchPriority="low" />
          </div>
          <div className="marlsa-featured-caption">
            <span className="marlsa-featured-number" aria-hidden="true">{number}</span>
            <div><h3 lang="en">{title}</h3><p>{category}</p></div>
            <Arrow diagonal />
          </div>
        </a>,
      )}
    </div>
  </section>
}

const directoryGroups = [
  {
    label: '作品与研究',
    entries: [
      ['#featured-works', '精选主视觉', 'Selected Works', 'signal'],
      ['#character-sheets', '角色三视图', 'Character Sheets', 'turnaround'],
      ['#selected-works', '角色展示', 'Character Presentation', 'bust'],
      ['#costume-detail', '服装与装备', 'Costume & Props', 'costume'],
      ['#portrait-studies', '肖像研究', 'Portrait Studies', 'portrait'],
      ['#additional-designs', '角色档案', 'Design Archive', 'archive'],
    ],
  },
  {
    label: '关于与联系',
    entries: [
      ['#professional-profile', '关于创作者', 'Profile & Résumé', 'profile'],
      ['#about-the-creator', '联系方式', 'Contact', 'contact'],
    ],
  },
]

export function MarlsaDirectory() {
  return <section id="contents" className="marlsa-editorial-directory" aria-labelledby="marlsa-directory-title" tabIndex={-1}>
    <div className="marlsa-editorial-frame">
      <header className="marlsa-directory-bar">
        <a className="marlsa-directory-back" href="#title"><span aria-hidden="true">←</span> 返回首页</a>
        <p className="marlsa-directory-period">{resumeContent.website.workPeriod}</p>
      </header>

      <div className="marlsa-directory-grid">
        <div className="marlsa-directory-intro">
          <h2 id="marlsa-directory-title"><span lang="en">Index</span><small>作品目录</small></h2>
          <a className="marlsa-directory-case" href="#process-workflow">
            <div className="marlsa-directory-case-emblem">
              <DirectorySymbol type="layers" />
            </div>
            <div className="marlsa-directory-case-caption">
              <div><span>设计案例</span><b>{industrialDesign.titleZh}</b></div>
              <Arrow diagonal />
            </div>
          </a>
        </div>

        <nav className="marlsa-directory-nav" aria-label="作品集章节">
          {directoryGroups.map(({ label, entries }) => <section key={label}>
            <h3>{label}</h3>
            <ul role="list">
              {entries.map(([href, title, english, symbol]) => <li key={href}>
                <a href={href}>
                  <span className="marlsa-directory-link-icon"><DirectorySymbol type={symbol} /></span>
                  <span className="marlsa-directory-link-label"><b>{title}</b><small lang="en">{english}</small></span>
                  <Arrow />
                </a>
              </li>)}
            </ul>
          </section>)}
        </nav>
      </div>
    </div>
  </section>
}

const caseDetails = [
  ['轮廓与身份', '长外套和分片下摆是三面共用的识别特征。正面保留较完整的轮廓，侧面交代衣摆和腿部的距离，背面露出装备的安装位置。'],
  ['材质与信号色', '半透明外壳让里面的服装和三角支撑可见。黑白灰承担大面积明暗，荧光绿只出现在挂件、绑带与长刃等少数识别点。'],
  ['交付与核对', '三视图用来对照同一部件的位置。独立武器图和领口、腰部、背部、鞋靴特写，补足全身图难以读清的结构。'],
]

export function MarlsaDesignCase() {
  return <section id="process-workflow" className="marlsa-design-case marlsa-editorial-frame" aria-labelledby="marlsa-case-title" tabIndex={-1}>
    <header className="marlsa-editorial-heading">
      <h2 id="marlsa-case-title"><span>{industrialDesign.titleZh}</span><small>工业题材角色设定</small></h2>
      <p>设计案例 / {industrialDesign.roleZh}</p>
    </header>
    <p className="marlsa-case-question">怎样让防护层、背部装备与信号长刃各自可辨，同时让三视图一眼看出是同一个角色？</p>
    <div className="marlsa-case-grid">
      <figure className="marlsa-case-art">
        <a className="marlsa-artwork-zoom-target" href={industrialDesign.src} data-artwork-viewer="signal" target="_blank" rel="noreferrer" aria-label={`放大${industrialDesign.titleZh}设定图`}>
          <EditorialArtwork artwork={industrialDesign} sizes="(max-width: 800px) 92vw, 59vw" loading="lazy" />
        </a>
        <figcaption><span>三视图、武器与局部细节</span><a href={industrialDesign.src} data-artwork-viewer="signal" target="_blank" rel="noreferrer">放大查看 <Arrow diagonal /></a></figcaption>
      </figure>
      <div className="marlsa-case-notes">
        <ol>
          {caseDetails.map(([title, detail]) => <li key={title}><h3>{title}</h3><p>{detail}</p></li>)}
        </ol>
        <a className="marlsa-editorial-text-link" href="#costume-detail">查看服装结构章节 <Arrow /></a>
      </div>
    </div>
  </section>
}

export function MarlsaChapterReturn({ artwork }) {
  const work = artwork && marlsaFeaturedWorks.find(({ title }) => title === artwork)
  return <div className="marlsa-chapter-return marlsa-editorial-frame">
    {work && <a className="marlsa-editorial-text-link marlsa-chapter-artwork-link" href={work.artwork.src} data-artwork-viewer="key-visuals" target="_blank" rel="noreferrer">放大查看 <Arrow diagonal /></a>}
    <a className="marlsa-editorial-text-link" href="#contents">作品目录 <Arrow /></a>
  </div>
}
