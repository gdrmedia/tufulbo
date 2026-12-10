import "server-only";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

const TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

/** Serves a file from public/uploads/<dir> with Range support. Needed because Next does not serve files added after start. */
export async function serveUpload(req: Request, dir: "clips" | "listings", name: string): Promise<Response> {
  if (!/^[A-Za-z0-9_-]+\.(mp4|webm|jpg|png|webp)$/.test(name)) return new Response("Not found", { status: 404 });
  const file = path.join(UPLOAD_ROOT, dir, name);
  let size: number;
  try {
    size = (await stat(file)).size;
  } catch {
    return new Response("Not found", { status: 404 });
  }
  const type = TYPES[path.extname(name)] ?? "application/octet-stream";
  const headers: Record<string, string> = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
  };
  const range = req.headers.get("range");
  const m = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null;
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : size - Number(m[2]);
    let end = m[1] && m[2] ? Number(m[2]) : size - 1;
    start = Math.max(0, start);
    end = Math.min(end, size - 1);
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
    return new Response(body, {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream;
  return new Response(body, { headers: { ...headers, "Content-Length": String(size) } });
}

const MP4_BRANDS = new Set(["isom", "iso2", "iso3", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "dash", "M4V "]);

/** Detects a type from the first bytes of a file. */
export function sniff(buf: Uint8Array): "jpg" | "png" | "webp" | "mp4" | "webm" | null {
  const eq = (off: number, bytes: number[]) => bytes.every((b, i) => buf[off + i] === b);
  if (buf.length < 12) return null;
  if (eq(0, [0xff, 0xd8, 0xff])) return "jpg";
  if (eq(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (eq(0, [0x52, 0x49, 0x46, 0x46]) && eq(8, [0x57, 0x45, 0x42, 0x50])) return "webp";
  if (eq(4, [0x66, 0x74, 0x79, 0x70])) {
    const brand = String.fromCharCode(buf[8], buf[9], buf[10], buf[11]);
    return MP4_BRANDS.has(brand) ? "mp4" : null;
  }
  if (eq(0, [0x1a, 0x45, 0xdf, 0xa3])) return "webm";
  return null;
}
