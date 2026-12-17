import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Spotlight } from '../components/Secrets.jsx'
import { useTheme } from '../hooks/useTheme.js'
import Field from './Field.jsx'

export default function Login() {
  useDocumentTitle('Connexion')
  useTheme()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  const submit = async (event) => {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      await login(values.email, values.password)
      const from = location.state?.from
      navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true })
    } catch (loginError) {
      setError(loginError.message)
      setSending(false)
    }
  }

  const update = (event) => setValues((previous) => ({ ...previous, [event.target.name]: event.target.value }))

  return (
    <main className="login">
      <Spotlight />
      <form className="login__card form" onSubmit={submit}>
        <div>
          <p className="eyebrow">Portfolio · Administration</p>
          <h1>Connexion</h1>
          <p className="muted">Connectez-vous pour modifier le contenu du portfolio.</p>
        </div>
        <Field label="E-mail" name="email" type="email" autoComplete="username" required value={values.email} onChange={update} />
        <Field
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={values.password}
          onChange={update}
        />
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button button--primary" disabled={sending}>
          {sending ? 'Connexion…' : 'Se connecter'}
        </button>
        <Link to="/" className="text-link">
          ← Retour au portfolio
        </Link>
      </form>
    </main>
  )
}
