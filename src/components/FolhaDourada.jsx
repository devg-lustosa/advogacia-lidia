import { useId } from 'react'

// Folha dourada decorativa (SVG), flutua via CSS (.folha-flutua)
export default function FolhaDourada({ className = '', style }) {
  const id = `folha${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="0 0 120 200" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7b5" />
          <stop offset="0.35" stopColor="#d9a650" />
          <stop offset="0.65" stopColor="#a8742c" />
          <stop offset="1" stopColor="#e8c27a" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff3d1" stopOpacity="0.75" />
          <stop offset="0.5" stopColor="#fff3d1" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* lâmina */}
      <path
        d="M60 6 C 98 40, 112 92, 96 138 C 86 166, 70 182, 60 188 C 50 182, 34 166, 24 138 C 8 92, 22 40, 60 6 Z"
        fill={`url(#${id}-g)`}
      />
      {/* brilho lateral */}
      <path d="M60 6 C 30 44, 20 92, 30 134 C 38 160, 50 176, 60 188 C 54 140, 52 70, 60 6 Z" fill={`url(#${id}-b)`} />
      {/* nervuras */}
      <g fill="none" stroke="#8a5a1e" strokeOpacity="0.55" strokeLinecap="round">
        <path d="M60 14 C 61 70, 60 130, 60 198" strokeWidth="2.4" />
        <path d="M60 52 C 72 44, 82 40, 90 40" strokeWidth="1.3" />
        <path d="M60 52 C 48 44, 38 40, 30 40" strokeWidth="1.3" />
        <path d="M60 84 C 74 74, 88 70, 100 72" strokeWidth="1.3" />
        <path d="M60 84 C 46 74, 32 70, 20 72" strokeWidth="1.3" />
        <path d="M60 116 C 74 106, 88 104, 100 108" strokeWidth="1.3" />
        <path d="M60 116 C 46 106, 32 104, 20 108" strokeWidth="1.3" />
        <path d="M60 146 C 70 140, 80 138, 88 140" strokeWidth="1.2" />
        <path d="M60 146 C 50 140, 40 138, 32 140" strokeWidth="1.2" />
      </g>
    </svg>
  )
}
