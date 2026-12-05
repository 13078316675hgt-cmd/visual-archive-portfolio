import React, { useLayoutEffect, useRef, useState } from 'react'
import { signalDetails } from '../data/marlsaSignalDetails.js'
import {
  additionalCharacterDesigns,
  characterSheets,
  portraitStudies,
  selectedWorks,
} from '../data/artworkManifest.js'
import {
  initD06Page04Motion,
  initD06Page05Motion,
  initD06Page06PrimaryMotion,
  initD06Page06SecondaryMotion,
  initD06Page07Motion,
} from '../motion/innerPagesMotion.js'
import { PerformancePicture, performanceImageAttrs, performanceKeyForAsset, performanceWidthsForAsset } from './PerformancePicture.jsx'

const CONTENT_ALT = Object.freeze({
  'sheet-01': '黑蓝配色短发角色正面、侧面、背面三视图设定',
  'sheet-02': '紫白配色长发角色正面、侧面、背面三视图设定',
  'sheet-03': '黑白红配色兜帽角色正面、侧面、背面三视图设定',
  'sheet-04': '黑金配色白发角色正面、侧面、背面三视图设定',
  'portrait-01': '黑色背景中白发持剑角色的半身肖像',
  'portrait-white-hair': '浅色背景中白发红角角色的横向半身肖像',
  'character-presentation-purple': '紫白配色长发角色展示页，包含全身造型与配色说明',
  'study-red-profile': '浅绿色背景中的红发侧脸角色横向肖像',
  'study-blue-sky': '蓝天雪山背景中的白发角色横向肖像',
  'design-14': '黑白金配色女性角色正面、侧面、背面三视图设定',
  'design-15': '黑白蓝配色短发角色正面、侧面、背面三视图设定',
  'design-16': '白橙配色角色正面、侧面、背面三视图设定',
  'design-tianzi': '黑白荧光绿配色工业女性角色正面、侧面、背面三视图与武器设定',
})

function getAssetDimensions(asset) {
  const [width, height] = asset.resolution.split(/\s*[x×]\s*/).map(Number)
  return { width, height }
}

function imageAttrs(asset) {
  const { width, height } = getAssetDimensions(asset)
  return {
    ...performanceImageAttrs(asset, {
      disabled: document.documentElement.classList.contains('portfolio-pdf-mode'),
    }),
    width,
    height,
  }
}

function assetAlt(asset) {
  return CONTENT_ALT[asset.id] || asset.alt
}

function ContentPageMeta({ number, label }) {
  return <div className="page-meta content-page-meta"><span>{label}</span><b>{number}</b></div>
}

function D06AssetFigure({ asset, className, index, label = asset.label, critical = false, linkLabel = 'VIEW FULL SHEET', onSelect = null, website = false, linkRef = null }) {
  const artwork = <img
    {...imageAttrs(asset)}
    alt={assetAlt(asset)}
    loading={website ? 'lazy' : 'eager'}
    decoding="async"
    className={critical ? 'd06-critical-art' : undefined}
  />

  return <figure className={`d06-asset ${className}`.trim()}>
    {onSelect && !website ? <button
      type="button"
      className="d06-sheet-select"
      onClick={onSelect}
      aria-label={`设为主图 ${label}`}
    >{artwork}</button> : artwork}
    <figcaption>
      <span><b>{String(index).padStart(2, '0')}</b>{label}</span>
      {onSelect ? <button type="button" onClick={onSelect} aria-label={`设为主图 ${label}`}>{website ? '设为主图' : 'SET AS MAIN'}</button> : null}
      {!onSelect && linkLabel ? <a ref={linkRef} href={asset.src} data-artwork-viewer={website ? (critical ? 'sheets' : 'archive') : undefined} target="_blank" rel="noreferrer">{linkLabel}</a> : null}
    </figcaption>
  </figure>
}

