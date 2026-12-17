import { useLayoutEffect, useRef } from 'react'

/**
 * Ajuste la taille de police d'un texte sur une ligne pour qu'il remplisse
 * exactement la largeur de son parent (recalculé au redimensionnement et
 * une fois les polices chargées).
 */
export function useFitText(text) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return undefined

    const fit = () => {
      const parent = element.parentElement
      const style = getComputedStyle(parent)
      const available = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      element.style.fontSize = '100px'
      const width = element.scrollWidth
      if (width > 0 && available > 0) {
        element.style.fontSize = `${Math.floor((100 * available) / width * 100) / 100}px`
      }
    }

    fit()
    document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(element.parentElement)
    return () => observer.disconnect()
  }, [text])

  return ref
}
