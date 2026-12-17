import { Link, useOutletContext } from 'react-router'
import Icon from '../components/Icon.jsx'
import { ErrorState, Loading } from '../components/States.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export default function Cv() {
  useDocumentTitle('CV')
  const { data, error, loading, reload } = useOutletContext()

  return (
    <div className="container">
      <header className="page-head">
        <div className="page-head__top">
          <span>Curriculum vitæ</span>
          <span>PDF</span>
        </div>
        <h1>cv.</h1>
      </header>

      {loading && !data && <Loading />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data &&
        (data.profile.hasCv ? (
          <section className="cv">
            <div className="cv__toolbar">
              <a className="button button--primary" href="/api/cv?download=1">
                <Icon name="download" /> Télécharger le PDF
              </a>
              <a className="button" href="/api/cv" target="_blank" rel="noreferrer">
                Ouvrir dans un onglet <Icon name="arrowUpRight" />
              </a>
            </div>
            <div className="cv__viewer">
              <iframe src="/api/cv#view=FitH" title="CV au format PDF" />
            </div>
          </section>
        ) : (
          <div className="state">
            <p>Le CV n’est pas encore disponible en ligne.</p>
            <Link to="/contact" className="button">
              Me le demander
            </Link>
          </div>
        ))}
    </div>
  )
}
