export default function BrandMark({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 42 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Thin circle */}
      <circle cx="21" cy="23" r="16.5" stroke="currentColor" strokeWidth="0.9" />
      {/* A — two diagonals, no crossbar */}
      <line x1="21" y1="7" x2="8" y2="39" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="21" y1="7" x2="34" y2="39" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {/* Small 4-pointed star at base of A */}
      <path
        d="M26 35.5 L26.65 33.9 L28.3 33.9 L27.15 32.9 L27.6 31.2 L26 32.1 L24.4 31.2 L24.85 32.9 L23.7 33.9 L25.35 33.9 Z"
        fill="currentColor"
      />
    </svg>
  );
}
