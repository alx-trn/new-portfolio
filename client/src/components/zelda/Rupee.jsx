const COLORS = {
  green: ['#a6ffd2', '#3ee08f', '#12915a'],
  blue: ['#b5d8ff', '#4f9dff', '#1f4fd1'],
  red: ['#ffc2cc', '#ff4f6d', '#b3123a'],
  purple: ['#e9d2ff', '#a855f7', '#5b1fa8'],
}

/** Rubis à facettes (dessin original). */
export default function Rupee({ color = 'green', className = '' }) {
  const [light, base, dark] = COLORS[color] ?? COLORS.green
  return (
    <svg className={`rupee ${className}`} viewBox="0 0 40 60" aria-hidden="true" style={{ color: base }}>
      <polygon points="20,0 40,15 40,45 20,60 0,45 0,15" fill={base} />
      <polygon points="20,0 40,15 28,20 12,20 0,15" fill={light} />
      <polygon points="12,20 28,20 28,40 12,40" fill={base} />
      <polygon points="28,20 40,15 40,45 28,40" fill={dark} />
      <polygon points="12,40 28,40 40,45 20,60 0,45" fill={dark} opacity="0.85" />
      <polygon points="0,15 12,20 12,40 0,45" fill={light} opacity="0.6" />
    </svg>
  )
}
