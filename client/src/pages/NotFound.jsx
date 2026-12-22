import { Link, useLocation } from 'react-router'
import { useSeo } from '../hooks/useSeo.js'
import { notFoundMeta } from '../seo.js'
import { useSiteUrl } from '../ssr.js'

export default function NotFound() {
  const { pathname } = useLocation()
  useSeo(notFoundMeta(useSiteUrl(), pathname))
  return (
    <div className="container not-found">
      <p className="not-found__code">404</p>
      <h1>Page introuvable</h1>
      <p>Cette page n’existe pas ou a été déplacée. On dirait que vous vous êtes perdu dans les Bois Perdus.</p>
      <ul className="not-found__links">
        <li>
          <Link to="/" className="text-link">
            Retour à l’accueil
          </Link>
        </li>
        <li>
          <Link to="/projets" className="text-link">
            Voir les projets
          </Link>
        </li>
        <li>
          <Link to="/cv" className="text-link">
            Consulter le CV
          </Link>
        </li>
        <li>
          <Link to="/contact" className="text-link">
            Me contacter
          </Link>
        </li>
      </ul>
    </div>
  )
}
