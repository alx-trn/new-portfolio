import { HEART_PIECES_TOTAL, useQuest } from '../../hooks/useQuest.js'
import { HeartContainer } from './HeartPiece.jsx'
import Rupee from './Rupee.jsx'

/** Compteur façon jeu : fragments de cœur trouvés et rubis récoltés dans l'herbe. */
export default function Hud() {
  const { pieces, rupees, bump } = useQuest()
  const found = Math.min(pieces.length, HEART_PIECES_TOTAL)

  return (
    <div
      className={`hud${bump ? ' is-bump' : ''}`}
      key={bump}
      title="Fragments de cœur cachés dans la page et rubis trouvés dans l’herbe"
    >
      <span className="hud__item">
        <HeartContainer count={found} />
        <span>
          {found}/{HEART_PIECES_TOTAL}
        </span>
        <span className="visually-hidden">fragments de cœur trouvés</span>
      </span>
      <span className="hud__item">
        <Rupee color="green" />
        <span>{String(rupees).padStart(3, '0')}</span>
        <span className="visually-hidden">rubis</span>
      </span>
    </div>
  )
}
