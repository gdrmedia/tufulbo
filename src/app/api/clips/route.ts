import { stat, writeFile, mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/session";
import { sniff, UPLOAD_ROOT } from "@/lib/clips/serve";
import { isClaimed } from "@/lib/clips/cleanup";

export const dynamic = "force-dynamic";

const body = z.object({
  title: z.string().trim().min(3, "Use at least 3 characters.").max(80, "Use 80 characters or fewer."),
  description: z.string().trim().max(500, "Use 500 characters or fewer.").optional(),
  gameId: z.string().max(60).optional(),
  duration: z.coerce.number().int().min(0).max(36000),
  video: z.string().regex(/^[A-Za-z0-9_-]+\.(mp4|webm)$/, "Upload the video first."),
});

/** Step 2 of an upload: saves the clip row and the poster. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to upload." }, { status: 401 });
  // Step 2 carries only text fields and an optional poster (<= 2 MB). Reject anything bigger before parsing.
  const len = Number(req.headers.get("content-length"));
  if (!req.headers.get("content-length") || !Number.isFinite(len)) {
    return Response.json({ error: "Missing content length." }, { status: 411 });
  }
  if (len > 3 * 1024 * 1024) return Response.json({ error: "Request too large." }, { status: 413 });
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  const parsed = body.safeParse({
    title: String(form.get("title") ?? ""),
    description: String(form.get("description") ?? ""),
    gameId: String(form.get("gameId") ?? "") || undefined,
    duration: String(form.get("duration") ?? "0") || "0",
    video: String(form.get("video") ?? ""),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return Response.json({ errors }, { status: 400 });
  }
  const d = parsed.data;
  // The file must be one this user uploaded (name prefix) and no clip may already use it.
  if (!d.video.startsWith(`${user.id}-`) || isClaimed(d.video)) {
    return Response.json({ errors: { video: "Upload the video first." } }, { status: 400 });
  }
  const videoPath = path.join(UPLOAD_ROOT, "clips", d.video);
  try {
    await stat(videoPath);
  } catch {
    return Response.json({ errors: { video: "Upload the video first." } }, { status: 400 });
  }

  let gameId: string | null = null;
  if (d.gameId) {
    const g = db.select({ id: schema.games.id }).from(schema.games).where(eq(schema.games.id, d.gameId)).get();
    if (!g) return Response.json({ errors: { gameId: "Pick a game from the list." } }, { status: 400 });
    gameId = g.id;
  }

  let posterUrl: string | null = null;
  let posterPath: string | null = null;
  const poster = form.get("poster");
  if (poster instanceof File && poster.size > 0 && poster.size <= 2 * 1024 * 1024) {
    const buf = new Uint8Array(await poster.arrayBuffer());
    if (sniff(buf) === "jpg") {
      const name = `${user.id}-${nanoid(16)}.jpg`;
      await mkdir(path.join(UPLOAD_ROOT, "clips"), { recursive: true });
      posterPath = path.join(UPLOAD_ROOT, "clips", name);
      await writeFile(posterPath, buf);
      posterUrl = `/api/clips/file/${name}`;
    }
  }

  const id = nanoid(10);
  const videoUrl = `/api/clips/file/${d.video}`;
  try {
    // Claim check and insert in one synchronous transaction so two requests cannot claim the same file.
    const claimed = db.transaction((tx) => {
      const taken = tx.select({ id: schema.clips.id }).from(schema.clips).where(eq(schema.clips.videoUrl, videoUrl)).get();
      if (taken) return false;
      tx.insert(schema.clips)
        .values({
          id,
          userId: user.id,
          gameId,
          title: d.title,
          description: d.description || null,
          videoUrl,
          posterUrl,
          durationSec: d.duration,
          views: 0,
          posterVariant: Math.floor(Math.random() * 6),
          createdAt: new Date(),
        })
        .run();
      return true;
    });
    if (!claimed) {
      if (posterPath) await unlink(posterPath).catch(() => {});
      return Response.json({ errors: { video: "Upload the video first." } }, { status: 400 });
    }
  } catch {
    if (posterPath) await unlink(posterPath).catch(() => {});
    if (!isClaimed(d.video)) await unlink(videoPath).catch(() => {});
    return Response.json({ errors: { title: "Could not save the clip." } }, { status: 500 });
  }
  return Response.json({ id });
}
