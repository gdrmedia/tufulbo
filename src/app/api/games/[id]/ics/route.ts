import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { cityName } from "@/lib/cities";

function stamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function esc(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Folds a content line at 75 octets (RFC 5545), without splitting UTF-8 characters. */
function fold(line: string): string {
  if (Buffer.byteLength(line) <= 75) return line;
  const out: string[] = [];
  let cur = "";
  let limit = 75;
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > limit) {
      out.push(cur);
      cur = "";
      limit = 74; // continuation lines start with a space
    }
    cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const g = db.select().from(schema.games).where(eq(schema.games.id, id)).get();
  if (!g) return new Response("Not found", { status: 404 });
  const end = new Date(g.startsAt.getTime() + g.durationMin * 60_000);
  const where = [g.venue, g.address ?? cityName(g.city)].join(", ");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TuFulbo//Pickup Games//EN",
    "BEGIN:VEVENT",
    `UID:${g.id}@tufulbo`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(g.startsAt)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(g.title)} (${g.format})`,
    `LOCATION:${esc(where)}`,
    `DESCRIPTION:${esc(g.notes ?? "Pickup game on TuFulbo.")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Response(lines.map(fold).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="tufulbo-${g.id}.ics"`,
    },
  });
}
