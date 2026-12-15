import { Link } from 'react-router'

const YEAR = new Date().getFullYear()

export default function Footer({ profile }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p>
          © {YEAR} {profile?.fullName || 'Portfolio'}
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
      </div>
    </footer>
  )
}
