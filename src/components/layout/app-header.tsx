"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, Plus, Search, X } from "lucide-react";
import { SidebarNav } from "@/components/layout/sidebar-nav";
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
    <header className="sticky top-0 z-20 flex h-16 items-center gap-1 border-b bg-background px-3 sm:gap-4 sm:px-5">
      <MobileNav />
      <Link href="/" aria-label="Schedule Us, go to overview" className="rounded-sm lg:w-[204px]">
        <Wordmark />
      </Link>
      <button
        type="button"
        onClick={() => open({ type: "search" })}
        aria-label="Search"
        className="ml-auto flex h-10 items-center gap-3 rounded-full border-input px-3 text-muted-foreground hover:bg-accent sm:mr-auto sm:ml-0 sm:w-full sm:max-w-md sm:border sm:px-4"
      >
        <Search aria-hidden className="size-[18px] text-primary" />
        <span className="hidden sm:inline">Search goals, groups and more</span>
        <kbd className="ml-auto hidden rounded border bg-secondary px-1.5 py-0.5 font-sans text-xs font-semibold md:inline">
          {shortcut}
        </kbd>
      </button>
      <Button onClick={() => open({ type: "goal" })} title="New goal (N)" aria-label="New goal" className="max-sm:size-10 max-sm:px-0">
        <Plus aria-hidden />
        <span className="hidden sm:inline">New goal</span>
      </Button>
      <UserNav />
    </header>
  );
}

function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setIsOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden">
          <Menu aria-hidden className="size-5" />
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/40 lg:hidden" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] overflow-y-auto border-r bg-background data-[state=open]:animate-in data-[state=open]:slide-in-from-left lg:hidden"
        >
          <div className="flex h-16 items-center justify-between pr-3 pl-6">
            <DialogPrimitive.Title>
              <Wordmark />
            </DialogPrimitive.Title>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu">
                <X aria-hidden className="size-5" />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <SidebarNav onNavigate={() => setIsOpen(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
