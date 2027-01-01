/**
 * Returns `path` only if it stays on this site, so a crafted `?next=` value
 * cannot send someone to another origin after they sign in.
 */
export function safePath(path: string | null | undefined, fallback = "/"): string {
  if (!path || !path.startsWith("/")) return fallback;
  try {
    const base = "http://internal.invalid";
    const url = new URL(path, base);
    return url.origin === base ? url.pathname + url.search + url.hash : fallback;
  } catch {
    return fallback;
  }
}
