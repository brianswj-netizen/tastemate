import { describe, expect, it } from "vitest";
import { AVOID_FOOD_CATALOG } from "@/data/discovery/avoid-foods";
import { listDiscoveryFoodOptions } from "@/data/discovery/mock-questions";
import {
  countRegistryByStatus,
  FOOD_IMAGE_REGISTRY,
  listFoodImageRegistry,
} from "@/data/food-images/registry";
import { FOOD_IMAGE_VERIFICATION_METHOD } from "@/types/food-image";

describe("food image registry", () => {
  it("exposes shared registry with license metadata", () => {
    const all = listFoodImageRegistry();
    expect(all.length).toBeGreaterThanOrEqual(40);
    expect(FOOD_IMAGE_VERIFICATION_METHOD).toMatch(/No paid Vision/);
    const counts = countRegistryByStatus();
    expect(counts.pending_unverified + counts.placeholder).toBe(counts.total);
  });

  it("discovery options reference registry images (no emoji)", () => {
    const foods = listDiscoveryFoodOptions();
    expect(foods).toHaveLength(36);
    for (const f of foods) {
      expect("emoji" in f).toBe(false);
      expect(f.image.source === "placeholder" || f.image.url.startsWith("https://")).toBe(
        true,
      );
      expect(f.image.license.length).toBeGreaterThan(0);
      expect(f.image.source).not.toBe(undefined);
    }
  });

  it("avoid catalog uses registry entries", () => {
    expect(AVOID_FOOD_CATALOG.length).toBeGreaterThanOrEqual(18);
    for (const item of AVOID_FOOD_CATALOG) {
      expect(item.id).toBeTruthy();
      if (item.image.source !== "placeholder") {
        expect(["unsplash", "pexels"]).toContain(item.image.source);
        expect(item.image.url.startsWith("https://")).toBe(true);
      }
    }
  });

  it("mushroom placeholder has no broken http url", () => {
    expect(FOOD_IMAGE_REGISTRY.mushroom.verificationStatus).toBe("placeholder");
    expect(FOOD_IMAGE_REGISTRY.mushroom.url).toBe("");
  });
});
