import { describe, expect, it } from "vitest";
import { scoreForGroup, scoreMenuItem } from "@/services/recommendation";
import type { Companion, MenuItem } from "@/types";

const baseItem = (over: Partial<MenuItem> = {}): MenuItem => ({
  id: "m1",
  originalName: "唐揚げ",
  translatedName: "가라아게",
  price: 680,
  currency: "JPY",
  confidence: 0.95,
  foodId: "jp-karaage",
  spiceLevel: 0,
  tags: ["fried"],
  allergenHints: ["wheat", "soy"],
  unverified: false,
  source: "menu",
  ...over,
});

describe("recommendation scoring", () => {
  it("hard-fails on allergy match", () => {
    const result = scoreMenuItem({
      item: baseItem({ allergenHints: ["shellfish"], foodId: "jp-sashimi-moriawase" }),
      preferences: { seafood: 2 },
      restrictions: [
        {
          id: "a1",
          type: "allergy",
          label: "Shellfish",
          ingredientKeys: ["shellfish"],
        },
      ],
      mode: "balanced",
    });
    expect(result.score).toBe(0);
    expect(result.band).toBe("avoid");
  });

  it("scores higher when preferences align", () => {
    const liked = scoreMenuItem({
      item: baseItem(),
      preferences: { fried: 2, meat: 2, crispy: 2 },
      restrictions: [],
      mode: "balanced",
    });
    const disliked = scoreMenuItem({
      item: baseItem(),
      preferences: { fried: -2, meat: -2 },
      restrictions: [],
      mode: "balanced",
    });
    expect(liked.score).toBeGreaterThan(disliked.score);
  });

  it("safe mode penalizes raw/adventure more than adventure mode", () => {
    const raw = baseItem({
      id: "raw",
      foodId: "jp-basashi",
      tags: ["raw", "adventure"],
      allergenHints: [],
    });
    const safe = scoreMenuItem({
      item: raw,
      preferences: { raw: 0, meat: 1 },
      restrictions: [],
      mode: "safe",
    });
    const adv = scoreMenuItem({
      item: raw,
      preferences: { raw: 0, meat: 1 },
      restrictions: [],
      mode: "adventure",
    });
    expect(adv.score).toBeGreaterThan(safe.score);
  });

  it("treats unknown preference as skip, not neutral zero weight abuse", () => {
    const withUnknown = scoreMenuItem({
      item: baseItem(),
      preferences: { fried: null, meat: 2 },
      restrictions: [],
      mode: "balanced",
    });
    expect(withUnknown.score).toBeGreaterThan(0);
  });

  it("group score blocks when any companion allergy hits", () => {
    const item = baseItem({
      foodId: "jp-sashimi-moriawase",
      allergenHints: ["shellfish"],
      tags: ["raw", "seafood"],
    });
    const companions: Companion[] = [
      {
        id: "c1",
        name: "Partner",
        relation: "partner",
        preferences: { seafood: 2 },
        restrictions: [
          {
            id: "r",
            type: "allergy",
            label: "Shellfish",
            ingredientKeys: ["shellfish"],
          },
        ],
      },
    ];
    const [result] = scoreForGroup(
      [item],
      { displayName: "Me", preferences: { seafood: 2 }, restrictions: [] },
      companions,
      "balanced",
    );
    expect(result.score).toBe(0);
    expect(result.group?.blockedBy).toContain("Partner");
  });
});
