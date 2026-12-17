import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export default function NotFound() {
  useDocumentTitle('Page introuvable')
  return (
    <div className="container not-found">
      <div className="not-found__code" aria-hidden="true">
        404
      </div>
      <h1>Perdu dans les bois</h1>
      <p>Ce chemin tourne en rond… La page demandée n’existe pas ou a été déplacée. Revenez sur vos pas.</p>
      <Link to="/" className="button button--primary">
        Retour au village
      </Link>
    </div>
  )
}
