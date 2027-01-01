"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { UserNav } from "@/components/layout/user-nav";
import { Wordmark } from "@/components/layout/wordmark";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  const { open } = useWorkspace();
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut("⌘ K");
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-background px-4 sm:gap-4 sm:px-5">
      <Link href="/" aria-label="Schedule Us, go to overview" className="rounded-sm py-2 lg:w-[204px]">
        <Wordmark />
      </Link>
      <button
        type="button"
        onClick={() => open({ type: "search" })}
        aria-label="Search"
        className="ml-auto flex h-11 items-center gap-3 rounded-full border-input px-3 text-muted-foreground hover:bg-accent sm:mr-auto sm:ml-0 sm:w-full sm:max-w-md sm:border sm:px-4"
      >
        <Search aria-hidden className="size-5 text-primary sm:size-[18px]" />
        <span className="hidden sm:inline">Search goals, groups and more</span>
        <kbd className="ml-auto hidden rounded border bg-secondary px-1.5 py-0.5 font-sans text-xs font-semibold md:inline">
          {shortcut}
        </kbd>
      </button>
      <Button onClick={() => open({ type: "goal" })} title="New goal (N)" aria-label="New goal" className="max-sm:w-11 max-sm:px-0">
        <Plus aria-hidden />
        <span className="hidden sm:inline">New goal</span>
      </Button>
      <UserNav />
    </header>
  );
}