function FullSheetFigure({ asset, index, className = '', characterSheet = false, linkLabel = 'VIEW FULL SHEET', normalizedFrame = false, pairedFrame = false, website = false }) {
  const artwork = website && characterSheet ? <PerformancePicture
    sourceKey={performanceKeyForAsset(asset)}
    widths={performanceWidthsForAsset(asset)}
    fallback={asset.src}
    sizes="(max-width: 720px) 90vw, 92vw"
    {...getAssetDimensions(asset)}
    alt={assetAlt(asset)}
    loading="lazy"
    decoding="async"
  /> : <img {...imageAttrs(asset)} alt={assetAlt(asset)} loading="lazy" decoding="async" />
  const frameClassName = [pairedFrame ? 'paired-spread-frame' : '', normalizedFrame ? 'additional-normalized-frame' : ''].filter(Boolean).join(' ')

  return <figure className={`content-figure ${characterSheet ? 'sheet' : ''} ${className}`.trim()}>
    {frameClassName ? <div className={frameClassName}>{artwork}</div> : artwork}
    <figcaption>
      <span><b>{String(index).padStart(2, '0')}</b>{asset.label}</span>
      {linkLabel ? <a href={asset.src} data-artwork-viewer={website ? (characterSheet ? 'sheets' : 'archive') : undefined} target="_blank" rel="noreferrer">{linkLabel}</a> : null}
    </figcaption>
  </figure>
}

export function CharacterSheets({ website = false }) {
  const [activeSheetIndex, setActiveSheetIndex] = useState(0)
  const sectionRef = useRef(null)
  const activeSheetLink = useRef(null)
  const moveFocusToMain = useRef(false)
  useLayoutEffect(() => initD06Page04Motion(sectionRef.current), [])
  useLayoutEffect(() => {
    if (!moveFocusToMain.current) return
    moveFocusToMain.current = false
    activeSheetLink.current?.focus({ preventScroll: true })
  }, [activeSheetIndex])
  const activeSheet = characterSheets[activeSheetIndex]
  const supportSheets = characterSheets
    .map((asset, index) => ({ asset, index }))
    .filter(({ index }) => index !== activeSheetIndex)

  return <section ref={sectionRef} id="character-sheets" className="content-portfolio-page content-sheets page d06-page04" data-page-family="design-evidence" data-d06-page="04">
    <div className="d06-desktop-layout d06-sheet-canvas">
      <header className="d06-sheet-heading">
        <p><b>04</b><span>TECHNICAL ARCHIVE<br />DESIGN EVIDENCE</span></p>
        <h2>CHARACTER <span>SHEETS</span></h2>
        <i aria-hidden="true" />
      </header>
      <D06AssetFigure
        key={`primary-${activeSheet.id}`}
        asset={activeSheet}
        index={activeSheetIndex + 1}
        className="d06-sheet-primary is-active"
        critical
        website={website}
        linkLabel={website ? '放大查看' : null}
        linkRef={activeSheetLink}
      />
      <div className="d06-sheet-supports">
        {supportSheets.map(({ asset, index }, slot) => <D06AssetFigure
          key={asset.id}
          asset={asset}
          index={index + 1}
          className={`d06-sheet-support d06-sheet-support-${String.fromCharCode(97 + slot)}`}
          website={website}
          onSelect={(event) => {
            moveFocusToMain.current = website && event.detail === 0
            setActiveSheetIndex(index)
          }}
        />)}
      </div>
      <p className="d06-sheet-order" aria-hidden="true"><span>FRONT</span><span>SIDE</span><span>BACK</span></p>
      <i className="d06-sheet-axis" aria-hidden="true" />
    </div>

    <div className="d06-legacy-layout">
    <div className="content-shell">
      <header className="sheets-index" aria-labelledby="character-sheets-title">
        <div className="sheets-index-code">
          <b>04</b>
          <span>TECHNICAL ARCHIVE<br />DESIGN EVIDENCE</span>
        </div>
        <h2 id="character-sheets-title">CHARACTER SHEETS</h2>
        <p>正面、侧面与背面保持完整可见；设定图按阅读层级展开。</p>
      </header>

      <div className="sheet-opening content-spread">
        <FullSheetFigure asset={characterSheets[0]} index={1} className="sheet-main sheet-opening-art" characterSheet website={website} linkLabel={website ? '放大查看' : undefined} />
        <aside className="sheet-reading-note" aria-label="设定图阅读顺序">
          <b>01</b>
          <p>FRONT<br />SIDE<br />BACK</p>
          <i aria-hidden="true" />
          <span>COMPLETE TURNAROUND</span>
        </aside>
      </div>

      <div className="sheet-comparison content-spread d03-paired-spread" aria-label="角色设定图对照">
        <FullSheetFigure asset={characterSheets[1]} index={2} className="sheet-support sheet-comparison-a" characterSheet pairedFrame website={website} linkLabel={website ? '放大查看' : undefined} />
        <FullSheetFigure asset={characterSheets[2]} index={3} className="sheet-support sheet-comparison-b" characterSheet pairedFrame website={website} linkLabel={website ? '放大查看' : undefined} />
      </div>

      <div className="sheet-closing content-spread">
        <div className="sheet-closing-copy" aria-hidden="true">
          <span>FORM / SILHOUETTE</span>
          <b>04</b>
        </div>
        <FullSheetFigure asset={characterSheets[3]} index={4} className="sheet-support sheet-closing-art" characterSheet website={website} linkLabel={website ? '放大查看' : undefined} />
      </div>
    </div>
    <ContentPageMeta number="04" label="CHARACTER SHEETS" />
    </div>
  </section>
}

