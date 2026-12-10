"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, schema } from "@/db";
import { isCitySlug } from "@/lib/cities";
import { requireUser } from "@/lib/session";
import { sniff, UPLOAD_ROOT } from "@/lib/clips/serve";
import { CATEGORIES, CONDITIONS } from "./constants";

export type ListingFormState =
  | { errors?: Record<string, string>; values?: Record<string, string>; message?: string }
  | undefined;

const MAX_IMAGE = 8 * 1024 * 1024;

const listingSchema = z.object({
  title: z.string().trim().min(3, "Use at least 3 characters.").max(80, "Use 80 characters or fewer."),
  category: z.enum(CATEGORIES.map((c) => c.value) as [string, ...string[]], "Pick a category."),
  condition: z.enum(CONDITIONS.map((c) => c.value) as [string, ...string[]], "Pick a condition."),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, "Enter a price like 25 or 25.50."),
  city: z.string().refine(isCitySlug, "Pick a city."),
  description: z.string().trim().max(1000, "Use 1000 characters or fewer.").optional(),
});

export async function createListing(_prev: ListingFormState, formData: FormData): Promise<ListingFormState> {
  const user = await requireUser("/marketplace/new");
  const raw = Object.fromEntries(
    ["title", "category", "condition", "price", "city", "description"].map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const parsed = listingSchema.safeParse(raw);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
  }

  let imageUrl: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_IMAGE) {
      errors.photo = "The photo is over 8 MB.";
    } else {
      const buf = new Uint8Array(await photo.arrayBuffer());
      const kind = sniff(buf);
      if (kind !== "jpg" && kind !== "png" && kind !== "webp") {
        errors.photo = "Use a JPG, PNG or WebP photo.";
      } else if (Object.keys(errors).length === 0) {
        const name = `${nanoid(16)}.${kind}`;
        await mkdir(path.join(UPLOAD_ROOT, "listings"), { recursive: true });
        await writeFile(path.join(UPLOAD_ROOT, "listings", name), buf);
        imageUrl = `/api/listings/file/${name}`;
      }
    }
  }

  if (!parsed.success || Object.keys(errors).length) return { errors, values: raw };

  const d = parsed.data;
  const id = nanoid(10);
  db.insert(schema.listings)
    .values({
      id,
      sellerId: user.id,
      title: d.title,
      description: d.description || null,
      category: d.category,
      priceCents: Math.round(Number(d.price) * 100),
      condition: d.condition,
      city: d.city,
      imageUrl,
      sold: false,
      createdAt: new Date(),
    })
    .run();
  revalidatePath("/marketplace");
  redirect(`/marketplace/${id}`);
}

function ownListing(id: string, userId: string) {
  return db
    .select()
    .from(schema.listings)
    .where(and(eq(schema.listings.id, id), eq(schema.listings.sellerId, userId)))
    .get();
}

export async function markSold(id: string, sold: boolean) {
  const user = await requireUser(`/marketplace/${id}`);
  if (!ownListing(id, user.id)) return;
  db.update(schema.listings).set({ sold }).where(eq(schema.listings.id, id)).run();
  revalidatePath("/marketplace");
  revalidatePath(`/marketplace/${id}`);
}

export async function deleteListing(id: string) {
  const user = await requireUser(`/marketplace/${id}`);
  if (!ownListing(id, user.id)) return;
  db.delete(schema.listings).where(eq(schema.listings.id, id)).run();
  revalidatePath("/marketplace");
  redirect("/marketplace");
}

/**
 * Finds or creates a DM room with the seller and opens the chat with a draft the buyer can edit and send.
 * It never posts a message by itself. The room and both memberships exist right away, so the empty
 * conversation shows in both users' room lists.
 */
export async function messageSeller(listingId: string) {
  const buyer = await requireUser(`/marketplace/${listingId}`);
  const row = db
    .select({ listing: schema.listings, seller: schema.users })
    .from(schema.listings)
    .innerJoin(schema.users, eq(schema.listings.sellerId, schema.users.id))
    .where(eq(schema.listings.id, listingId))
    .get();
  if (!row) redirect("/marketplace");
  if (row.seller.id === buyer.id) redirect(`/marketplace/${listingId}`);

  const [a, b] = [buyer.id, row.seller.id].sort();
  const key = `dm:${a}:${b}`;
  db.transaction((tx) => {
    let room = tx.select().from(schema.chatRooms).where(eq(schema.chatRooms.key, key)).get();
    if (!room) {
      room = {
        id: nanoid(10),
        type: "dm",
        key,
        name: `${buyer.displayName} and ${row.seller.displayName}`,
        listingId,
        createdAt: new Date(),
      };
      tx.insert(schema.chatRooms).values(room).run();
    } else {
      tx.update(schema.chatRooms).set({ listingId }).where(eq(schema.chatRooms.id, room.id)).run();
    }
    for (const userId of [buyer.id, row.seller.id]) {
      tx.insert(schema.chatMembers).values({ roomId: room.id, userId, lastReadAt: null }).onConflictDoNothing().run();
    }
  });
  const draft = `Hi, is '${row.listing.title}' still available?`;
  redirect(`/chat?room=${encodeURIComponent(key)}&draft=${encodeURIComponent(draft)}&listing=${encodeURIComponent(listingId)}`);
}
