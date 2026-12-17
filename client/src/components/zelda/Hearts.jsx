const HEART = 'M10 18s-7-4.4-7-9.5A4 4 0 0 1 10 6a4 4 0 0 1 7 2.5C17 13.6 10 18 10 18z'

/** Jauge de cœurs : un niveau de 0 à 100 devient 5 cœurs remplis par quarts. */
export default function Hearts({ level, total = 5, label }) {
  const filled = (Math.max(0, Math.min(100, level)) / 100) * total

  return (
    <span className="hearts" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level}>
      {Array.from({ length: total }, (_, index) => {
        // Arrondi au quart de cœur le plus proche
        const fraction = Math.round(Math.max(0, Math.min(1, filled - index)) * 4) / 4
        const clipId = `heart-${label?.replace(/\W+/g, '') ?? 'x'}-${index}`
        return (
          <svg key={index} viewBox="0 0 20 20" style={{ '--i': index }} aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={20 * fraction} height="20" />
              </clipPath>
            </defs>
            <path className="heart-empty" d={HEART} />
            {fraction > 0 && <path className="heart-full" d={HEART} clipPath={`url(#${clipId})`} />}
          </svg>
        )
      })}
    </span>
  )
}
