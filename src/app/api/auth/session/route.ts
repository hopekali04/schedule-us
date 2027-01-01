import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminAuth } from "@/lib/firebase-admin";
import { AppError } from "@/lib/server/errors";
import { errorResponse } from "@/lib/server/route";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/server/session";
import { ensureUser } from "@/lib/server/users";

const signInSchema = z.object({ idToken: z.string().min(1, "ID token is required") });

/** Exchanges a Firebase ID token for a session cookie. */
export async function POST(request: NextRequest) {
  try {
    const { idToken } = signInSchema.parse(await request.json().catch(() => ({})));
    const identity = await adminAuth.verifyIdToken(idToken).catch((error) => {
      console.error("Rejected ID token:", error);
      throw new AppError(401, "We couldn't verify your sign-in. Try again.");
    });
    const session = await adminAuth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_SECONDS * 1000 });
    await ensureUser(identity);

    (await cookies()).set(SESSION_COOKIE, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_SECONDS,
      path: "/",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE() {
  (await cookies()).delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
