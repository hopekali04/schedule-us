import { NextRequest, NextResponse } from "next/server";
import { safePath } from "@/lib/safe-path";
import { getUserId, SESSION_COOKIE } from "@/lib/server/session";

/** Clears a session cookie that no longer works, then asks for a new sign-in. */
export async function GET(request: NextRequest) {
  const next = safePath(request.nextUrl.searchParams.get("next"));
  // Only for dead sessions, so a link here can't sign anyone out.
  if (await getUserId()) return NextResponse.redirect(new URL(next, request.url));

  const signIn = new URL("/auth/signin", request.url);
  if (next !== "/") signIn.searchParams.set("next", next);
  const response = NextResponse.redirect(signIn);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
