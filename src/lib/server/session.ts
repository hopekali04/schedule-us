import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { todayIn } from "@/lib/dates";
import { adminAuth } from "@/lib/firebase-admin";

export const SESSION_COOKIE = "session";
/** 14 days, the longest Firebase allows. */
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;

const SIGNED_OUT_CODES = new Set([
  "auth/argument-error",
  "auth/invalid-session-cookie",
  "auth/session-cookie-expired",
  "auth/session-cookie-revoked",
  "auth/user-disabled",
  "auth/user-not-found",
]);

/** The signed-in user's id, or null. Throws if Firebase can't be reached. */
export const getUserId = cache(async (): Promise<string | null> => {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  try {
    return (await adminAuth.verifySessionCookie(cookie, true)).uid;
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    // An outage must not look like being signed out.
    if (SIGNED_OUT_CODES.has(code)) return null;
    throw error;
  }
});

/** For pages: the user's id, or a trip to sign-in and back. */
export async function requirePageUser(): Promise<string> {
  const userId = await getUserId();
  if (userId) return userId;
  const path = (await headers()).get("x-pathname") ?? "/";
  // Goes through a route handler because pages can't clear the stale cookie.
  redirect(`/api/auth/expired?next=${encodeURIComponent(path)}`);
}

/** The user's time zone. The browser records it in a cookie. */
export const getTimeZone = cache(async (): Promise<string | undefined> => {
  const zone = (await cookies()).get("tz")?.value;
  return zone ? decodeURIComponent(zone) : undefined;
});

/** Today's date where the user is. */
export const getToday = cache(async (): Promise<string> => todayIn(await getTimeZone()));
