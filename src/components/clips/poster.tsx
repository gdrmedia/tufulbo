import clsx from "clsx";

const SCENES = [
  { sky: ["#0f172a", "#1e3a5f"], grass: "#15803d", kit: "#f59e0b" },
  { sky: ["#312e81", "#7c3aed"], grass: "#166534", kit: "#38bdf8" },
  { sky: ["#7c2d12", "#f97316"], grass: "#15803d", kit: "#ffffff" },
  { sky: ["#064e3b", "#10b981"], grass: "#14532d", kit: "#f43f5e" },
  { sky: ["#1e293b", "#475569"], grass: "#16a34a", kit: "#facc15" },
  { sky: ["#831843", "#ec4899"], grass: "#15803d", kit: "#e0f2fe" },
];

/** Generated pitch-scene poster. 16:9. Variant picks colors and the ball path. */
export function ClipPosterArt({ variant, className }: { variant: number; className?: string }) {
  const v = ((variant % SCENES.length) + SCENES.length) % SCENES.length;
  const s = SCENES[v];
  const id = `cp-${v}`;
  const bx = 160 + ((v * 97) % 300);
  const by = 120 + ((v * 31) % 60);
  const px = 120 + ((v * 53) % 160);
  return (
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={clsx("block h-full w-full", className)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.sky[0]} />
          <stop offset="1" stopColor={s.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={`url(#${id})`} />
      {/* floodlights */}
      {[70, 570].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="40" width="6" height="140" fill="#0b1220" opacity="0.6" />
          <circle cx={x} cy="40" r="16" fill="#fff" opacity="0.9" />
          <circle cx={x} cy="40" r="34" fill="#fff" opacity="0.15" />
        </g>
      ))}
      <rect y="170" width="640" height="190" fill={s.grass} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={i * 128} y="170" width="64" height="190" fill="#fff" opacity="0.05" />
      ))}
      {/* goal */}
      <g stroke="#fff" strokeWidth="4" fill="none" opacity="0.9">
        <path d="M250 170V118h140v52" />
        <path d="M262 118l-12 52M290 118v52M320 118v52M350 118v52M378 118l12 52M250 140h140" strokeWidth="1" opacity="0.6" />
      </g>
      <ellipse cx="320" cy="300" rx="260" ry="40" fill="none" stroke="#fff" strokeWidth="3" opacity="0.35" />
      {/* player */}
      <g transform={`translate(${px} 0)`}>
        <ellipse cx="60" cy="318" rx="34" ry="7" fill="#000" opacity="0.25" />
        <circle cx="60" cy="196" r="14" fill="#f1c8a1" />
        <path d="M44 214h32l8 52H36z" fill={s.kit} />
        <path d="M44 266l-8 48h14l8-34zM76 266l14 36 12-6-12-30z" fill="#1f2937" />
        <path d="M44 220l-18 24M76 220l22 -16" stroke={s.kit} strokeWidth="9" strokeLinecap="round" />
      </g>
      {/* motion line + ball */}
      <path d={`M${px + 110} 300 Q ${(px + bx) / 2 + 40} 90 ${bx} ${by}`} stroke="#fff" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" fill="none" opacity="0.7" />
      <circle cx={bx} cy={by} r="13" fill="#fff" stroke="#111827" strokeWidth="2" />
      <path d={`M${bx} ${by - 6}l5 4-2 6h-6l-2-6z`} fill="#111827" />
    </svg>
  );
}

export function ClipPoster({
  posterUrl,
  variant,
  title,
  className,
}: {
  posterUrl: string | null;
  variant: number;
  title: string;
  className?: string;
}) {
  if (posterUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={posterUrl} alt={`Poster for ${title}`} className={clsx("block h-full w-full object-cover", className)} />;
  }
  return <ClipPosterArt variant={variant} className={className} />;
}
