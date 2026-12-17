/** En-tête de section éditorial : (01) — libellé ………… action facultative */
export default function SectionHead({ index, label, children }) {
  return (
    <div className="section-head reveal">
      <span className="section-head__index">({String(index).padStart(2, '0')})</span>
      <h2 className="section-head__label">{label}</h2>
      {children ?? <span />}
    </div>
  )
}
