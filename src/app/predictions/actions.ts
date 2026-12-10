"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { safeNext } from "@/lib/safe-next";
import { getCurrentUser } from "@/lib/session";
import { isLocked, simulate } from "@/lib/predictions/sim";
import { savePick } from "@/lib/predictions/queries";

const PICKS = ["home", "draw", "away"] as const;

/** Pick a winner. Needs sign-in. One pick per match; change it until it locks. */
export async function pickWinner(formData: FormData): Promise<void> {
  const matchId = String(formData.get("matchId") ?? "");
  const pick = String(formData.get("pick") ?? "");
  const next = safeNext(formData.get("next"), `/predictions/${encodeURIComponent(matchId)}`);

  const user = await getCurrentUser();
  if (!user) redirect(`/signin?next=${encodeURIComponent(next)}`);
  if (!PICKS.includes(pick as (typeof PICKS)[number])) return;

  const match = db.select().from(schema.matches).where(eq(schema.matches.id, matchId)).get();
  if (!match) return;
  const st = simulate(match, Date.now());
  if (isLocked(st)) {
    revalidatePath("/predictions");
    return;
  }
  savePick(user.id, match, pick as (typeof PICKS)[number], st.status === "scheduled" ? 0 : st.minute);
  revalidatePath("/predictions");
  revalidatePath(`/predictions/${matchId}`);
  revalidatePath("/");
}
