const MESSAGES: Record<string, string> = {
  "auth/email-already-in-use": "That email already has an account. Sign in instead.",
  "auth/invalid-credential": "That email and password don't match. Check both and try again.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/network-request-failed": "You appear to be offline. Check your connection and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes, or reset your password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/user-not-found": "That email and password don't match. Check both and try again.",
  "auth/weak-password": "Use at least 6 characters for your password.",
  "auth/wrong-password": "That email and password don't match. Check both and try again.",
};

/** Closing the Google window is a choice, not a failure. */
export function isCancelled(error: unknown): boolean {
  const code = (error as { code?: string }).code;
  return code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request";
}

export function authErrorMessage(error: unknown): string {
  const { code, message } = error as { code?: string; message?: string };
  // Errors without a Firebase code come from our own API and are already readable.
  if (!code) return message || "Something went wrong. Try again.";
  return MESSAGES[code] ?? "Something went wrong. Try again.";
}
