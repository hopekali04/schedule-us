"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="max-w-lg py-12">
      <h1 className="text-2xl font-bold">This page didn&apos;t load</h1>
      <p className="mt-2 text-muted-foreground">
        Your goals are safe. This is usually a brief connection problem, so trying again often fixes it.
      </p>
      <Button onClick={reset} className="mt-6">
        Try again
      </Button>
    </div>
  );
}
