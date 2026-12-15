import { Link } from 'react-router'

export function Loading({ label = 'Chargement…' }) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  const notFound = error?.status === 404
  return (
    <div className="state" role="alert">
      <p>{notFound ? 'Cette page n’existe pas ou plus.' : error?.message ?? 'Une erreur est survenue.'}</p>
      {notFound ? (
        <Link className="button" to="/">
          Retour à l’accueil
        </Link>
      ) : (
        onRetry && (
          <button type="button" className="button" onClick={onRetry}>
            Réessayer
          </button>
        )
      )}
    </div>
  )
}
