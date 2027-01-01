import { describe, expect, it } from "vitest";
import { createGoalSchema, createGroupSchema, updateGoalSchema } from "./schemas";
import { safePath } from "./safe-path";

const goal = { name: "Ship it", startAt: "2027-01-01", endAt: "2027-02-01", groupId: "g1" };

describe("goal schemas", () => {
  it("drops blank steps", () => {
    const parsed = createGoalSchema.parse({ ...goal, steps: [{ description: "First" }, { description: " " }] });
    expect(parsed.steps).toEqual([{ description: "First" }]);
  });

  it("keeps the category and steps", () => {
    const parsed = createGoalSchema.parse({ ...goal, categoryId: "c1", steps: [{ description: " First " }] });
    expect(parsed).toMatchObject({ categoryId: "c1", steps: [{ description: "First" }] });
  });

  it("rejects a due date before the start date", () => {
    const result = createGoalSchema.safeParse({ ...goal, endAt: "2026-12-31" });
    expect(result.error?.issues[0].path).toEqual(["endAt"]);
  });

  it("lets an update clear the description and category but not do nothing", () => {
    expect(updateGoalSchema.parse({ description: "", categoryId: null })).toEqual({ description: "", categoryId: null });
    expect(updateGoalSchema.safeParse({}).success).toBe(false);
  });
});

it("reserves the personal group's stored name", () => {
  expect(createGroupSchema.safeParse({ name: "<self>" }).success).toBe(false);
});

it("only allows redirects within the site", () => {
  expect(safePath("/groups/1?tab=chat")).toBe("/groups/1?tab=chat");
  for (const path of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "", null]) {
    expect(safePath(path)).toBe("/");
  }
});

describe("missing fields", () => {
  it("says what is missing in plain words", () => {
    const messages = createGoalSchema.safeParse({}).error?.issues.map((issue) => issue.message);
    expect(messages).toEqual(["Goal name is required", "Choose a start date", "Choose a due date", "Choose a group"]);
  });
});