export function CostumeDetail() {
  const sectionRef = useRef(null)
  useLayoutEffect(() => initD06Page05Motion(sectionRef.current), [])
  const industrialDesign = additionalCharacterDesigns.find((item) => item.id === 'design-tianzi')

  return <section ref={sectionRef} id="costume-detail" className="content-portfolio-page content-costume page d06-page05" data-page-family="detail-focus" data-d06-page="05" aria-label={`${industrialDesign.titleZh} 服装与装备`}>
    <div className="d06-desktop-layout d06-costume-canvas d06-costume-single-canvas">
      <figure className="d06-costume-sheet d06-costume-sheet-single">
        <img {...imageAttrs(industrialDesign)} sizes="92vw" alt={assetAlt(industrialDesign)} loading="eager" decoding="async" className="d06-critical-art" />
        <span className="d06-costume-copy-mask" aria-hidden="true">
          <i className="d06-costume-infinity">∞</i>
          <strong>{industrialDesign.titleZh}</strong>
          <small>{industrialDesign.roleZh}</small>
        </span>
        <span className="d06-costume-keyword-mask" aria-hidden="true">
          <small>MARLSA / CHARACTER DATA</small>
          <strong>COSTUME<br />CONSTRUCTION</strong>
          <i />
          <span>FORM / FUNCTION / MATERIAL</span>
          <b>SILHOUETTE&nbsp;&nbsp;STRUCTURE&nbsp;&nbsp;UTILITY</b>
        </span>
      </figure>
      <div className="d06-costume-interface" aria-hidden="true">
        <div className="d06-costume-top-data">
          <span>TECHNICAL MODEL SHEET / COMPLETE</span>
          <i />
          <b>CHARACTER VISUAL DEVELOPMENT</b>
        </div>
        <div className="d06-costume-right-data">
          <small>STRUCTURAL RECORD</small>
          <strong>FORM<br />STUDY</strong>
          <span>FRONT / SIDE / BACK</span>
          <span>WEAPON / DETAIL / COLOR</span>
          <i />
          <b>ARCHIVE STATUS&nbsp;&nbsp;ACTIVE</b>
        </div>
        <svg className="d06-costume-signal" viewBox="0 0 360 44" preserveAspectRatio="none">
          <path d="M0 24h70l8-3 7 6 7-18 8 28 8-15 8 3 9-2 10 1 9-8 8 22 9-15 8 2 10-5 9 16 9-11 10 2 11-2 10 3 10-18 8 29 8-12 10 1h46" />
        </svg>
        <span className="d06-costume-signal-label">DESIGN SIGNAL / STABLE</span>
      </div>
    </div>

    <div className="d06-legacy-layout">
    <div className="content-shell">
      <FullSheetFigure asset={industrialDesign} index={1} className="costume-context" characterSheet linkLabel={null} />
    </div>
    <ContentPageMeta number="05" label="COSTUME DETAIL" />
    </div>
  </section>
}

export function MarlsaCostumeDetails() {
  const industrialDesign = additionalCharacterDesigns.find((item) => item.id === 'design-tianzi')

  return <section id="costume-detail" className="marlsa-signal-details" aria-labelledby="marlsa-signal-title" tabIndex={-1}>
    <div className="marlsa-editorial-frame marlsa-signal-frame">
      <header className="marlsa-signal-heading">
        <div>
          <p className="marlsa-editorial-label">05 / 服装与装备</p>
          <h2 id="marlsa-signal-title">{industrialDesign.titleZh}</h2>
          <p className="marlsa-signal-role">{industrialDesign.roleZh}</p>
        </div>
        <a className="marlsa-editorial-text-link" href={industrialDesign.src} data-artwork-viewer="signal" target="_blank" rel="noreferrer">查看完整设定 <span className="marlsa-link-arrow" aria-hidden="true">↗</span></a>
      </header>
      <div className="marlsa-signal-studies">
        {signalDetails.map(({ image, src, caption, title, alt, width, height }) => <figure key={image}>
          <a className="marlsa-artwork-zoom-target" href={src} data-artwork-viewer="signal" aria-label={`放大${title}`} target="_blank" rel="noreferrer">
            <img
              src={src}
              width={width}
              height={height}
              alt={alt}
              loading="lazy"
              decoding="async"
            />
          </a>
          <figcaption><span>{caption}</span><strong>{title}</strong></figcaption>
        </figure>)}
      </div>
    </div>
  </section>
}

