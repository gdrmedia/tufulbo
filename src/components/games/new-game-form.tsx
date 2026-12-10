"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { CITIES, getCity } from "@/lib/cities";
import { createGame, type CreateGameState } from "@/lib/games/actions";
import { DURATIONS, FORMATS, SKILLS } from "@/lib/games/constants";
import { LocationPicker } from "./map-loader";

const empty: CreateGameState = { errors: {}, values: {} };

export function NewGameForm({ defaultCity, minDate }: { defaultCity: string; minDate: string }) {
  const [state, action, pending] = useActionState(createGame, empty);
  const v = state.values;
  const e = state.errors;
  const [city, setCity] = useState(v.city || defaultCity);
  const c = getCity(city) ?? CITIES[0];
  const [pos, setPos] = useState<{ lat: number; lng: number }>({
    lat: v.lat ? Number(v.lat) : c.lat,
    lng: v.lng ? Number(v.lng) : c.lng,
  });

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-2" noValidate>
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-card">
        <Field label="Game title" htmlFor="title" error={e.title}>
          <Input id="title" name="title" defaultValue={v.title} placeholder="Juego en Parque Martin" required />
        </Field>
        <Field label="Venue name" htmlFor="venue" error={e.venue}>
          <Input id="venue" name="venue" defaultValue={v.venue} placeholder="Martin Weiss Park" required />
        </Field>
        <Field label="Address" htmlFor="address" hint="Optional. Helps players find the field." error={e.address}>
          <Input id="address" name="address" defaultValue={v.address} placeholder="1100 W Illinois Ave" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date" htmlFor="date" error={e.date}>
            <Input id="date" name="date" type="date" min={minDate} defaultValue={v.date || minDate} required />
          </Field>
          <Field label="Start time" htmlFor="time" error={e.time}>
            <Input id="time" name="time" type="time" defaultValue={v.time || "19:00"} required />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Length" htmlFor="durationMin" error={e.durationMin}>
            <Select id="durationMin" name="durationMin" defaultValue={v.durationMin || "90"}>
              {DURATIONS.map((d) => (
                <option key={d} value={d}>
                  {d} minutes
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Format" htmlFor="format" error={e.format}>
            <Select id="format" name="format" defaultValue={v.format || "7v7"}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Players" htmlFor="capacity" error={e.capacity}>
            <Input id="capacity" name="capacity" type="number" min={2} max={40} defaultValue={v.capacity || "14"} required />
          </Field>
          <Field label="Level" htmlFor="skill" error={e.skill}>
            <Select id="skill" name="skill" defaultValue={v.skill || "all"}>
              {SKILLS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Price (USD)" htmlFor="price" hint="Use 0 for a free game." error={e.price}>
            <Input id="price" name="price" type="number" min={0} max={200} step="0.5" defaultValue={v.price || "0"} />
          </Field>
        </div>
        <Field label="Notes" htmlFor="notes" hint="Optional. Parking, shirts, rules." error={e.notes}>
          <Textarea id="notes" name="notes" defaultValue={v.notes} maxLength={600} />
        </Field>
      </div>

      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-card">
        <Field label="City" htmlFor="city" error={e.city}>
          <Select
            id="city"
            name="city"
            value={city}
            onChange={(ev) => {
              const next = getCity(ev.target.value);
              setCity(ev.target.value);
              if (next) setPos({ lat: next.lat, lng: next.lng });
            }}
          >
            {CITIES.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-gray-800">Pin the field</p>
          <LocationPicker center={{ lat: c.lat, lng: c.lng }} value={pos} onChange={setPos} />
          <p className="text-xs text-gray-500">Click the map or drag the pin to set the exact spot.</p>
          {e.lat || e.lng ? <p className="text-xs text-red-600">{e.lat || e.lng}</p> : null}
          <input type="hidden" name="lat" value={pos.lat.toFixed(6)} />
          <input type="hidden" name="lng" value={pos.lng.toFixed(6)} />
        </div>
      </div>

      <div className="max-lg:sticky max-lg:bottom-0 max-lg:z-20 max-lg:-mx-4 max-lg:border-t max-lg:border-gray-200 max-lg:bg-white max-lg:p-3 lg:col-span-2">
        <Button type="submit" size="lg" disabled={pending} className="w-full">
          {pending ? "Creating..." : "Armar un Fulbo"}
        </Button>
        <p className="mt-2 text-center text-xs text-gray-500">You join your own game as the host.</p>
      </div>
    </form>
  );
}
