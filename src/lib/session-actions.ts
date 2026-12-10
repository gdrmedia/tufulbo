"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { customAlphabet, nanoid } from "nanoid";
import { z } from "zod";
import { db, schema } from "@/db";
import { isCitySlug } from "@/lib/cities";
import { slugify } from "@/lib/format";
import { REFERRAL_COOKIE, SESSION_COOKIE, cookieSecureFor, pruneSessions } from "@/lib/session";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { safeNext } from "@/lib/safe-next";
import { onUserCreated } from "@/lib/tickets/signup";

const COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316"];
const THIRTY_DAYS = 60 * 60 * 24 * 30;

const input = z.object({
  displayName: z.string().trim().min(2, "Name must have 2 or more letters.").max(30, "Name is too long."),
  city: z.string().refine(isCitySlug, "Pick a city."),
});

export type SignInState = { error?: string } | undefined;

function isUniqueError(e: unknown): boolean {
  return typeof e === "object" && e !== null && String((e as { code?: unknown }).code).startsWith("SQLITE_CONSTRAINT");
}

const suffix = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 8);

/** Demo sign-in: creates a user and sets a session cookie. Replace with Auth.js later. */
export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = input.safeParse({
    displayName: formData.get("displayName"),
    city: formData.get("city"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };
  const { displayName, city } = parsed.data;
  const next = safeNext(formData.get("next"));

  const ip = clientIp(await headers());
  // Without a trusted proxy all clients share the "direct" key, so it gets a higher limit.
  if (!rateLimit("signin", ip, ip === "direct" ? 30 : 5, 10 * 60_000)) {
    return { error: "Too many sign-ins from your network. Try again in a few minutes." };
  }

  const jar = await cookies();
  // An existing session: drop it, and award no referral for the new user.
  const oldToken = jar.get(SESSION_COOKIE)?.value;
  let hadSession = false;
  if (oldToken) {
    const old = db.select().from(schema.sessions).where(eq(schema.sessions.id, oldToken)).get();
    hadSession = !!old && old.expiresAt.getTime() > Date.now();
    db.delete(schema.sessions).where(eq(schema.sessions.id, oldToken)).run();
  }
  pruneSessions();

  const base = slugify(displayName) || "fan";
  const now = new Date();
  const userId = nanoid();
  let handle = "";
  for (let i = 0; i < 7 && !handle; i++) {
    const candidate = i === 0 ? base : i < 5 ? `${base}${Math.floor(Math.random() * 900 + 100)}` : `${base}${suffix()}`;
    if (i < 5 && db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.handle, candidate)).get()) continue;
    try {
      db.insert(schema.users)
        .values({
          id: userId,
          handle: candidate,
          displayName,
          city,
          avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
          referralCode: candidate,
          createdAt: now,
        })
        .run();
      handle = candidate;
    } catch (e) {
      if (!isUniqueError(e)) throw e;
    }
  }
  if (!handle) return { error: "Could not create your account. Try again." };
  onUserCreated(userId, hadSession ? null : jar.get(REFERRAL_COOKIE)?.value);
  jar.delete(REFERRAL_COOKIE);

  const token = nanoid(32);
  db.insert(schema.sessions)
    .values({ id: token, userId, createdAt: now, expiresAt: new Date(now.getTime() + THIRTY_DAYS * 1000) })
    .run();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecureFor((await headers()).get("host")),
    path: "/",
    maxAge: THIRTY_DAYS,
  });
  redirect(next);
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db.delete(schema.sessions).where(eq(schema.sessions.id, token)).run();
  jar.delete(SESSION_COOKIE);
  jar.delete(REFERRAL_COOKIE);
  redirect("/");
}
