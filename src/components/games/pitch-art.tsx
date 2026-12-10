/** Generated SVG pitch with goals. `seed` picks a style so cards look different. */
export function PitchArt({ seed = "", className }: { seed?: string; className?: string }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const palettes = [
    ["#2f8f3e", "#37a047", "#cfe9d3"],
    ["#2a7d4f", "#319160", "#d3ece0"],
    ["#3c9a3a", "#46ab44", "#d9efc9"],
  ];
  const [a, b, sky] = palettes[h % palettes.length];
  const vertical = h % 2 === 0;
  return (
    <svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Soccer pitch" className={className}>
      <rect width="200" height="140" fill={sky} />
      <g fill="#1e6b34" opacity=".55">
        {[10, 34, 160, 184].map((x, i) => (
          <g key={x}>
            <rect x={x - 1.5} y={26 + (i % 2) * 4} width="3" height="14" />
            <ellipse cx={x} cy={22 + (i % 2) * 4} rx="10" ry="14" />
          </g>
        ))}
      </g>
      <rect y="46" width="200" height="94" fill={a} />
      {Array.from({ length: 8 }, (_, i) =>
        vertical ? (
          <rect key={i} x={i * 25} y="46" width="12.5" height="94" fill={b} />
        ) : (
          <rect key={i} y={46 + i * 12} width="200" height="6" fill={b} />
        ),
      )}
      <g fill="none" stroke="#fff" strokeWidth="1.6" opacity=".9">
        <rect x="14" y="60" width="172" height="70" />
        <line x1="100" y1="60" x2="100" y2="130" />
        <circle cx="100" cy="95" r="12" />
        <rect x="14" y="78" width="16" height="34" />
        <rect x="170" y="78" width="16" height="34" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth="1.8">
        <path d="M6 86v18M6 86h8M6 104h8" />
        <path d="M194 86v18M194 86h-8M194 104h-8" />
      </g>
    </svg>
  );
}
