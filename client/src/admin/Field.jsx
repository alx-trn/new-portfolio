/** Champ de formulaire de l'administration (input, textarea, select, checkbox). */
export default function Field({ label, name, error, hint, as = 'input', optional, children, ...props }) {
  const id = `field-${name}`
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  if (props.type === 'checkbox') {
    return (
      <label className="field field--check" htmlFor={id}>
        <input id={id} name={name} {...props} />
        {label}
      </label>
    )
  }

  const Control = as
  const className = as === 'textarea' ? 'textarea' : as === 'select' ? 'select' : 'input'

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label} {optional && <span className="optional">(facultatif)</span>}
      </label>
      <Control
        id={id}
        name={name}
        className={className}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Control>
      {hint && (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
