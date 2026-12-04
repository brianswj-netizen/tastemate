import { describe, expect, it } from "vitest";
import {
  deriveFieldPriority,
  EMPTY_PATTERNS,
} from "@/services/ui-preferences";

describe("ui preference rules", () => {
  it("prioritizes spice field when spice checks dominate", () => {
    const priority = deriveFieldPriority({
      ...EMPTY_PATTERNS,
      spiceChecks: 12,
      photoOpens: 1,
    });
    expect(priority[0]).toBe("spice");
  });
});
