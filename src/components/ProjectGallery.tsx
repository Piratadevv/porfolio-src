import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { ProjectImage } from '../data/projects'
import { Dialog } from './Primitives'
import '../styles/gallery.css'

const files = import.meta.glob<string>('../assets/dossiers/*.{png,jpg,jpeg,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
})
const sources = new Map(
  Object.entries(files).map(([path, url]) => [
    path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')),
    url,
  ]),
)

export default function ProjectGallery({ images }: { images: ProjectImage[] }) {
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [zoom, setZoom] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const slides = images.filter((image) => sources.has(image.key))
  const current = slides[index]
  if (!current) return null
  const multiple = slides.length > 1
  const src = sources.get(current.key)
  const counter = `${index + 1} / ${slides.length}`

  function change(step: number) {
    setZoom(false)
    setIndex((i) => (i + step + slides.length) % slides.length)
  }
  function close() {
    setZoom(false)
    setExpanded(false)
  }
  function toggleZoom() {
    setZoom(!zoom)
    if (zoom) return
    requestAnimationFrame(() => {
      const el = stage.current
      if (!el) return
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
    })
  }

  return (
    <figure className="dossier-gallery">
      <button
        className={`gallery-open${current.key === 'esp32' ? ' gallery-photo' : ''}`}
        aria-label={`Enlarge ${current.caption}`}
        aria-haspopup="dialog"
        onClick={() => setExpanded(true)}
      >
        <img src={src} alt={current.alt} width={current.width} height={current.height} />
        <span aria-hidden="true">
          <Maximize2 size={16} />
        </span>
      </button>
      <figcaption>
        {multiple ? (
          <>
            <div role="group" aria-label="Screenshot selection">
              {slides.map((image, i) => (
                <button key={image.key} aria-pressed={index === i} onClick={() => setIndex(i)}>
                  {image.caption}
                </button>
              ))}
            </div>
            <span className="mono">{counter}</span>
          </>
        ) : (
          current.caption
        )}
      </figcaption>
      {expanded && (
        <Dialog label="Project image" kind="viewer" onClose={close}>
          <div
            className="image-viewer"
            onKeyDown={(event) => {
              if (!multiple || zoom) return
              if (event.key === 'ArrowLeft') change(-1)
              if (event.key === 'ArrowRight') change(1)
            }}
          >
            <div className="viewer-bar">
              <span aria-live="polite">{current.caption}</span>
              <button
                className="icon-button"
                aria-label={zoom ? 'Zoom out' : 'Zoom in'}
                onClick={toggleZoom}
              >
                {zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}
              </button>
              <button className="icon-button" aria-label="Close image" onClick={close}>
                <X size={22} />
              </button>
            </div>
            <div
              ref={stage}
              className="viewer-stage"
              tabIndex={zoom ? 0 : undefined}
              role="region"
              aria-label="Image detail"
              onClick={(e) => {
                if (e.target === e.currentTarget) close()
              }}
            >
              <img
                className={zoom ? 'magnified' : ''}
                src={src}
                alt={current.alt}
                onClick={toggleZoom}
              />
            </div>
            {multiple && (
              <div className="viewer-nav">
                <button className="icon-button" aria-label="Previous image" onClick={() => change(-1)}>
                  <ChevronLeft size={22} />
                </button>
                <span className="mono">{counter}</span>
                <button className="icon-button" aria-label="Next image" onClick={() => change(1)}>
                  <ChevronRight size={22} />
                </button>
              </div>
            )}
          </div>
        </Dialog>
      )}
    </figure>
  )
}
