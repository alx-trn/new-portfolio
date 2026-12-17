/** Séparateur : une épée légendaire (dessin original) traversée par un reflet. */
export default function SwordDivider() {
  return (
    <div className="sword-divider" aria-hidden="true">
      <svg viewBox="0 0 280 40">
        <defs>
          <linearGradient id="blade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4f7ff" />
            <stop offset="0.5" stopColor="#b9c6e8" />
            <stop offset="1" stopColor="#7c8bb8" />
          </linearGradient>
          <clipPath id="blade-clip">
            <path d="M84 16 H262 L276 20 L262 24 H84 Z" />
          </clipPath>
        </defs>
        {/* Pommeau, poignée */}
        <circle cx="10" cy="20" r="6" fill="#ffd166" />
        <circle cx="10" cy="20" r="2.6" fill="#ff4fa3" />
        <rect x="15" y="16.5" width="42" height="7" rx="3" fill="#5b2a86" />
        <path d="M20 16.5v7M28 16.5v7M36 16.5v7M44 16.5v7" stroke="#8b5cf6" strokeWidth="1.5" />
        {/* Garde en forme d'ailes */}
        <path d="M58 20 C60 8 70 4 80 6 C74 10 72 14 74 18 H84 V22 H74 C72 26 74 30 80 34 C70 36 60 32 58 20 Z" fill="#7b3fb3" stroke="#ffd166" strokeWidth="1.5" />
        <path d="M64 20 L68 17 L72 20 L68 23 Z" fill="#ffd166" />
        {/* Lame */}
        <path d="M84 16 H262 L276 20 L262 24 H84 Z" fill="url(#blade)" />
        <path d="M86 20 H264" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1" />
        <g clipPath="url(#blade-clip)">
          <rect className="sword-divider__shine" x="60" y="0" width="30" height="40" fill="#fff" opacity="0.85" transform="skewX(-25)" />
        </g>
      </svg>
    </div>
  )
}
