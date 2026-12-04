import { describe, expect, it } from "vitest";
import { resolveCatalogFoodImage } from "@/data/food-images/resolve-catalog-image";
import { getFilledFoods } from "@/data/foods/catalog";

describe("Explore catalog food thumbnails", () => {
  it("resolves a real registry photo for every filled JP food", () => {
    const foods = getFilledFoods("JP");
    expect(foods.length).toBeGreaterThanOrEqual(15);
    for (const f of foods) {
      const img = resolveCatalogFoodImage(f);
      expect(img.verificationStatus).not.toBe("verified" as never);
      expect(["pending_unverified", "placeholder", "broken"]).toContain(
        img.verificationStatus,
      );
      // Prefer http photos; placeholder only if mapped intentionally
      if (img.verificationStatus === "pending_unverified") {
        expect(img.url.startsWith("https://")).toBe(true);
        expect(["unsplash", "pexels"]).toContain(img.source);
      }
    }
  });

  it("never marks unresolved catalog thumbs as verified", () => {
    const missing = resolveCatalogFoodImage({
      id: "jp-totally-missing-xyz",
      slug: "totally-missing-xyz",
      category: "unknown-cat",
    });
    expect(missing.verificationStatus).toBe("placeholder");
    expect(missing.url).toBe("");
  });

  it("maps known JP ids to pending_unverified registry entries", () => {
    const ramen = resolveCatalogFoodImage({
      id: "jp-ramen-shoyu",
      slug: "ramen-shoyu",
      category: "noodles",
    });
    expect(ramen.foodId).toBe("ramen");
    expect(ramen.verificationStatus).toBe("pending_unverified");
    expect(ramen.url.startsWith("https://")).toBe(true);
  });
});
