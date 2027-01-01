import { NextRequest, NextResponse } from "next/server";
import { safePath } from "@/lib/safe-path";

// A fast check for a cookie, to send signed-out visitors to the right place.
// Pages and API routes verify the session itself.
export function middleware(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const hasSession = request.cookies.has("session");

  if (pathname.startsWith("/auth")) {
    if (!hasSession) return NextResponse.next();
    return NextResponse.redirect(new URL(safePath(searchParams.get("next")), request.url));
  }

  // Invites explain themselves before asking anyone to sign in.
  if (!hasSession && !pathname.startsWith("/invite")) {
    const signIn = new URL("/auth/signin", request.url);
    if (pathname !== "/") signIn.searchParams.set("next", pathname + search);
    return NextResponse.redirect(signIn);
  }

  // Lets pages return here after a session expires.
  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname + search);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|ico|webmanifest)$).*)"],
};
