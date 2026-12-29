export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <circle cx="16" cy="7" r="5" fill="#ffc9a8" />
      <path
        d="M5 13v10h22V13M9 23v6M23 23v6M10.500 18h11"
        fill="none"
        stroke="#fff"
        strokeWidth="3.500"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
