export type CitySlug = "austin" | "dallas" | "houston" | "san-antonio" | "el-paso";

export type City = { slug: CitySlug; name: string; lat: number; lng: number };

export const CITIES: City[] = [
  { slug: "austin", name: "Austin", lat: 30.2672, lng: -97.7431 },
  { slug: "dallas", name: "Dallas", lat: 32.7767, lng: -96.797 },
  { slug: "houston", name: "Houston", lat: 29.7604, lng: -95.3698 },
  { slug: "san-antonio", name: "San Antonio", lat: 29.4241, lng: -98.4936 },
  { slug: "el-paso", name: "El Paso", lat: 31.7619, lng: -106.485 },
];

export const TEXAS_CENTER = { lat: 31.2, lng: -99.3, zoom: 6 };

export function getCity(slug: string): City | undefined {
  return CITIES.find((c) => c.slug === slug);
}

export function cityName(slug: string): string {
  return getCity(slug)?.name ?? slug;
}

export function isCitySlug(v: string): v is CitySlug {
  return CITIES.some((c) => c.slug === v);
}
