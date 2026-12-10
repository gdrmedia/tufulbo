import Link from "next/link";
import { BallIcon } from "@/components/ui/logo";

/** A city pin on the static Texas map. */
export type TexasPin = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  games: number;
  /** Where the city label sits next to the pin. */
  labelSide?: "below" | "left" | "right";
};

// Map window (degrees). x is scaled by cos(31 deg) so shapes keep their proportions.
const LNG_MIN = -108.3;
const LAT_MAX = 34.3;
const LAT_MIN = 26.0;
const COS = 0.857;
const UNIT = 75;
const W = 13.2 * UNIT; // viewBox width
const H = (LAT_MAX - LAT_MIN) * UNIT; // viewBox height
const ASPECT = W / H;

const px = (lng: number) => +((lng - LNG_MIN) * COS * UNIT).toFixed(1);
const py = (lat: number) => +((LAT_MAX - lat) * UNIT).toFixed(1);
const path = (pts: [number, number][], close = true) =>
  pts.map(([lng, lat], i) => `${i ? "L" : "M"}${px(lng)} ${py(lat)}`).join("") + (close ? "Z" : "");

// Texas border, clockwise from the NW corner of the Panhandle: [lng, lat].
const TEXAS: [number, number][] = [
  [-103.04, 36.5], [-100.0, 36.5], [-100.0, 34.56], [-99.2, 34.21], [-98.5, 34.1], [-97.95, 33.9], [-97.1, 33.75],
  [-96.6, 33.85], [-95.5, 33.93], [-94.5, 33.65], [-94.04, 33.55], [-94.04, 31.99], [-93.55, 31.18], [-93.7, 30.5],
  [-93.75, 29.72], // Sabine Pass
  [-94.7, 29.35], [-95.1, 29.05], [-95.9, 28.6], [-96.6, 28.3], [-97.15, 27.7], [-97.4, 27.0], [-97.15, 25.95],
  [-97.7, 26.0], [-98.3, 26.1], [-99.1, 26.4], [-99.45, 27.0], [-99.5, 27.5], [-100.3, 28.3], [-100.65, 29.1],
  [-101.4, 29.77], [-102.3, 29.88], [-102.7, 29.7], [-103.1, 29.0], [-103.3, 28.98], [-104.0, 29.3], [-104.7, 30.1],
  [-105.0, 30.65], [-106.0, 31.4], [-106.55, 31.78], [-106.62, 32.0], [-103.06, 32.0],
];

// Water: the Gulf of Mexico, drawn well past the window so wide cards stay filled.
const GULF: [number, number][] = [
  [-93.75, 29.72], [-94.7, 29.35], [-95.1, 29.05], [-95.9, 28.6], [-96.6, 28.3], [-97.15, 27.7], [-97.4, 27.0],
  [-97.15, 25.95], [-97.6, 24.0], [-97.6, 15], [-80, 15], [-80, 29.2], [-90, 29.2], [-92, 29.5],
];

// Faint state and country lines around Texas.
const LINES: [number, number][][] = [
  [[-106.62, 32.0], [-109.05, 32.0]], // New Mexico, south edge
  [[-106.55, 31.78], [-108.2, 31.78], [-108.2, 31.33], [-109.05, 31.33]], // Mexico border west of El Paso
  [[-94.04, 33.0], [-91.2, 33.0]], // Louisiana / Arkansas
  [[-94.04, 33.55], [-94.43, 33.62], [-94.45, 36.5]], // Oklahoma / Arkansas
  [[-100.0, 36.5], [-94.62, 36.5]], // Oklahoma, north edge
  [[-103.04, 36.5], [-103.0, 37.0]], // New Mexico / Oklahoma
  [[-102.3, 29.88], [-102.1, 25.5]], // Chihuahua / Coahuila
  [[-100.3, 28.3], [-99.9, 27.2], [-99.1, 26.4]], // Coahuila / Nuevo Leon
  [[-106.0, 31.4], [-106.2, 25.0]], // Chihuahua
];

function Pin() {
  return (
    <span className="relative block h-[34px] w-[28px]">
      <svg viewBox="0 0 28 34" className="absolute inset-0 size-full drop-shadow-sm" aria-hidden="true">
        <path d="M14 33C14 33 2 21 2 13a12 12 0 0 1 24 0c0 8-12 20-12 20z" fill="#16a34a" stroke="#fff" strokeWidth="1.5" />
      </svg>
      <BallIcon ringed className="absolute top-[3px] left-[3px] size-[22px]" />
    </span>
  );
}

/** Static SVG map of Texas. Each city pin and label is one link to that city's games. */
export function TexasMap({ pins, label }: { pins: TexasPin[]; label: string }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="relative size-full min-h-80 overflow-hidden bg-[#fafafb] [container-type:size]"
    >
      <div
        className="absolute inset-0 m-auto"
        style={{ width: `min(100cqw, calc(100cqh * ${ASPECT.toFixed(3)}))`, height: `min(100cqh, calc(100cqw / ${ASPECT.toFixed(3)}))` }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <path d={path(GULF)} fill="#d4e8f7" />
          {LINES.map((l, i) => (
            <path key={i} d={path(l, false)} fill="none" stroke="#d1d5db" strokeWidth="2" strokeDasharray="6 5" />
          ))}
          <path d={path(TEXAS)} fill="#f0f1f4" stroke="#b6bcc6" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
        {pins.map((p) => {
          const side = p.labelSide ?? "below";
          return (
            <Link
              key={p.slug}
              href={`/games?city=${p.slug}`}
              aria-label={`${p.name}: ${p.games} ${p.games === 1 ? "game" : "games"}`}
              className="group absolute z-10 -translate-x-1/2 rounded-md"
              style={{ left: `${(px(p.lng) / W) * 100}%`, top: `calc(${(py(p.lat) / H) * 100}% - 34px)` }}
            >
              <span className="relative block transition-transform group-hover:-translate-y-0.5">
                <Pin />
                <span
                  aria-hidden="true"
                  className={
                    "absolute rounded px-0.5 text-sm leading-none group-focus-visible:bg-white group-focus-visible:ring-2 group-focus-visible:ring-brand font-semibold whitespace-nowrap text-gray-900 [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_6px_#fff] " +
                    (side === "below"
                      ? "top-[38px] left-1/2 -translate-x-1/2"
                      : side === "left"
                        ? "top-2 right-[calc(100%+4px)]"
                        : "top-2 left-[calc(100%+4px)]")
                  }
                >
                  {p.name}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
