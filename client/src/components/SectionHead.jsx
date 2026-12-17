/** En-tête de section : sur-titre en dégradé, titre et lien facultatif à droite. */
export default function SectionHead({ eyebrow, title, children }) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <p className="section-head__eyebrow">{eyebrow}</p>}
        <h2 className="section-head__title">{title}</h2>
      </div>
      {children}
    </div>
  )
}
