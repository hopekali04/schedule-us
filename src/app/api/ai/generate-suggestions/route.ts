import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { AppError } from "@/lib/server/errors";
import { listGoals } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

const suggestionsSchema = z.object({
  suggestions: z
    .array(z.object({ name: z.string(), description: z.string(), steps: z.array(z.string()) }))
    .max(5),
});

export const POST = authedRoute(async ({ userId }) => {
  const apiKey = process.env.NEXT_GOOGLE_API_KEY;
  if (!apiKey) throw new AppError(503, "AI suggestions aren't set up.");

  const recent = (await listGoals(userId)).slice(-10);
  const goalList = recent.map((goal) => `- ${goal.name} (${goal.status})`).join("\n") || "No goals yet.";
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
    model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    generationConfig: { responseMimeType: "application/json" },
  });
  const result = await model.generateContent(
    `Suggest 3 new goals that fit this person's existing ones. Be specific and practical.

Existing goals:
${goalList}

Reply with JSON: {"suggestions":[{"name":string,"description":string,"steps":string[3 to 5 items]}]}`,
  );
  return suggestionsSchema.parse(JSON.parse(result.response.text()));
});
