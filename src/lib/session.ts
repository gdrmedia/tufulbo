import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq, lt } from "drizzle-orm";
import { db, schema } from "@/db";

export const SESSION_COOKIE = "tf_session";
export const REFERRAL_COOKIE = "tf_ref";

export type SessionUser = typeof schema.users.$inferSelect;

/** Whether the session cookie should be Secure. Off outside production or when COOKIE_SECURE=0. */
export const COOKIE_SECURE = process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "0";

/** Secure flag for a request host. Plain-http localhost (e.g. `next start` on a dev machine) stays non-Secure so every browser accepts the cookie. */
export function cookieSecureFor(host: string | null): boolean {
  if (!COOKIE_SECURE) return false;
  const h = (host ?? "").toLowerCase().replace(/:\d+$/, "");
  return !(h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h.endsWith(".localhost"));
}

let lastPrune = 0;
/** Deletes expired sessions, at most once per hour. */
export function pruneSessions() {
  const now = Date.now();
  if (now - lastPrune < 3_600_000) return;
  lastPrune = now;
  db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, new Date(now))).run();
}

/** Returns the signed-in user, or null. Safe to call in any Server Component or action. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = db
    .select({ user: schema.users, expiresAt: schema.sessions.expiresAt })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(eq(schema.sessions.id, token))
    .get();
  if (!row || row.expiresAt.getTime() < Date.now()) return null;
  return row.user;
}

/** Returns the user or redirects to /signin?next=<next>. */
export async function requireUser(next: string = "/"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=${encodeURIComponent(next)}`);
  return user;
}
