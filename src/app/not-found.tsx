import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-6 py-24">
      <h1 className="text-2xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-2 text-muted-foreground">It may have been deleted, or you may not have access to it.</p>
      <Button asChild className="mt-6">
        <Link href="/">Go to overview</Link>
      </Button>
    </main>
  );
}
