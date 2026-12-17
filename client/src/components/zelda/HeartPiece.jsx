import { useQuest } from '../../hooks/useQuest.js'

const HEART = 'M10 18s-7-4.4-7-9.5A4 4 0 0 1 10 6a4 4 0 0 1 7 2.5C17 13.6 10 18 10 18z'

export function HeartPieceIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d={HEART} fill="#ff4fa3" stroke="#ffd166" strokeWidth="1.2" />
      {/* Fêlures : c'est un fragment */}
      <path d="M10 6.5 9 10l2 1.5-1 3" fill="none" stroke="#7a1450" strokeWidth="0.9" strokeLinecap="round" />
      <ellipse cx="6.6" cy="8.6" rx="1.3" ry="0.8" fill="#fff" opacity="0.7" />
    </svg>
  )
}

/** Fragment de cœur caché dans la page : un clic le ramasse (une seule fois). */
export default function HeartPiece({ id, style }) {
  const { pieces, collectPiece } = useQuest()
  if (pieces.includes(id)) return null

  return (
    <button type="button" className="heart-piece" style={style} onClick={() => collectPiece(id)}>
      <HeartPieceIcon />
      <span className="visually-hidden">Ramasser le fragment de cœur caché</span>
    </button>
  )
}

/** Réceptacle de cœur rempli par quarts selon le nombre de fragments trouvés. */
export function HeartContainer({ count }) {
  const quarters = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ]
  return (
    <svg className="hud__heart" viewBox="0 0 20 20" aria-hidden="true">
      <defs>
        {quarters.map((quarter, index) => (
          <clipPath key={index} id={`hud-quarter-${index}`}>
            <rect x={quarter.x} y={quarter.y} width="10" height="10" />
          </clipPath>
        ))}
      </defs>
      <path d={HEART} fill="rgb(255 255 255 / 12%)" stroke="#ffd166" strokeWidth="1.2" />
      {quarters.slice(0, count).map((_, index) => (
        <path key={index} d={HEART} fill="#ff4fa3" clipPath={`url(#hud-quarter-${index})`} />
      ))}
    </svg>
  )
}
