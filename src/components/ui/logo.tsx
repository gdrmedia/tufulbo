import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import { useId } from "react";

const pt = (r: number, deg: number): [number, number] => [
  +(16 + r * Math.cos((deg * Math.PI) / 180)).toFixed(2),
  +(16 + r * Math.sin((deg * Math.PI) / 180)).toFixed(2),
];
const poly = (r: number, rot: number, cx = 0, cy = 0) =>
  Array.from({ length: 5 }, (_, i) => {
    const [x, y] = pt(r, rot + i * 72);
    return `${x + cx},${y + cy}`;
  }).join(" ");

/** Classic black-and-white soccer ball. `ringed` adds a green ring (map pins). */
export function BallIcon({ className, ringed = false }: { className?: string; ringed?: boolean }) {
  const clip = useId();
  const angles = [0, 1, 2, 3, 4].map((i) => -90 + i * 72);
  return (
    <svg viewBox="0 0 32 32" className={twMerge("size-8", className)} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <circle cx="16" cy="16" r="14" />
        </clipPath>
      </defs>
      <circle cx="16" cy="16" r="14" fill="#fff" />
      <g clipPath={`url(#${clip})`}>
        {angles.map((a) => {
          const [x1, y1] = pt(5.4, a);
          const [x2, y2] = pt(10.5, a);
          const [cx, cy] = pt(15.8, a);
          const dx = cx - 16;
          const dy = cy - 16;
          return (
            <g key={a}>
              <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#111827" strokeWidth="1.4" strokeLinecap="round" />
              <polygon points={poly(5.4, a + 180, dx, dy)} fill="#111827" />
            </g>
          );
        })}
        <polygon points={poly(5.6, -90)} fill="#111827" />
      </g>
      <circle cx="16" cy="16" r="14" fill="none" stroke="#111827" strokeWidth="1.6" />
      {ringed ? <circle cx="16" cy="16" r="15.2" fill="none" stroke="#16a34a" strokeWidth="1.6" /> : null}
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2 text-[28px] leading-none font-bold tracking-tight", className)}>
      <BallIcon className="size-9" />
      <span>
        <span className="text-gray-900">Tu</span>
        <span className="text-brand">Fulbo</span>
      </span>
    </span>
  );
}
