"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { lightTiles, pinIcon } from "./games-map";


/** Click the map to move the marker. Recenters when `center` changes. */
export default function LocationPicker({
  center,
  value,
  onChange,
}: {
  center: { lat: number; lng: number };
  value: { lat: number; lng: number };
  onChange: (v: { lat: number; lng: number }) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const cb = useRef(onChange);
  useEffect(() => {
    cb.current = onChange;
  });
  const initial = useRef({ center, value });

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { scrollWheelZoom: false }).setView([initial.current.center.lat, initial.current.center.lng], 12);
    lightTiles().addTo(m);
    const mk = L.marker([initial.current.value.lat, initial.current.value.lng], {
      icon: pinIcon(),
      draggable: true,
      title: "Game spot",
      alt: "Game spot",
    }).addTo(m);
    mk.on("dragend", () => cb.current({ lat: mk.getLatLng().lat, lng: mk.getLatLng().lng }));
    m.on("click", (e: L.LeafletMouseEvent) => {
      mk.setLatLng(e.latlng);
      cb.current({ lat: e.latlng.lat, lng: e.latlng.lng });
    });
    map.current = m;
    marker.current = mk;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      m.remove();
    };
  }, []);

  useEffect(() => {
    map.current?.setView([center.lat, center.lng], 12);
  }, [center.lat, center.lng]);

  useEffect(() => {
    marker.current?.setLatLng([value.lat, value.lng]);
  }, [value.lat, value.lng]);

  return (
    <div
      ref={el}
      role="application"
      aria-label="Map. Click to set the game spot."
      className="z-0 h-72 w-full rounded-lg border border-gray-300 bg-gray-100"
    />
  );
}