export function MarlsaPortraitStudies() {
  const [darkPortrait, lightPortrait] = portraitStudies
  const [, redProfile, blueSky] = selectedWorks
  const landscapeSizes = '(max-width: 680px) 44vw, (max-width: 720px) 310px, (max-width: 1600px) 19vw, 300px'
  const supportingStudies = [
    {
      asset: lightPortrait,
      label: 'WHITE PORTRAIT',
      sizes: '(max-width: 680px) 90vw, (max-width: 720px) 620px, (max-width: 1600px) 40vw, 640px',
    },
    { asset: redProfile, label: 'RED PROFILE', sizes: landscapeSizes },
    { asset: blueSky, label: 'BLUE SKY', sizes: landscapeSizes },
  ]

  return <section id="portrait-studies" className="marlsa-portrait-studies" aria-labelledby="marlsa-portrait-title" tabIndex={-1}>
    <div className="marlsa-editorial-frame marlsa-portrait-frame">
      <header className="marlsa-portrait-intro">
        <div className="marlsa-portrait-meta">
          <p className="marlsa-editorial-label" lang="en">06 / PORTRAIT STUDIES</p>
          <a className="marlsa-editorial-text-link" href="#contents">作品目录 <span className="marlsa-link-arrow" aria-hidden="true">→</span></a>
        </div>
        <h2 id="marlsa-portrait-title" lang="en"><span>IDENTITY</span>{' '}<span>&amp; EXPRESSION</span></h2>
        <p className="marlsa-portrait-description">从明暗、轮廓与视线观察角色的性格与表情。</p>
      </header>

      <figure className="marlsa-portrait-lead">
        <a className="marlsa-artwork-zoom-target" href={darkPortrait.src} data-artwork-viewer="portraits" aria-label="放大 Saber 肖像" target="_blank" rel="noreferrer">
          <img
            {...imageAttrs(darkPortrait)}
            sizes="(max-width: 480px) 90vw, (max-width: 720px) 420px, (max-width: 1600px) 30vw, 480px"
            alt={assetAlt(darkPortrait)}
            loading="eager"
            decoding="async"
          />
        </a>
        <figcaption lang="en"><span>01</span> SABER</figcaption>
      </figure>

      <div className="marlsa-portrait-support">
        {supportingStudies.map(({ asset, label, sizes }, index) => <figure key={asset.id}>
          <a className="marlsa-artwork-zoom-target" href={asset.src} data-artwork-viewer="portraits" aria-label={`放大 ${label}`} target="_blank" rel="noreferrer">
            <img {...imageAttrs(asset)} sizes={sizes} alt={assetAlt(asset)} loading="lazy" decoding="async" />
          </a>
          <figcaption lang="en"><span>0{index + 2}</span> {label}</figcaption>
        </figure>)}
      </div>
    </div>
  </section>
}

