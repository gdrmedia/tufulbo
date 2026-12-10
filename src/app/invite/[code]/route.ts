import { NextResponse } from "next/server";
import { REFERRAL_COOKIE } from "@/lib/session";

// Sets the referral cookie, then sends the visitor on. Owned by the tickets feature.
export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const res = NextResponse.redirect(new URL("/tickets", req.url));
  res.cookies.set(REFERRAL_COOKIE, code, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
