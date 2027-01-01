import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="max-w-lg py-12">
      <h1 className="text-2xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-2 text-muted-foreground">It may have been deleted, or you may not have access to it.</p>
      <Button asChild className="mt-6">
        <Link href="/">Go to overview</Link>
      </Button>
    </div>
  );
}