export function PortraitStudies() {
  const [darkPortrait, lightPortrait] = portraitStudies
  const [, redProfile, blueSky] = selectedWorks
  const sectionRef = useRef(null)
  useLayoutEffect(() => initD06Page06PrimaryMotion(sectionRef.current), [])

  return <section ref={sectionRef} id="portrait-studies" className="content-portfolio-page content-portraits page d06-page06-primary" data-page-family="hero-detail" data-d06-page="06-primary">
    <div className="d06-desktop-layout d06-identity-canvas">
      <figure className="d06-identity-anchor">
        <img {...imageAttrs(darkPortrait)} alt={assetAlt(darkPortrait)} loading="eager" decoding="async" className="d06-critical-art" />
        <figcaption>PORTRAIT STUDY / 01</figcaption>
      </figure>
      <header className="d06-identity-heading">
        <span>06 / PORTRAIT STUDIES</span>
        <h2><span>IDENTITY</span><b>&amp;</b><b>EXPRESSION</b></h2>
        <i aria-hidden="true" />
      </header>
      <figure className="d06-identity-light">
        <img {...imageAttrs(lightPortrait)} alt={assetAlt(lightPortrait)} loading="eager" decoding="async" />
        <figcaption>PORTRAIT STUDY / 02</figcaption>
      </figure>
      <figure className="d06-identity-strip d06-identity-red">
        <img {...imageAttrs(redProfile)} alt={assetAlt(redProfile)} loading="eager" decoding="async" />
        <figcaption>IMAGE STUDY / 03 / RED PROFILE</figcaption>
      </figure>
      <figure className="d06-identity-strip d06-identity-blue">
        <img {...imageAttrs(blueSky)} alt={assetAlt(blueSky)} loading="eager" decoding="async" />
        <figcaption>IMAGE STUDY / 04 / BLUE SKY</figcaption>
      </figure>
      <p className="d06-identity-vertical">FACE / IDENTITY / EXPRESSION</p>
    </div>

    <div className="d06-legacy-layout">
    <div className="portrait-dark-spread content-spread">
      <div className="portrait-dark-inner">
        <header className="portrait-dark-intro" aria-labelledby="portrait-title">
          <span>06 / PORTRAIT STUDIES</span>
          <h2 id="portrait-title">IDENTITY<br />&amp; EXPRESSION</h2>
          <p>明暗、轮廓与视线构成四张人物研究的连续观察。</p>
          <small>01 / DARK PORTRAIT</small>
        </header>
        <figure className="content-figure portrait-item portrait-dark-art">
          <img {...imageAttrs(darkPortrait)} alt={assetAlt(darkPortrait)} loading="lazy" decoding="async" />
          <figcaption><span>PORTRAIT STUDY / 01</span></figcaption>
        </figure>
      </div>
    </div>

    <div className="content-shell portrait-light-spread content-spread">
      <figure className="content-figure portrait-item portrait-light-art">
        <img {...imageAttrs(lightPortrait)} alt={assetAlt(lightPortrait)} loading="lazy" decoding="async" />
        <figcaption><span>PORTRAIT STUDY / 02</span></figcaption>
      </figure>
      <div className="portrait-light-copy">
        <span>FACE / IDENTITY</span>
        <b>02</b>
        <i aria-hidden="true" />
      </div>
    </div>

    <div className="content-shell portrait-study-sequence content-spread d03-paired-spread" aria-label="横向人物图像研究">
      <figure className="content-figure portrait-item portrait-study-red">
        <div className="paired-spread-frame"><img {...imageAttrs(redProfile)} alt={assetAlt(redProfile)} loading="lazy" decoding="async" /></div>
        <figcaption><span>IMAGE STUDY / 03 / RED PROFILE</span></figcaption>
      </figure>
      <figure className="content-figure portrait-item portrait-study-blue">
        <div className="paired-spread-frame"><img {...imageAttrs(blueSky)} alt={assetAlt(blueSky)} loading="lazy" decoding="async" /></div>
        <figcaption><span>IMAGE STUDY / 04 / BLUE SKY</span></figcaption>
      </figure>
    </div>
    <ContentPageMeta number="06" label="PORTRAIT STUDIES" />
    </div>
  </section>
}

const presentationDescription = '这张角色展示整合了全身造型、配色与服装细节。'

