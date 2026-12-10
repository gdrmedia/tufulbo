/** Gold stadium arcs, a green ticket and confetti. Decorative. */
export function TicketsArt({ className }: { className?: string }) {
  const confetti: [number, number, number, string][] = [
    [18, 24, 20, "#c8961a"], [60, 10, -25, "#16a34a"], [210, 18, 35, "#c8961a"], [236, 52, -15, "#16a34a"],
    [30, 80, 50, "#16a34a"], [226, 100, 10, "#c8961a"], [100, 8, 15, "#c8961a"], [160, 6, -40, "#16a34a"],
    [8, 130, -30, "#c8961a"], [244, 140, 25, "#16a34a"],
  ];
  return (
    <svg viewBox="0 0 260 180" preserveAspectRatio="xMaxYMax meet" className={className} role="img" aria-label="Stadium and match ticket" fill="none">
      {confetti.map(([x, y, r, c], i) => (
        <rect key={i} x={x} y={y} width="8" height="4" rx="1" fill={c} transform={`rotate(${r} ${x + 4} ${y + 2})`} />
      ))}
      <circle cx="46" cy="52" r="3" fill="#16a34a" />
      <circle cx="196" cy="34" r="3" fill="#c8961a" />
      <circle cx="250" cy="80" r="2.5" fill="#16a34a" />
      {/* stadium arcs */}
      <path d="M30 128 C30 70 80 38 130 38 C180 38 230 70 230 128" stroke="#c8961a" strokeWidth="5" strokeLinecap="round" />
      <path d="M48 128 C48 82 88 56 130 56 C172 56 212 82 212 128" stroke="#e0b34a" strokeWidth="4" strokeLinecap="round" />
      <path d="M66 128 C66 94 96 74 130 74 C164 74 194 94 194 128" stroke="#c8961a" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="24" y="128" width="212" height="10" rx="5" fill="#c8961a" />
      <path d="M44 138 H216 L204 160 H56 Z" fill="#e8c76a" />
      <path d="M44 138 H216" stroke="#a87a10" strokeWidth="2" />
      {[70, 100, 130, 160, 190].map((x) => (
        <path key={x} d={`M${x} 140 L${x < 130 ? x - 3 : x + 3} 158`} stroke="#c8961a" strokeWidth="2" />
      ))}
      {/* ticket */}
      <g transform="rotate(-8 130 110)">
        <path
          d="M74 84 H186 a8 8 0 0 0 8 8 V122 a8 8 0 0 0 -8 8 H74 a8 8 0 0 0 -8 -8 V92 a8 8 0 0 0 8 -8 Z"
          fill="#16a34a"
          stroke="#15803d"
          strokeWidth="2"
        />
        <path d="M150 88 V126" stroke="#bbf7d0" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="106" cy="107" r="14" fill="#fdf8ec" />
        <path d="M106 99 l7 5 -3 8 h-8 l-3 -8 z" fill="#15803d" />
        <rect x="124" y="98" width="16" height="4" rx="2" fill="#bbf7d0" />
        <rect x="124" y="108" width="12" height="4" rx="2" fill="#bbf7d0" />
        <rect x="160" y="98" width="22" height="4" rx="2" fill="#fdf8ec" />
        <rect x="160" y="108" width="16" height="4" rx="2" fill="#fdf8ec" />
      </g>
    </svg>
  );
}
