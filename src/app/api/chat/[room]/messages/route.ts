import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { addMessage, canRead, canWrite, getMessages, getOrCreateRoom, rateLimitOk } from "@/lib/chat/server";
import { MAX_BODY } from "@/lib/chat/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ room: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const key = (await ctx.params).room;
  const user = await getCurrentUser();
  const room = getOrCreateRoom(key);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  if (!canRead(room, user)) return NextResponse.json({ error: "You cannot read this room." }, { status: user ? 403 : 401 });
  const afterRaw = new URL(req.url).searchParams.get("after");
  const after = afterRaw === null || afterRaw === "" ? null : Number(afterRaw);
  const messages = getMessages(room.id, after);
  return NextResponse.json({ messages }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request, ctx: Ctx) {
  const key = (await ctx.params).room;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to chat." }, { status: 401 });
  const room = getOrCreateRoom(key);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  if (!canWrite(room, user)) {
    return NextResponse.json({ error: "You cannot post in this room." }, { status: 403 });
  }
  let body = "";
  try {
    const json = (await req.json()) as { body?: unknown };
    body = typeof json.body === "string" ? json.body.trim() : "";
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }
  if (body.length < 1 || body.length > MAX_BODY) {
    return NextResponse.json({ error: `Write 1 to ${MAX_BODY} characters.` }, { status: 400 });
  }
  if (!rateLimitOk(user.id)) {
    return NextResponse.json({ error: "Slow down. Try again in a few seconds." }, { status: 429 });
  }
  return NextResponse.json({ message: addMessage(room.id, user.id, body) }, { status: 201 });
}
