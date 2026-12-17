import { useCallback, useState } from 'react'

const STORAGE_KEY = 'portfolio-fairy'

function readSetting() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

/** Active ou désactive la fée compagnon (choix conservé dans le navigateur). */
export function useFairySetting() {
  const [enabled, setEnabled] = useState(readSetting)

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current
      try {
        localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
      } catch {
        // stockage indisponible : réglage non conservé
      }
      return next
    })
  }, [])

  return { enabled, toggle }
}
