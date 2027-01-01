"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Tells the server which day it is for the user, so due dates are right. */
export function TimeZoneCookie() {
  const router = useRouter();

  useEffect(() => {
    const value = `tz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`;
    if (document.cookie.split("; ").includes(value)) return;
    document.cookie = `${value}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }, [router]);

  return null;
}
