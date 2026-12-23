// A drawn ginger cat, so the pages have a cat without needing an outside photo.
export default function GingerCat({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 220"
      role="img"
      aria-label="A ginger cat"
    >
      <path d="M185 178 Q232 172 216 128" fill="none" stroke="#e8833a" strokeWidth="14" strokeLinecap="round" />
      <ellipse cx="120" cy="160" rx="70" ry="50" fill="#e8833a" />
      <ellipse cx="120" cy="178" rx="28" ry="26" fill="#fff4e8" />
      <ellipse cx="98" cy="206" rx="14" ry="9" fill="#fff4e8" />
      <ellipse cx="142" cy="206" rx="14" ry="9" fill="#fff4e8" />
      <path d="M70 62 L78 10 L118 44 Z" fill="#f08a3e" />
      <path d="M170 62 L162 10 L122 44 Z" fill="#f08a3e" />
      <path d="M80 50 L84 24 L104 42 Z" fill="#f7b594" />
      <path d="M160 50 L156 24 L136 42 Z" fill="#f7b594" />
      <circle cx="120" cy="95" r="58" fill="#f08a3e" />
      <path d="M120 40 L120 58 M106 42 L110 58 M134 42 L130 58" stroke="#c85f22" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="98" cy="96" rx="7" ry="9" fill="#3d7a4a" />
      <ellipse cx="142" cy="96" rx="7" ry="9" fill="#3d7a4a" />
      <circle cx="100" cy="93" r="2.5" fill="#fff" />
      <circle cx="144" cy="93" r="2.5" fill="#fff" />
      <path d="M116 112 L124 112 L120 118 Z" fill="#d9644a" />
      <path d="M112 122 Q116 127 120 122 Q124 127 128 122" fill="none" stroke="#7a3b1e" strokeWidth="2" strokeLinecap="round" />
      <path d="M86 112 L62 108 M86 118 L62 122 M154 112 L178 108 M154 118 L178 122" stroke="#7a3b1e" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
