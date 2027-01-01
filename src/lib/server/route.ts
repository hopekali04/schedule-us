import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { AppError } from "@/lib/server/errors";
import { getUserId } from "@/lib/server/session";

interface Context<Params> {
  userId: string;
  params: Params;
  request: NextRequest;
  /** Parse and validate the JSON body. */
  body: <Schema extends ZodTypeAny>(schema: Schema) => Promise<z.output<Schema>>;
}

/**
 * Wraps an API handler with the parts every route needs: sign-in, body
 * validation, and turning errors into responses without leaking internals.
 */
export function authedRoute<Params = Record<string, never>>(
  handler: (context: Context<Params>) => Promise<unknown>,
  successStatus = 200,
) {
  return async (request: NextRequest, context: { params: Promise<Params> }) => {
    try {
      const userId = await getUserId();
      if (!userId) throw new AppError(401, "Your session has ended. Sign in again.");

      const result = await handler({
        userId,
        request,
        params: await context.params,
        body: async (schema) => {
          const json = await request.json().catch(() => {
            throw new AppError(400, "The request body must be JSON.");
          });
          return schema.parse(json);
        },
      });
      return NextResponse.json(result ?? { ok: true }, { status: successStatus });
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }
  console.error(error);
  return NextResponse.json({ error: "Something went wrong on our side. Try again." }, { status: 500 });
}
