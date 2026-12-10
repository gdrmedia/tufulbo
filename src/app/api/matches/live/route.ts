import { NextResponse, type NextRequest } from "next/server";
import { getLiveStates } from "@/lib/predictions/queries";

export const dynamic = "force-dynamic";

/** GET /api/matches/live[?ids=a,b,c] — simulated state computed on the server. */
export function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("ids");
  const ids = raw
    ? raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 40)
    : null;
  const now = Date.now();
  return NextResponse.json({ now, matches: getLiveStates(ids, now) }, { headers: { "Cache-Control": "no-store" } });
}
