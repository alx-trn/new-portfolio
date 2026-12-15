import { useCallback, useEffect, useRef } from 'react'
import Icon from './Icon.jsx'

export default function Lightbox({ images, index, onChange, onClose }) {
  const closeRef = useRef(null)
  const touchStart = useRef(0)
  const count = images.length
  const image = images[index]

  const previous = useCallback(() => onChange((index - 1 + count) % count), [index, count, onChange])
  const next = useCallback(() => onChange((index + 1) % count), [index, count, onChange])

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      opener?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft' && count > 1) previous()
      if (event.key === 'ArrowRight' && count > 1) next()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, previous, next, count])

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Galerie d’images"
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onTouchStart={(event) => (touchStart.current = event.touches[0].clientX)}
      onTouchEnd={(event) => {
        const delta = event.changedTouches[0].clientX - touchStart.current
        if (Math.abs(delta) > 50 && count > 1) (delta < 0 ? next : previous)()
      }}
    >
      <img className="lightbox__image" src={image.url} alt={image.alt} />
      <button ref={closeRef} type="button" className="lightbox__button lightbox__button--close" onClick={onClose}>
        <Icon name="close" />
        <span className="visually-hidden">Fermer</span>
      </button>
      {count > 1 && (
        <>
          <button type="button" className="lightbox__button lightbox__button--prev" onClick={previous}>
            <Icon name="chevronLeft" />
            <span className="visually-hidden">Image précédente</span>
          </button>
          <button type="button" className="lightbox__button lightbox__button--next" onClick={next}>
            <Icon name="chevronRight" />
            <span className="visually-hidden">Image suivante</span>
          </button>
          <p className="lightbox__counter" aria-live="polite">
            {index + 1} / {count}
          </p>
        </>
      )}
    </div>
  )
}
