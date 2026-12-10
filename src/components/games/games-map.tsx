"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BallIcon } from "@/components/ui/logo";

export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  /** Text under the pin (city name). */
  label?: string;
  title: string;
  line1?: string;
  line2?: string;
  href: string;
  linkLabel?: string;
};

// Esri World Light Gray (base + labels): a light look that needs no API key.
const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";
export const ATTRIBUTION = "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ";
export function lightTiles(): L.LayerGroup {
  const opts = { attribution: ATTRIBUTION, maxZoom: 16, maxNativeZoom: 16 };
  return L.layerGroup([
    L.tileLayer(`${ESRI}/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}`, opts),
    L.tileLayer(`${ESRI}/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, { ...opts, attribution: "" }),
  ]);
}

const BALL = renderToStaticMarkup(<BallIcon ringed className="size-5" />);

export function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function pinIcon(label?: string) {
  const pin =
    `<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;background:#16a34a;border:2px solid #fff;` +
    `border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 6px rgba(0,0,0,.35)">` +
    `<span style="transform:rotate(45deg);display:flex">${BALL}</span></span>`;
  const text = label
    ? `<span style="position:absolute;left:50%;top:36px;transform:translateX(-50%);white-space:nowrap;font:600 13px/1.1 Inter,system-ui,sans-serif;color:#111827;` +
      `text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff,0 0 5px #fff">${esc(label)}</span>`
    : "";
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:30px;height:30px">${pin}${text}</div>`,
    iconSize: [30, 30],
    iconAnchor: [4, 32],
    popupAnchor: [11, -30],
  });
}

export default function GamesMap({
  pins,
  center,
  zoom = 6,
  fit = false,
  className = "h-80",
  label = "Map of pickup games",
}: {
  pins: MapPin[];
  center: { lat: number; lng: number };
  zoom?: number;
  /** Zoom to show all pins. */
  fit?: boolean;
  className?: string;
  label?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const pinsKey = JSON.stringify(pins);

  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView([center.lat, center.lng], zoom);
    lightTiles().addTo(map);
    const list: MapPin[] = JSON.parse(pinsKey);
    for (const p of list) {
      const html =
        `<div style="min-width:160px"><p style="margin:0;font-weight:600;color:#111827">${esc(p.title)}</p>` +
        (p.line1 ? `<p style="margin:2px 0 0;color:#4b5563">${esc(p.line1)}</p>` : "") +
        (p.line2 ? `<p style="margin:0;color:#4b5563">${esc(p.line2)}</p>` : "") +
        `<a href="${esc(p.href)}" style="display:inline-block;margin-top:6px;font-weight:600;color:#15803d">${esc(p.linkLabel ?? "View game")} &rarr;</a></div>`;
      L.marker([p.lat, p.lng], { icon: pinIcon(p.label), title: p.title, alt: p.title }).addTo(map).bindPopup(html);
    }
    map.invalidateSize();
    if (fit && list.length > 1) {
      map.fitBounds(L.latLngBounds(list.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40], maxZoom: 12 });
    }
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      map.remove();
    };
  }, [pinsKey, center.lat, center.lng, zoom, fit]);

  return <div ref={el} role="region" aria-label={label} className={`z-0 w-full bg-gray-100 ${className}`} />;
}
