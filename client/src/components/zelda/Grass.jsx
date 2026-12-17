import { useRef } from 'react'
import { useQuest } from '../../hooks/useQuest.js'
import Rupee from './Rupee.jsx'

const TUFTS = 14

/** Touffes d'herbe : passer la souris dessus les « coupe », parfois un rubis apparaît. */
export default function Grass() {
  const { addRupees, rupees, notify } = useQuest()
  const firstRupee = useRef(rupees === 0)

  const cut = (event) => {
    const tuft = event.currentTarget
    if (tuft.classList.contains('is-cut')) return
    tuft.classList.add('is-cut')

    // Brins qui volent
    for (let index = 0; index < 4; index += 1) {
      const leaf = document.createElement('span')
      leaf.className = 'grass__leaf'
      leaf.style.setProperty('--dx', `${(Math.random() - 0.5) * 50}px`)
      leaf.style.setProperty('--rot', `${(Math.random() - 0.5) * 360}deg`)
      tuft.appendChild(leaf)
      setTimeout(() => leaf.remove(), 700)
    }

    // Une chance sur trois de trouver un rubis
    if (Math.random() < 0.35) {
      const value = Math.random() < 0.2 ? 5 : 1
      tuft.dataset.loot = value === 5 ? 'blue' : 'green'
      addRupees(value)
      if (firstRupee.current) {
        firstRupee.current = false
        notify('Vous avez trouvé un rubis dans l’herbe !', 'rupee')
      }
    }

    setTimeout(() => {
      tuft.classList.remove('is-cut')
      delete tuft.dataset.loot
    }, 5000)
  }

  return (
    <div className="grass" aria-hidden="true">
      {Array.from({ length: TUFTS }, (_, index) => (
        <span key={index} className="grass__tuft" style={{ '--i': index }} onPointerEnter={cut}>
          <svg viewBox="0 0 34 40">
            <g className="grass__blades">
              <path d="M17 40 C15 26 9 18 4 12 C11 16 15 22 17 30 Z" fill="#3fbf6a" />
              <path d="M17 40 C17 24 18 12 17 2 C21 12 21 26 19 40 Z" fill="#5fdc85" />
              <path d="M17 40 C20 28 25 20 31 14 C27 21 23 29 20 40 Z" fill="#2ea65a" />
            </g>
            <ellipse cx="17" cy="39" rx="12" ry="2.5" fill="rgb(0 0 0 / 25%)" />
          </svg>
          <LootSlot />
        </span>
      ))}
    </div>
  )
}

/** Le rubis éventuel est affiché via CSS selon `data-loot` sur la touffe. */
function LootSlot() {
  return (
    <>
      <span className="grass__loot grass__loot--green">
        <Rupee color="green" />
      </span>
      <span className="grass__loot grass__loot--blue">
        <Rupee color="blue" />
      </span>
    </>
  )
}
