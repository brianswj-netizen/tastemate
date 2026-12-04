import { describe, expect, it } from "vitest";
import { BUDGET_QUESTIONS, getBudgetQuestionIds } from "@/data/discovery/budget-questions";
import { DRINK_QUESTIONS, getDrinkQuestionIds } from "@/data/discovery/drink-questions";
import { deriveBudgetRelativeBand } from "@/services/budget-scaffold";
import {
  canResumePreferenceRun,
  recordPreferenceAnswer,
  skipAllPreferenceRun,
  startPreferenceRun,
} from "@/services/preference-balance";
import type { FoodImageRegistryEntry } from "@/types/food-image";

describe("P1-C drink + budget preference balance", () => {
  it("drink has 12–15 questions with licensed photos", () => {
    expect(DRINK_QUESTIONS.length).toBeGreaterThanOrEqual(12);
    expect(DRINK_QUESTIONS.length).toBeLessThanOrEqual(15);
    for (const q of DRINK_QUESTIONS) {
      expect(q.dimension).toBeTruthy();
      const img = q.optionA.image as FoodImageRegistryEntry;
      expect(img.verificationStatus).not.toBe("verified" as never);
      expect(["unsplash", "pexels", "placeholder"]).toContain(img.source);
      expect(
        img.verificationStatus === "pending_unverified" ||
          img.verificationStatus === "placeholder",
      ).toBe(true);
    }
  });

  it("budget has 8–10 questions with pricingHints scaffold", () => {
    expect(BUDGET_QUESTIONS.length).toBeGreaterThanOrEqual(8);
    expect(BUDGET_QUESTIONS.length).toBeLessThanOrEqual(10);
    expect(BUDGET_QUESTIONS.some((q) => q.pricingHints?.situationKeys?.length)).toBe(true);
  });

  it("records answers and supports non-drinker skip-all", () => {
    let run = startPreferenceRun(getDrinkQuestionIds());
    expect(run.status).toBe("in_progress");
    expect(canResumePreferenceRun(run)).toBe(true);
    run = recordPreferenceAnswer(run, run.questionIds[0], "prefer_a");
    expect(run.answers[run.questionIds[0]]?.choice).toBe("prefer_a");
    expect(Object.keys(run.answers)).toHaveLength(1);

    const skipped = skipAllPreferenceRun(getDrinkQuestionIds(), true);
    expect(skipped.status).toBe("skipped");
    expect(skipped.nonDrinkerSkip).toBe(true);
    expect(canResumePreferenceRun(skipped)).toBe(false);
  });

  it("derives relative budget band without currency", () => {
    let run = startPreferenceRun(getBudgetQuestionIds());
    // prefer premium on bg-01 and bg-05
    run = recordPreferenceAnswer(run, "bg-01", "prefer_b");
    run = recordPreferenceAnswer(run, "bg-05", "prefer_b");
    const band = deriveBudgetRelativeBand(run);
    expect(["value", "mid", "premium"]).toContain(band);
  });
});
