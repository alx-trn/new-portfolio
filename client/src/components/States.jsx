import { Link } from 'react-router'

export function Loading({ label = 'Chargement de la zone…' }) {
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
      <p>{notFound ? 'Game over… cette zone n’existe pas ou plus.' : error?.message ?? 'Game over… une erreur est survenue.'}</p>
      {notFound ? (
        <Link className="button" to="/">
          Retour à l’accueil
        </Link>
      ) : (
        onRetry && (
          <button type="button" className="button" onClick={onRetry}>
            Continuer ? (réessayer)
          </button>
        )
      )}
    </div>
  )
}