export function SelectedWorks({ website = false }) {
  const [principal] = selectedWorks
  const sectionRef = useRef(null)
  useLayoutEffect(() => initD06Page06SecondaryMotion(sectionRef.current), [])

  return <section ref={sectionRef} id="selected-works" className="content-portfolio-page content-selected page d06-page06-secondary" data-page-family="design-evidence-continuation" data-d06-page="06-secondary">
    <div className="d06-desktop-layout d06-presentation-canvas">
      <p className="d06-presentation-ghost" aria-hidden="true">PRESENT</p>
      <header className="d06-presentation-heading">
        <span>06B / PRESENTATION STUDY</span>
        <h2>CHARACTER<br /><b>PRESENTATION</b></h2>
        {website
          ? <p className="marlsa-presentation-description">{presentationDescription}</p>
          : <p>CHARACTER PRESENTATION</p>}
      </header>
      <figure className="d06-presentation-art">
        <img {...imageAttrs(principal)} alt={assetAlt(principal)} loading={website ? 'lazy' : 'eager'} decoding="async" className="d06-critical-art" />
        <figcaption>{website
          ? <a className="marlsa-artwork-link" href={principal.src} data-artwork-viewer="presentation" target="_blank" rel="noreferrer">放大查看 <span aria-hidden="true">↗</span></a>
          : 'CHARACTER PRESENTATION'}</figcaption>
      </figure>
      <i className="d06-presentation-rule" aria-hidden="true" />
      <span className="d06-presentation-index" aria-hidden="true">06</span>
    </div>

    <div className="d06-legacy-layout">
    <div className="content-shell selected-editorial content-spread">
      <header className="presentation-intro" aria-labelledby="presentation-title">
        <span>06B / PRESENTATION STUDY</span>
        <h2 id="presentation-title">CHARACTER<br />PRESENTATION</h2>
        <p>{website ? presentationDescription : '完整全身造型与配色信息集中呈现，作为肖像研究后的角色展示。'}</p>
        <i aria-hidden="true" />
      </header>
        <figure className="content-figure selected-primary selected-presentation">
          <img {...imageAttrs(principal)} alt={assetAlt(principal)} loading="lazy" decoding="async" />
          <figcaption><span>CHARACTER PRESENTATION</span>{website && <a className="marlsa-artwork-link" href={principal.src} data-artwork-viewer="presentation" target="_blank" rel="noreferrer">放大查看 <span aria-hidden="true">↗</span></a>}</figcaption>
        </figure>
    </div>
    </div>
  </section>
}

export function AdditionalCharacterDesigns({ website = false }) {
  const [designOne, designTwo, designThree] = additionalCharacterDesigns
  const sectionRef = useRef(null)
  useLayoutEffect(() => initD06Page07Motion(sectionRef.current), [])

  return <section ref={sectionRef} id="additional-designs" className="content-portfolio-page content-additional page d06-page07" data-page-family="design-evidence" data-d06-page="07">
    <div className="d06-desktop-layout d06-archive-canvas">
      <p className="d06-archive-ghost" aria-hidden="true">ARCHIVE</p>
      <header className="d06-archive-heading">
        <span>07 / FINAL DESIGN EVIDENCE</span>
        <h2>CHARACTER DESIGN<br /><b>ARCHIVE</b></h2>
      </header>
      <D06AssetFigure asset={designOne} index={1} className="d06-archive-support d06-archive-support-a" website={website} linkLabel={website ? '放大查看' : undefined} />
      <D06AssetFigure asset={designTwo} index={2} className="d06-archive-support d06-archive-support-b" website={website} linkLabel={website ? '放大查看' : undefined} />
      <D06AssetFigure asset={designThree} index={3} className="d06-archive-support d06-archive-support-c" website={website} linkLabel={website ? '放大查看' : undefined} />
      <p className="d06-archive-outro">END OF SELECTED WORKS</p>
      <i className="d06-archive-axis" aria-hidden="true" />
    </div>

    <div className="d06-legacy-layout">
    <div className="content-shell">
      <header className="archive-close-head" aria-labelledby="archive-close-title">
        <div><b>07</b><span>ARCHIVE CLOSURE<br />FINAL DESIGN EVIDENCE</span></div>
        <h2 id="archive-close-title">CHARACTER DESIGN ARCHIVE</h2>
        <p>三张三视图保持完整技术可读性，以均衡的档案陈列完成内容收束。</p>
      </header>

      <div className="additional-band additional-band-a content-spread d03-paired-spread">
        <FullSheetFigure asset={designOne} index={1} className="additional-item additional-major" normalizedFrame={!website} pairedFrame website={website} linkLabel={website ? '放大查看' : undefined} />
        <FullSheetFigure asset={designTwo} index={2} className="additional-item additional-minor" normalizedFrame={!website} pairedFrame website={website} linkLabel={website ? '放大查看' : undefined} />
      </div>

      <div className="additional-band additional-band-b additional-band-single content-spread d03-paired-spread">
        <FullSheetFigure asset={designThree} index={3} className="additional-item additional-major" pairedFrame website={website} linkLabel={website ? '放大查看' : undefined} />
      </div>

      <footer className="additional-outro" aria-label="内容章节结束">
        <span>END OF SELECTED WORKS</span>
        <i aria-hidden="true" />
        <b>07</b>
      </footer>
    </div>
    <ContentPageMeta number="07" label="ADDITIONAL CHARACTER DESIGNS" />
    </div>
  </section>
}
