import { useEffect, useRef, useState } from 'react'
import Rupee from './Rupee.jsx'

/** Compteur de rubis qui défile jusqu'à `value` quand il devient visible. */
export default function RupeeCounter({ value, label }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const step = (now) => {
        const progress = Math.min(1, (now - start) / 1200)
        setShown(Math.round(value * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <span className="rupee-counter" ref={ref}>
      <Rupee color="green" />
      <strong aria-hidden="true">{String(shown).padStart(3, '0')}</strong>
      <span aria-hidden="true">{label}</span>
      <span className="visually-hidden">
        {value} {label}
      </span>
    </span>
  )
}
