"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db, schema } from "@/db";
import { getCurrentUser, requireUser } from "@/lib/session";
import { isCitySlug } from "@/lib/cities";
import { FORMATS, SKILLS } from "./constants";
import { texasToDate } from "./time";

function refresh(id: string) {
  revalidatePath("/games");
  revalidatePath(`/games/${id}`);
  revalidatePath("/");
}

export async function joinGame(gameId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=${encodeURIComponent(`/games/${gameId}?join=1`)}`);
  const game = db.select().from(schema.games).where(eq(schema.games.id, gameId)).get();
  if (!game) redirect("/games");
  const endsAt = game.startsAt.getTime() + game.durationMin * 60_000;
  if (Date.now() >= endsAt) redirect(`/games/${gameId}?error=ended`);
  const P = schema.gameParticipants;
  const full = db.transaction((tx) => {
    const already = tx.select().from(P).where(and(eq(P.gameId, gameId), eq(P.userId, user.id))).get();
    if (already) return false;
    const count = tx.select({ n: sql<number>`count(*)` }).from(P).where(eq(P.gameId, gameId)).get()?.n ?? 0;
    if (count >= game.capacity) return true;
    tx.insert(P).values({ gameId, userId: user.id, joinedAt: new Date() }).onConflictDoNothing().run();
    return false;
  });
  if (full) redirect(`/games/${gameId}?error=full`);
  refresh(gameId);
  redirect(`/games/${gameId}?joined=1`);
}

export async function leaveGame(gameId: string): Promise<void> {
  const user = await requireUser(`/games/${gameId}`);
  const game = db.select().from(schema.games).where(eq(schema.games.id, gameId)).get();
  if (!game) redirect("/games");
  if (game.hostId === user.id) redirect(`/games/${gameId}?error=host`);
  if (Date.now() >= game.startsAt.getTime() + game.durationMin * 60_000) redirect(`/games/${gameId}?error=ended`);
  db.delete(schema.gameParticipants)
    .where(and(eq(schema.gameParticipants.gameId, gameId), eq(schema.gameParticipants.userId, user.id)))
    .run();
  refresh(gameId);
  redirect(`/games/${gameId}?left=1`);
}

export type CreateGameState = {
  errors: Record<string, string>;
  values: Record<string, string>;
};

const schemaCreate = z.object({
  title: z.string().trim().min(3, "Enter a title (3+ letters).").max(80, "Keep the title under 80 letters."),
  venue: z.string().trim().min(2, "Enter the venue name.").max(100),
  address: z.string().trim().max(160).optional(),
  city: z.string().refine(isCitySlug, "Pick a city."),
  lat: z.coerce.number().min(25).max(37, "Click the map to set the spot."),
  lng: z.coerce.number().min(-107).max(-93, "Click the map to set the spot."),
  date: z.string().min(1, "Pick a date."),
  time: z.string().min(1, "Pick a time."),
  durationMin: z.coerce.number().int().min(30).max(240),
  format: z.enum(FORMATS, "Pick a format."),
  capacity: z.coerce.number().int().min(2, "At least 2 players.").max(40, "At most 40 players."),
  skill: z.enum(SKILLS.map((s) => s.value) as [string, ...string[]], "Pick a level."),
  price: z.coerce.number().min(0, "Price can not be negative.").max(200, "Keep the price under $200."),
  notes: z.string().trim().max(600, "Keep notes under 600 letters.").optional(),
});

export async function createGame(_prev: CreateGameState, formData: FormData): Promise<CreateGameState> {
  const user = await requireUser("/games/new");
  const values: Record<string, string> = {};
  formData.forEach((v, k) => {
    if (typeof v === "string") values[k] = v;
  });
  const parsed = schemaCreate.safeParse(values);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { errors, values };
  }
  const d = parsed.data;
  const startsAt = texasToDate(d.date, d.time);
  if (!startsAt) return { errors: { date: "Enter a valid date and time." }, values };
  if (startsAt.getTime() < Date.now()) return { errors: { date: "Pick a time in the future." }, values };

  const id = nanoid(10);
  db.insert(schema.games)
    .values({
      id,
      title: d.title,
      venue: d.venue,
      address: d.address || null,
      city: d.city,
      lat: d.lat,
      lng: d.lng,
      startsAt,
      durationMin: d.durationMin,
      format: d.format,
      capacity: d.capacity,
      skill: d.skill,
      priceCents: Math.round(d.price * 100),
      notes: d.notes || null,
      hostId: user.id,
      createdAt: new Date(),
    })
    .run();
  db.insert(schema.gameParticipants).values({ gameId: id, userId: user.id, joinedAt: new Date() }).run();
  refresh(id);
  redirect(`/games/${id}`);
}
