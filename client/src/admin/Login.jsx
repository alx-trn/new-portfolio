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
  const { user, login, verifyCode } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '', code: '' })
  // Ticket reçu après le mot de passe quand un code à 6 chiffres est demandé
  const [ticket, setTicket] = useState(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to="/admin" replace />

  const goToAdmin = () => {
    const from = location.state?.from
    navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true })
  }

  const submit = async (event) => {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      if (ticket) {
        await verifyCode(ticket, values.code)
        goToAdmin()
        return
      }
      const result = await login(values.email, values.password)
      if (result.twoFactor) {
        setTicket(result.ticket)
        setSending(false)
        return
      }
      goToAdmin()
    } catch (loginError) {
      // Ticket expiré : on revient à l'étape du mot de passe
      if (ticket && loginError.status === 401 && /expirée/.test(loginError.message)) setTicket(null)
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
        {ticket ? (
          <Field
            label="Code de vérification"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]*"
            maxLength={7}
            required
            autoFocus
            value={values.code}
            onChange={update}
            hint="Ouvrez votre application d’authentification et saisissez le code à 6 chiffres affiché pour Portfolio."
          />
        ) : (
          <>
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
          </>
        )}
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="button button--primary" disabled={sending}>
          {sending ? 'Connexion…' : ticket ? 'Valider le code' : 'Se connecter'}
        </button>
        <Link to="/" className="text-link">
          ← Retour au portfolio
        </Link>
      </form>
    </main>
  )
}
