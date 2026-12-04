import { describe, expect, it } from "vitest";
import {
  DESIGN_FONTS,
  DESIGN_TOKENS,
  DESIGN_TOKEN_SWATCHES,
} from "@/styles/design-tokens";

describe("Higashi-inspired design tokens", () => {
  it("locks canonical palette hexes", () => {
    expect(DESIGN_TOKENS.sunsetOrange).toBe("#F47D32");
    expect(DESIGN_TOKENS.cobalt).toBe("#2447C6");
    expect(DESIGN_TOKENS.landscapeGreen).toBe("#238C70");
    expect(DESIGN_TOKENS.dustyPink).toBe("#D9A2B5");
    expect(DESIGN_TOKENS.warmCream).toBe("#FFF6E8");
    expect(DESIGN_TOKENS.charcoal).toBe("#222222");
  });

  it("credits swatches match canonical tokens (no Hockney / old coral)", () => {
    expect(DESIGN_TOKEN_SWATCHES).toHaveLength(6);
    const hexes = DESIGN_TOKEN_SWATCHES.map((s) => s.hex);
    expect(hexes).toContain("#F47D32");
    expect(hexes).toContain("#2447C6");
    expect(hexes).not.toContain("#FF6B57");
  });

  it("documents display/body fonts", () => {
    expect(DESIGN_FONTS.display).toBe("DM Serif Display");
    expect(DESIGN_FONTS.body).toBe("Pretendard");
  });
});
