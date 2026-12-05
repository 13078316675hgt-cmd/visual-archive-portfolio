import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { additionalCharacterDesigns, characterSheets, portraitStudies, selectedWorks } from './data/artworkManifest.js'
import { marlsaFeaturedWorks } from './data/marlsaFeaturedWorks.js'
import { signalDetails } from './data/marlsaSignalDetails.js'
import './marlsa-artwork-viewer.css'

const asArtwork = (asset, title = asset.label) => ({ src: asset.src, title, alt: asset.alt })
const [presentation, redProfile, blueSky] = selectedWorks
const signalSheet = additionalCharacterDesigns.find(({ id }) => id === 'design-tianzi')
const galleries = {
  'key-visuals': marlsaFeaturedWorks.map(({ title, artwork }) => asArtwork(artwork, title)),
  sheets: characterSheets.map((asset, index) => asArtwork(asset, `角色三视图 ${String(index + 1).padStart(2, '0')}`)),
  archive: additionalCharacterDesigns.filter(({ id }) => id !== signalSheet.id).map(asset => asArtwork(asset)),
  signal: [asArtwork(signalSheet, signalSheet.titleZh), ...signalDetails],
  portraits: [
    asArtwork(portraitStudies[0], 'Saber'),
    asArtwork(portraitStudies[1], '白发肖像'),
    asArtwork(redProfile, '红发侧脸'),
    asArtwork(blueSky, '蓝天肖像'),
  ],
  presentation: [asArtwork(presentation, '角色展示')],
}

export function resolveArtworkGallery(trigger) {
  const gallery = galleries[trigger.dataset.artworkViewer] ?? []
  const index = gallery.findIndex(item => new URL(item.src, document.baseURI).href === trigger.href)
  if (index >= 0) return { gallery, start: index }
  return { gallery: [{ src: trigger.href, title: trigger.textContent.trim() || '作品' }], start: 0 }
}

const maxZoom = 4

function ArtworkStage({ item, zoom, changeZoom }) {
  const stage = useRef(null)
  const drag = useRef(null)
  const zoomAnchor = useRef(null)
  const [frame, setFrame] = useState({ width: 0, height: 0 })
  const [dimensions, setDimensions] = useState(null)
  const [failed, setFailed] = useState(false)

  useLayoutEffect(() => {
    const el = stage.current
    const measure = () => setFrame({ width: el.clientWidth, height: el.clientHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    measure()
    return () => observer.disconnect()
  }, [])

  const availableWidth = Math.max(0, frame.width - 24)
  const availableHeight = Math.max(0, frame.height - 24)
  const fitWidth = dimensions && Math.min(dimensions.width, availableWidth, availableHeight * dimensions.width / dimensions.height)
  const width = fitWidth ? Math.floor(fitWidth * zoom) : undefined

  useLayoutEffect(() => {
    if (zoom === 1) {
      stage.current.scrollTo(0, 0)
      zoomAnchor.current = null
      return
    }
    const el = stage.current
    const anchor = zoomAnchor.current
    el.scrollTo(
      anchor ? anchor.x * el.scrollWidth - el.clientWidth / 2 : (el.scrollWidth - el.clientWidth) / 2,
      anchor ? anchor.y * el.scrollHeight - el.clientHeight / 2 : (el.scrollHeight - el.clientHeight) / 2,
    )
  }, [width, zoom])

  const updateZoom = (nextZoom) => {
    const el = stage.current
    zoomAnchor.current = {
      x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
    }
    changeZoom(nextZoom)
  }

  const beginDrag = (event) => {
    if (zoom <= 1 || event.pointerType === 'touch' || event.button !== 0) return
    const el = event.currentTarget
    el.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop }
    el.dataset.dragging = 'true'
  }

  const moveDrag = (event) => {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    event.currentTarget.scrollTo(current.left + current.x - event.clientX, current.top + current.y - event.clientY)
  }

  const endDrag = (event) => {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    delete event.currentTarget.dataset.dragging
  }

  return <>
    <div
      className="marlsa-viewer-stage"
      ref={stage}
      tabIndex={zoom > 1 ? 0 : undefined}
      aria-label={zoom > 1 ? '放大后的作品，可滚动查看局部' : undefined}
      data-zoomed={zoom > 1 ? 'true' : undefined}
      onPointerDown={beginDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onLostPointerCapture={endDrag}
      onDoubleClick={() => dimensions && updateZoom(zoom === 1 ? 2 : 1)}
    >
      {!dimensions && !failed && <p className="marlsa-viewer-status" role="status">正在加载原图…</p>}
      {failed
        ? <p className="marlsa-viewer-status" role="status">原图暂时无法加载。<a href={item.src} target="_blank" rel="noreferrer">重新打开原图</a></p>
        : <div className="marlsa-viewer-slide">
          <img
            src={item.src}
            alt={item.alt ?? item.title}
            draggable={false}
            hidden={!width}
            style={{ width }}
            onLoad={(event) => setDimensions({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
            onError={() => setFailed(true)}
          />
        </div>}
    </div>
    <div className="marlsa-viewer-zoom" role="group" aria-label="图片缩放">
      <button type="button" title="缩小" aria-label="缩小" disabled={!dimensions || zoom === 1} onClick={() => updateZoom(Math.max(1, zoom - 0.5))}><Minus size={19} /></button>
      <button type="button" className="marlsa-viewer-reset" title="恢复适应屏幕" aria-label="恢复适应屏幕" disabled={!dimensions || zoom === 1} onClick={() => updateZoom(1)}>{Math.round(zoom * 100)}%</button>
      <button type="button" title="放大" aria-label="放大" disabled={!dimensions || zoom === maxZoom} onClick={() => updateZoom(Math.min(maxZoom, zoom + 0.5))}><Plus size={19} /></button>
    </div>
  </>
}

export default function MarlsaArtworkViewer({ gallery, start, closeViewer }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(start)
  const [zoom, setZoom] = useState(1)
  const item = gallery[index]

  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => { if (el.open) el.close() }
  }, [])

  useEffect(() => {
    const onPopState = () => dialog.current?.close()
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const step = (direction) => {
    const next = index + direction
    if (next < 0 || next >= gallery.length) return
    setIndex(next)
    setZoom(1)
  }

  const handleKey = (event) => {
    if (event.defaultPrevented || zoom > 1 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    step(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return <dialog ref={dialog} className="marlsa-viewer" aria-labelledby="marlsa-viewer-title" onClose={closeViewer} onKeyDown={handleKey}>
    <div className="marlsa-viewer-panel">
      <header className="marlsa-viewer-head">
        <div aria-live="polite">
          <h2 id="marlsa-viewer-title">{item.title}</h2>
          {gallery.length > 1 && <span>{index + 1} / {gallery.length}</span>}
        </div>
        <button type="button" autoFocus title="关闭" aria-label="关闭看图器" onClick={() => dialog.current.close()}><X size={22} /></button>
      </header>
      <ArtworkStage key={item.src} item={item} zoom={zoom} changeZoom={setZoom} />
      <footer className="marlsa-viewer-footer">
        {gallery.length > 1 && <div role="group" aria-label="切换作品">
          <button type="button" title="上一张" aria-label="上一张" disabled={index === 0} onClick={() => step(-1)}><ChevronLeft size={21} /></button>
          <button type="button" title="下一张" aria-label="下一张" disabled={index === gallery.length - 1} onClick={() => step(1)}><ChevronRight size={21} /></button>
        </div>}
        <a href={item.src} target="_blank" rel="noreferrer">打开原图 <span aria-hidden="true">↗</span></a>
      </footer>
    </div>
  </dialog>
}
