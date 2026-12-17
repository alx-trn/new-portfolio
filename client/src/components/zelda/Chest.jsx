import { useState } from 'react'
import DialogBox from './DialogBox.jsx'
import Rupee from './Rupee.jsx'

/** Coffre au trésor : un clic l'ouvre, un objet s'élève et un message apparaît. */
export default function Chest({ reward, children }) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`chest${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="chest__button"
        aria-expanded={open}
        aria-controls="chest-reward"
        onClick={() => setOpen(true)}
        disabled={open}
      >
        <span className="chest__rays" aria-hidden="true" />
        <span className="chest__item" aria-hidden="true">
          <Rupee color="purple" />
        </span>
        <svg viewBox="0 0 200 150" aria-hidden="true">
          {/* Corps */}
          <rect x="20" y="70" width="160" height="75" rx="6" fill="#5b2a86" />
          <rect x="20" y="70" width="160" height="75" rx="6" fill="none" stroke="#ffd166" strokeWidth="5" />
          <rect x="88" y="70" width="24" height="75" fill="#ffd166" />
          <rect x="91" y="86" width="18" height="22" rx="3" fill="#2c1b4f" />
          {/* Couvercle */}
          <g className="chest__lid">
            <path d="M20 72 V45 Q20 14 100 14 Q180 14 180 45 V72 Z" fill="#7b3fb3" />
            <path d="M20 72 V45 Q20 14 100 14 Q180 14 180 45 V72 Z" fill="none" stroke="#ffd166" strokeWidth="5" />
            <rect x="88" y="16" width="24" height="56" fill="#ffd166" />
          </g>
        </svg>
        <span className="visually-hidden">{open ? 'Coffre ouvert' : 'Ouvrir le coffre'}</span>
      </button>

      <div className="chest__reward" id="chest-reward" aria-live="polite">
        {open ? (
          <>
            <DialogBox speaker="Objet obtenu !" text={reward} />
            <div className="hero__actions" style={{ marginTop: 20 }}>
              {children}
            </div>
          </>
        ) : (
          <p className="chest__hint">Cliquez sur le coffre pour l’ouvrir.</p>
        )}
      </div>
    </div>
  )
}
