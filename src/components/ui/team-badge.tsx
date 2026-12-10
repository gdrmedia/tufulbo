import clsx from "clsx";
import { readableOn } from "./color";

const sizes = { sm: "size-8 text-[10px]", md: "size-12 text-xs", lg: "size-16 text-sm" } as const;

/** Generated team badge: initials on the team colors. Not a real crest. */
export function TeamBadge({
  code,
  color,
  color2,
  size = "md",
  className,
}: {
  code: string;
  color: string;
  color2: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const id = `tb-${code}-${color.slice(1)}-${color2.slice(1)}`;
  return (
    <svg viewBox="0 0 48 56" role="img" aria-label={code} className={clsx(sizes[size], "shrink-0", className)}>
      <defs>
        <clipPath id={id}>
          <path d="M4 4h40v26c0 12-9 20-20 24C13 50 4 42 4 30z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="48" height="56" fill={color} />
        <rect x="0" y="40" width="48" height="16" fill={color2} opacity="0.95" />
      </g>
      <path
        d="M4 4h40v26c0 12-9 20-20 24C13 50 4 42 4 30z"
        fill="none"
        stroke="#111827"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <text
        x="24"
        y="30"
        textAnchor="middle"
        fontSize={code.length > 2 ? 13 : 15}
        fontWeight="800"
        fill={readableOn(color)}
      >
        {code}
      </text>
    </svg>
  );
}
