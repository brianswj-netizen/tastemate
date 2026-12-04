import { describe, expect, it } from "vitest";
import { MEAL_SITUATION_CATALOG } from "@/data/session/meal-situations";
import { createDiningSession } from "@/services/dining-session";
import { scoreMenuItem } from "@/services/recommendation";
import {
  completeMealContext,
  needsMealContextPrompt,
  normalizeMealContext,
  sessionSituationScoreDelta,
  skipMealContext,
  toggleSituation,
} from "@/services/session-situations";
import {
  emptySessionMealContext,
  MEAL_SITUATION_IDS,
  PREFERENCE_LAYER_STORAGE_KEYS,
} from "@/types/preference-layers";
import type { MenuItem } from "@/types";

const item = (over: Partial<MenuItem> = {}): MenuItem => ({
  id: "m1",
  originalName: "ラーメン",
  translatedName: "라멘",
  price: 900,
  currency: "JPY",
  category: "noodles",
  confidence: 0.9,
  foodId: null,
  spiceLevel: 1,
  tags: [],
  allergenHints: [],
  unverified: false,
  source: "menu",
  ...over,
});

describe("session meal situations (Phase C lite)", () => {
  it("catalog covers required situation ids", () => {
    expect(MEAL_SITUATION_CATALOG).toHaveLength(11);
    expect(MEAL_SITUATION_IDS).toHaveLength(11);
    for (const id of MEAL_SITUATION_IDS) {
      expect(MEAL_SITUATION_CATALOG.some((s) => s.id === id)).toBe(true);
    }
  });

  it("documents Stable/Contextual/Session storage keys", () => {
    expect(PREFERENCE_LAYER_STORAGE_KEYS.stableProfile).toBe("tm:profile");
    expect(PREFERENCE_LAYER_STORAGE_KEYS.stableDiscovery).toBe("tm:discovery");
    expect(PREFERENCE_LAYER_STORAGE_KEYS.contextual).toBe("tm:preference-layers");
    expect(PREFERENCE_LAYER_STORAGE_KEYS.sessionDining).toBe("tm:dining");
  });

  it("toggles multi-select, skip, and complete without touching profile prefs", () => {
    let ctx = emptySessionMealContext();
    ctx = toggleSituation(ctx, "date");
    ctx = toggleSituation(ctx, "value");
    expect(ctx.situationIds).toEqual(expect.arrayContaining(["date", "value"]));
    expect(ctx.status).toBe("answered");
    ctx = toggleSituation(ctx, "date");
    expect(ctx.situationIds).not.toContain("date");

    const skipped = skipMealContext(ctx);
    expect(skipped.status).toBe("skipped");
    expect(skipped.situationIds).toHaveLength(0);

    const done = completeMealContext(
      toggleSituation(emptySessionMealContext(), "friends"),
    );
    expect(done.status).toBe("answered");
  });

  it("new dining session needs meal prompt until answered/skipped", () => {
    const session = createDiningSession();
    expect(needsMealContextPrompt(session)).toBe(true);
    session.mealContext = skipMealContext(session.mealContext);
    expect(needsMealContextPrompt(session)).toBe(false);
  });

  it("applies light session score override without mutating preferences object", () => {
    const prefs = { fried: 1 as const };
    const spicy = item({
      category: "soup",
      tags: ["soft"],
      spiceLevel: 0,
      price: 500,
    });
    const hangover = {
      ...emptySessionMealContext(),
      status: "answered" as const,
      situationIds: ["hangover" as const],
    };
    const withCtx = sessionSituationScoreDelta(spicy, hangover);
    expect(withCtx.delta).toBeGreaterThan(0);

    const adventure = item({ tags: ["raw", "adventure"], spiceLevel: 4 });
    const business = {
      ...emptySessionMealContext(),
      status: "answered" as const,
      situationIds: ["business" as const],
    };
    expect(sessionSituationScoreDelta(adventure, business).delta).toBeLessThan(0);

    const base = scoreMenuItem({
      item: spicy,
      preferences: prefs,
      restrictions: [],
      mode: "balanced",
    });
    const sessioned = scoreMenuItem({
      item: spicy,
      preferences: prefs,
      restrictions: [],
      mode: "balanced",
      mealContext: hangover,
    });
    expect(sessioned.score).toBeGreaterThan(base.score);
    expect(prefs).toEqual({ fried: 1 });
    expect(normalizeMealContext(undefined).status).toBe("idle");
  });
});
