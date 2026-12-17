/** En-tête de section : « ✦ zone ✦ » puis le titre, et une action facultative. */
export default function SectionHead({ zone, title, children }) {
  return (
    <div className="section-head reveal">
      {zone && <p className="section-head__zone">{zone}</p>}
      <h2>{title}</h2>
      {children && <div className="section-head__action">{children}</div>}
    </div>
  )
}
