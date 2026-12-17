import { Link } from 'react-router'

const YEAR = new Date().getFullYear()

export default function Footer({ profile }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__copy">
          © {YEAR} — {profile?.fullName?.toLowerCase() || 'portfolio'}
        </p>
        <ul className="site-footer__links">
          {profile?.githubUrl && (
            <li>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
          )}
          {profile?.linkedinUrl && (
            <li>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
          )}
          <li>
            <Link to="/contact">Contact</Link>
          </li>
          <li>
            <Link to="/admin">Administration</Link>
          </li>
        </ul>
        <button type="button" className="site-footer__top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Haut de page ↑
        </button>
      </div>
    </footer>
  )
}
