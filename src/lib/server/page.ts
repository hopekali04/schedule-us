import "server-only";
import { notFound } from "next/navigation";
import { AppError } from "@/lib/server/errors";

/** Shows the 404 page when a lookup fails because the item isn't there. */
export async function orNotFound<Result>(lookup: Promise<Result>): Promise<Result> {
  return lookup.catch((error) => {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  });
}
