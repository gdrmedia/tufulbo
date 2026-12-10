import { createWriteStream } from "node:fs";
import { mkdir, readdir, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { nanoid } from "nanoid";
import { getCurrentUser } from "@/lib/session";
import { sniff, UPLOAD_ROOT } from "@/lib/clips/serve";
import { cleanupUnclaimedClips, isClaimed } from "@/lib/clips/cleanup";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MAX = 100 * 1024 * 1024;
const TOTAL_CAP = 1024 * 1024 * 1024; // 1 GB of unclaimed uploads in total

/** Total bytes of upload files that no clip or listing uses. */
async function unclaimedBytes(dir: string): Promise<number> {
  let total = 0;
  for (const name of await readdir(dir).catch(() => [] as string[])) {
    try {
      const st = await stat(path.join(dir, name));
      if (st.isFile() && !isClaimed(name)) total += st.size;
    } catch {
      /* ignore */
    }
  }
  return total;
}

/** Streams the raw video body to disk. Step 1 of an upload. Step 2 is POST /api/clips. */
export async function PUT(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in to upload." }, { status: 401 });
  if (!rateLimit("clip-upload", user.id, 5, 60 * 60_000)) {
    return Response.json({ error: "Upload limit reached. Try again in an hour." }, { status: 429 });
  }
  // Direct (no trusted proxy) clients share one key, so allow more.
  const ip = clientIp(req.headers);
  if (!rateLimit("clip-upload-ip", ip, ip === "direct" ? 50 : 10, 60 * 60_000)) {
    return Response.json({ error: "Too many uploads from your network. Try again in an hour." }, { status: 429 });
  }
  const clipsDir = path.join(UPLOAD_ROOT, "clips");
  if ((await unclaimedBytes(clipsDir)) > TOTAL_CAP) {
    await cleanupUnclaimedClips(Date.now(), true).catch(() => {});
    if ((await unclaimedBytes(clipsDir)) > TOTAL_CAP) {
      return Response.json({ error: "Uploads are full right now. Try again later." }, { status: 507 });
    }
  }
  void cleanupUnclaimedClips().catch(() => {});
  if (!req.body) return Response.json({ error: "No file." }, { status: 400 });
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX) return Response.json({ error: "The video is over 100 MB." }, { status: 413 });

  const dir = path.join(UPLOAD_ROOT, "clips");
  await mkdir(dir, { recursive: true });
  const reader = req.body.getReader();
  let out: ReturnType<typeof createWriteStream> | null = null;
  let file = "";
  let size = 0;
  let head = new Uint8Array(0); // collect at least 12 bytes before sniffing

  const fail = async (error: string, status: number) => {
    out?.destroy();
    await reader.cancel().catch(() => {});
    if (file) await unlink(path.join(dir, file)).catch(() => {});
    return Response.json({ error }, { status });
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX) return await fail("The video is over 100 MB.", 413);
      let chunk: Uint8Array = value;
      if (!out) {
        const merged = new Uint8Array(head.length + value.length);
        merged.set(head);
        merged.set(value, head.length);
        if (merged.length < 12) {
          head = merged;
          continue;
        }
        const kind = sniff(merged);
        if (kind !== "mp4" && kind !== "webm") return await fail("Use an MP4 or WebM video.", 415);
        file = `${user.id}-${nanoid(16)}.${kind}`;
        out = createWriteStream(path.join(dir, file));
        chunk = merged;
      }
      if (!out.write(chunk)) await new Promise<void>((r) => out!.once("drain", () => r()));
    }
    if (!out) return await fail(head.length ? "Use an MP4 or WebM video." : "The file is empty.", head.length ? 415 : 400);
    await new Promise<void>((res, rej) => {
      out!.once("error", rej);
      out!.end(res);
    });
    return Response.json({ file });
  } catch {
    return await fail("Upload failed. Try again.", 500);
  }
}
