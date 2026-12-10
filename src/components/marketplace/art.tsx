import clsx from "clsx";

const BG: Record<string, [string, string]> = {
  cleats: ["#dcfce7", "#86efac"],
  jerseys: ["#e0f2fe", "#7dd3fc"],
  balls: ["#fef3c7", "#fcd34d"],
  gloves: ["#ede9fe", "#c4b5fd"],
  other: ["#f3f4f6", "#d1d5db"],
};

function Cleat() {
  return (
    <g>
      <ellipse cx="200" cy="228" rx="120" ry="10" fill="#000" opacity="0.1" />
      <path
        d="M80 190c0-30 4-70 10-92l34-8c6 20 20 30 44 34l52 12c24 6 42 22 46 44v20c0 6-4 10-10 10H92c-8 0-12-6-12-12z"
        fill="#111827"
      />
      <path d="M124 90c6 20 20 30 44 34l52 12" stroke="#16a34a" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M150 112l-6 14M170 118l-6 14M190 124l-6 14" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M80 196h188v14c0 6-4 10-10 10H92c-8 0-12-6-12-12z" fill="#f9fafb" />
      {[104, 144, 196, 244].map((x) => (
        <path key={x} d={`M${x} 220l5 14h10l5-14z`} fill="#16a34a" />
      ))}
    </g>
  );
}

function Jersey() {
  return (
    <g>
      <ellipse cx="200" cy="244" rx="90" ry="8" fill="#000" opacity="0.08" />
      <path
        d="M140 56l-60 28 20 48 24-10v108c0 4 3 6 6 6h120c3 0 6-2 6-6V122l24 10 20-48-60-28c-6 16-22 26-40 26s-34-10-40-26z"
        fill="#fff"
        stroke="#0ea5e9"
        strokeWidth="3"
      />
      <path d="M126 130h148v22H126zM126 172h148v22H126z" fill="#38bdf8" opacity="0.55" />
      <path d="M140 56c6 16 22 26 40 26h40c-6 0-6 0 0 0" fill="none" />
      <path d="M160 56c4 14 20 24 40 24s36-10 40-24" fill="none" stroke="#0ea5e9" strokeWidth="6" strokeLinecap="round" />
      <circle cx="226" cy="108" r="7" fill="#16a34a" />
    </g>
  );
}

function Ball() {
  return (
    <g>
      <ellipse cx="200" cy="236" rx="80" ry="9" fill="#000" opacity="0.12" />
      <circle cx="200" cy="146" r="82" fill="#fff" stroke="#111827" strokeWidth="5" />
      <path d="M200 106l36 26-14 42h-44l-14-42z" fill="#111827" />
      <path
        d="M200 106V68M236 132l36-12M222 174l22 30M178 174l-22 30M164 132l-36-12"
        stroke="#111827"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M272 120l16 28M244 204l-4 22M156 204l4 22M128 120l-16 28" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Gloves() {
  const finger = (x: number, h: number) => <rect key={x} x={x} y={150 - h} width="22" height={h + 30} rx="11" fill="#7c3aed" />;
  return (
    <g>
      <ellipse cx="200" cy="238" rx="100" ry="8" fill="#000" opacity="0.1" />
      {[120, 156, 192, 228].map((x, i) => finger(x, [56, 70, 66, 52][i]))}
      <path d="M112 160h146v50c0 18-14 30-32 30h-84c-18 0-30-12-30-30z" fill="#8b5cf6" />
      <path d="M258 168l32-26c8-6 18 4 12 12l-30 40z" fill="#7c3aed" />
      <rect x="112" y="208" width="146" height="26" rx="6" fill="#16a34a" />
      <path d="M130 120v34M166 108v46M202 112v42M238 124v30" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

function Other() {
  const cone = (x: number, c: string) => (
    <g key={x}>
      <path d={`M${x} 90l34 126h-68z`} fill={c} />
      <path d={`M${x - 8} 128h16l5 18h-26z`} fill="#fff" opacity="0.85" />
      <rect x={x - 42} y="214" width="84" height="10" rx="4" fill={c} />
    </g>
  );
  return (
    <g>
      <ellipse cx="200" cy="230" rx="140" ry="8" fill="#000" opacity="0.08" />
      {cone(120, "#f97316")}
      {cone(200, "#16a34a")}
      {cone(280, "#f97316")}
    </g>
  );
}

const SHAPES: Record<string, () => React.JSX.Element> = { cleats: Cleat, jerseys: Jersey, balls: Ball, gloves: Gloves, other: Other };

/** Generated product art for a category. 4:3. */
export function ListingArt({ category, className, plain = false }: { category: string; className?: string; plain?: boolean }) {
  const [c1, c2] = BG[category] ?? BG.other;
  const Shape = SHAPES[category] ?? Other;
  const id = `la-${category}`;
  return (
    <svg
      viewBox={plain ? "40 40 320 220" : "0 0 400 300"}
      preserveAspectRatio={plain ? "xMidYMid meet" : "xMidYMid slice"}
      role="img"
      aria-label={`${category} illustration`}
      className={clsx("block h-full w-full", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      {plain ? null : (
        <>
          <rect width="400" height="300" fill={`url(#${id})`} />
          <circle cx="340" cy="40" r="60" fill="#fff" opacity="0.25" />
        </>
      )}
      <Shape />
    </svg>
  );
}

/** Listing image: uploaded photo or generated art. */
export function ListingImage({
  imageUrl,
  category,
  title,
  className,
  plain = false,
}: {
  imageUrl: string | null;
  category: string;
  title: string;
  className?: string;
  /** White background, product fully visible (home tiles). */
  plain?: boolean;
}) {
  if (imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl} alt={title} className={clsx("block h-full w-full", plain ? "object-contain" : "object-cover", className)} />;
  }
  return <ListingArt category={category} className={className} plain={plain} />;
}
