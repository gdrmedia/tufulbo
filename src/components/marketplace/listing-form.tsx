"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { CITIES } from "@/lib/cities";
import { createListing, type ListingFormState } from "@/lib/marketplace/actions";
import { CATEGORIES, CONDITIONS } from "@/lib/marketplace/constants";

export function ListingForm({ defaultCity }: { defaultCity: string }) {
  const [state, action, pending] = useActionState<ListingFormState, FormData>(createListing, undefined);
  const [preview, setPreview] = useState<string | null>(null);
  const e = state?.errors ?? {};
  const v = state?.values ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Title" htmlFor="title" error={e.title}>
        <Input id="title" name="title" required maxLength={80} defaultValue={v.title} placeholder="Nike Phantom cleats, size 10" aria-invalid={!!e.title} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" htmlFor="category" error={e.category}>
          <Select id="category" name="category" defaultValue={v.category ?? "cleats"}>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Condition" htmlFor="condition" error={e.condition}>
          <Select id="condition" name="condition" defaultValue={v.condition ?? "good"}>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Price (USD)" htmlFor="price" error={e.price}>
          <Input id="price" name="price" inputMode="decimal" defaultValue={v.price} placeholder="45" aria-invalid={!!e.price} />
        </Field>
        <Field label="City" htmlFor="city" error={e.city}>
          <Select id="city" name="city" defaultValue={v.city ?? defaultCity}>
            {CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Description" htmlFor="description" error={e.description} hint="Size, wear, and where you can meet.">
        <Textarea id="description" name="description" maxLength={1000} defaultValue={v.description} />
      </Field>
      <Field label="Photo (optional)" htmlFor="photo" error={e.photo} hint="JPG, PNG or WebP. Up to 8 MB. No photo? We show a picture for the category.">
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="block w-full text-sm text-gray-700 file:mr-3 file:h-10 file:cursor-pointer file:rounded-lg file:border file:border-gray-300 file:bg-white file:px-4 file:text-sm file:font-medium hover:file:bg-gray-50"
          onChange={(ev) => {
            const f = ev.target.files?.[0];
            setPreview((old) => {
              if (old) URL.revokeObjectURL(old);
              return f ? URL.createObjectURL(f) : null;
            });
          }}
        />
      </Field>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Photo preview" className="aspect-[4/3] w-full max-w-xs rounded-lg border border-gray-200 object-cover" />
      ) : null}
      {state?.message ? (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Posting..." : "Post listing"}
      </Button>
    </form>
  );
}
