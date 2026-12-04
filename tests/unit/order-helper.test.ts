import { describe, expect, it } from "vitest";
import {
  createDiningSession,
  ensureOrderQuantities,
  getOrderQuantity,
  setOrderQuantityInSession,
  toggleOrderInSession,
} from "@/services/dining-session";
import { orderTranslationService } from "@/services/order-translation";
import type { MenuItem } from "@/types";

const item = (over: Partial<MenuItem> = {}): MenuItem => ({
  id: "m-karaage",
  originalName: "唐揚げ",
  translatedName: "가라아게",
  price: 680,
  currency: "JPY",
  confidence: 0.9,
  foodId: "jp-karaage",
  tags: ["fried"],
  allergenHints: [],
  unverified: false,
  source: "menu",
  ...over,
});

describe("Order helper MenuSelector qty + phrases", () => {
  it("toggles selection and tracks quantity without losing session fields", () => {
    let session = createDiningSession({ restaurantName: "Test" });
    session = { ...session, items: [item(), item({ id: "m2", originalName: "枝豆", foodId: "jp-edamame" })] };
    expect(session.orderQuantities).toEqual({});

    session = toggleOrderInSession(session, "m-karaage");
    expect(session.orderItemIds).toContain("m-karaage");
    expect(getOrderQuantity(session, "m-karaage")).toBe(1);

    session = setOrderQuantityInSession(session, "m-karaage", 3);
    expect(getOrderQuantity(session, "m-karaage")).toBe(3);

    session = setOrderQuantityInSession(session, "m-karaage", 0);
    expect(session.orderItemIds).not.toContain("m-karaage");
    expect(getOrderQuantity(session, "m-karaage")).toBe(0);
  });

  it("migrates legacy sessions missing orderQuantities", () => {
    const legacy = createDiningSession();
    const raw = {
      ...legacy,
      orderItemIds: ["m1"],
      orderQuantities: undefined as unknown as Record<string, number>,
    };
    const fixed = ensureOrderQuantities(raw);
    expect(fixed.orderQuantities.m1).toBe(1);
  });

  it("phrases include qty and full order joins quantities", () => {
    const a = item();
    const b = item({
      id: "m-eda",
      originalName: "枝豆",
      translatedName: "에다마메",
      foodId: "jp-edamame",
    });
    const phrases = orderTranslationService.phrasesForOrder([a, b], "ko", {
      [a.id]: 2,
      [b.id]: 1,
    });
    expect(phrases[0].original).toContain("2つ");
    expect(phrases[0].translation).toContain("×2");
    expect(phrases[1].original).not.toContain("2つ");

    const full = orderTranslationService.fullOrderPhrase([a, b], "ko", {
      [a.id]: 2,
      [b.id]: 1,
    });
    expect(full.original).toContain("唐揚げを2つ");
    expect(full.original).toContain("枝豆");
    expect(full.translation).toContain("가라아게×2");
  });
});
