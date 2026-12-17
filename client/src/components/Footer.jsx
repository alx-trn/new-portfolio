import { Link } from 'react-router'
import HeartPiece from './zelda/HeartPiece.jsx'

const YEAR = new Date().getFullYear()

export default function Footer({ profile, name, fairyOn, onToggleFairy }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__copy">
          © {YEAR} {name} <HeartPiece id="footer" />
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
            <button type="button" onClick={onToggleFairy} aria-pressed={fairyOn}>
              Fée : {fairyOn ? 'activée' : 'désactivée'}
            </button>
          </li>
        </ul>
      </div>
    </footer>
  )
}
