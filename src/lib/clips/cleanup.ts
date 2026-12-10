import "server-only";
import { readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { db, schema } from "@/db";
import { UPLOAD_ROOT } from "./serve";

/** Only files named `${userId}-${nanoid16}.ext` are ever touched. Older/seeded files are left alone. */
const OWNED_NAME = /^[A-Za-z0-9_-]{10,}-[A-Za-z0-9_-]{16}\.(mp4|webm|jpg)$/;
const MAX_AGE_MS = 60 * 60_000;
const EVERY_MS = 10 * 60_000;

const g = globalThis as unknown as { __tfClipCleanup?: number };

function baseName(url: string | null): string | null {
  if (!url) return null;
  const i = url.lastIndexOf("/");
  return i >= 0 ? url.slice(i + 1) : url;
}

/** True when a clip row already uses this file as its video or poster. */
export function isClaimed(file: string): boolean {
  const url = `/api/clips/file/${file}`;
  const rows = db.select({ v: schema.clips.videoUrl, p: schema.clips.posterUrl }).from(schema.clips).all();
  return rows.some((r) => r.v === url || r.p === url);
}

/** Deletes unclaimed upload files older than 1 hour. Runs at most once per 10 minutes per process. */
export async function cleanupUnclaimedClips(now = Date.now(), force = false): Promise<void> {
  if (!force && g.__tfClipCleanup && now - g.__tfClipCleanup < EVERY_MS) return;
  g.__tfClipCleanup = now;
  const dir = path.join(UPLOAD_ROOT, "clips");
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return;
  }
  const referenced = new Set<string>();
  for (const r of db.select({ v: schema.clips.videoUrl, p: schema.clips.posterUrl }).from(schema.clips).all()) {
    for (const u of [r.v, r.p]) {
      const b = baseName(u);
      if (b) referenced.add(b);
    }
  }
  for (const r of db.select({ i: schema.listings.imageUrl }).from(schema.listings).all()) {
    const b = baseName(r.i);
    if (b) referenced.add(b);
  }
  for (const name of names) {
    if (!OWNED_NAME.test(name) || referenced.has(name)) continue;
    const file = path.join(dir, name);
    try {
      const st = await stat(file);
      if (!st.isFile() || now - st.mtimeMs < MAX_AGE_MS) continue;
      // Re-check right before deleting in case a clip claimed it meanwhile.
      if (isClaimed(name)) continue;
      await unlink(file);
    } catch {
      /* ignore */
    }
  }
}
