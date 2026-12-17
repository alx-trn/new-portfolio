/** Emblème à trois triangles dorés (clin d'œil, dessin original). */
export default function TriMark({ className = '', title }) {
  return (
    <svg
      className={`tri-mark ${className}`}
      viewBox="0 0 100 87"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <polygon points="50,0 75,43.3 25,43.3" />
      <polygon points="25,43.3 50,86.6 0,86.6" />
      <polygon points="75,43.3 100,86.6 50,86.6" />
    </svg>
  )
}
