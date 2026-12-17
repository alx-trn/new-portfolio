import { useState } from 'react'
import { useQuest } from '../../hooks/useQuest.js'

const NOTES = [
  { symbol: '♪', color: '#ffd166' },
  { symbol: '♫', color: '#ff8fc7' },
  { symbol: '♪', color: '#c9a2ff' },
  { symbol: '♬', color: '#7ee0ff' },
  { symbol: '♪', color: '#ffb36b' },
  { symbol: '♫', color: '#ffd166' },
]

/** Bouton ocarina : joue une « mélodie » de notes qui s'envolent (aucun son). */
export default function Ocarina() {
  const { notify } = useQuest()
  const [melody, setMelody] = useState(0)

  const play = () => {
    setMelody((value) => value + 1)
    notify('♪ Vous jouez la mélodie du portfolio… Une nouvelle aventure commence !', 'note')
  }

  return (
    <button type="button" className="button ocarina" onClick={play}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <ellipse cx="12" cy="13" rx="9" ry="6.5" />
        <rect x="16" y="5" width="3" height="5" rx="1" transform="rotate(30 17.5 7.5)" />
        <circle cx="9" cy="12" r="1.1" fill="#120822" />
        <circle cx="12.5" cy="11" r="1.1" fill="#120822" />
        <circle cx="10.5" cy="15.5" r="1.1" fill="#120822" />
      </svg>
      Jouer de l’ocarina
      {melody > 0 &&
        NOTES.map((note, index) => (
          <span
            key={`${melody}-${index}`}
            className="ocarina__note"
            aria-hidden="true"
            style={{
              '--note-color': note.color,
              '--delay': `${index * 0.18}s`,
              '--dx': `${(index % 2 ? 1 : -1) * (20 + index * 8)}px`,
              '--rot': `${(index % 2 ? 1 : -1) * 25}deg`,
            }}
          >
            {note.symbol}
          </span>
        ))}
    </button>
  )
}
