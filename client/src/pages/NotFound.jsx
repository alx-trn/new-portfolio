import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export default function NotFound() {
  useDocumentTitle('Page introuvable')
  return (
    <div className="container not-found">
      <p className="not-found__code">404</p>
      <h1>page introuvable</h1>
      <p>Cette page n’existe pas ou a été déplacée. On dirait que vous vous êtes perdu dans les Bois Perdus.</p>
      <Link to="/" className="button button--primary">
        Retour à l’accueil
      </Link>
    </div>
  )
}
