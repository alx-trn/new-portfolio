import { Link } from 'react-router'
import { CONTACT_EMAIL, SITE_NAME } from '../site.js'
import { Triforce } from './Secrets.jsx'

const YEAR = new Date().getFullYear()

export default function Footer({ profile }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <p className="site-footer__copy">
          © {YEAR} {profile?.fullName?.toLowerCase() || SITE_NAME}
          <Triforce />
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
            <a href={`mailto:${CONTACT_EMAIL}`}>E-mail</a>
          </li>
          <li>
            <Link to="/admin">Admin</Link>
          </li>
        </ul>
      </div>
    </footer>
  )
}
