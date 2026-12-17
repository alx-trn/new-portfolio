import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { HEART_PIECES_TOTAL, QuestContext } from '../../hooks/useQuest.js'
import { HeartPieceIcon } from './HeartPiece.jsx'
import Rupee from './Rupee.jsx'

const PIECES_KEY = 'portfolio-heart-pieces'
const RUPEES_KEY = 'portfolio-rupees'

function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value ?? fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // stockage indisponible : la progression n'est pas conservée
  }
}

export default function QuestProvider({ children }) {
  const [pieces, setPieces] = useState(() => load(PIECES_KEY, []))
  const [rupees, setRupees] = useState(() => load(RUPEES_KEY, 0))
  const [toast, setToast] = useState(null)
  const [bump, setBump] = useState(0)
  const timer = useRef(null)

  const notify = useCallback((text, icon = 'heart') => {
    clearTimeout(timer.current)
    setToast({ text, icon, key: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3600)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const collectPiece = useCallback(
    (id) => {
      if (pieces.includes(id)) return
      const next = [...pieces, id]
      setPieces(next)
      save(PIECES_KEY, next)
      setBump((value) => value + 1)
      notify(
        next.length >= HEART_PIECES_TOTAL
          ? 'Réceptacle de cœur obtenu ! Votre vie maximale augmente.'
          : `Vous avez trouvé un fragment de cœur ! (${next.length}/${HEART_PIECES_TOTAL})`,
      )
    },
    [pieces, notify],
  )

  const addRupees = useCallback((amount) => {
    setRupees((current) => {
      const next = Math.min(999, current + amount)
      save(RUPEES_KEY, next)
      return next
    })
    setBump((value) => value + 1)
  }, [])

  const value = useMemo(
    () => ({ pieces, rupees, bump, collectPiece, addRupees, notify }),
    [pieces, rupees, bump, collectPiece, addRupees, notify],
  )

  return (
    <QuestContext.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status" key={toast.key}>
          {toast.icon === 'rupee' ? <Rupee color="blue" /> : toast.icon === 'note' ? <span aria-hidden="true">♪</span> : <HeartPieceIcon />}
          <p>{toast.text}</p>
        </div>
      )}
    </QuestContext.Provider>
  )
}
