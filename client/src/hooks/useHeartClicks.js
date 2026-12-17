import { useRef } from 'react'
import { revealSecret } from '../components/secret.js'

/** Compte les clics rapides : 5 clics en moins de 2 s libèrent des cœurs. */
export function useHeartClicks() {
  const clicks = useRef([])
  return (event) => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter((time) => now - time < 2000), now]
    if (clicks.current.length >= 5) {
      clicks.current = []
      const box = event.currentTarget.getBoundingClientRect()
      const origin = { x: ((box.left + box.width / 2) / window.innerWidth) * 100, y: box.top + box.height / 2 }
      revealSecret('Tu as trouvé un réceptacle de cœur ! Ta vie maximale augmente.', 'hearts', origin)
    }
  }
}
