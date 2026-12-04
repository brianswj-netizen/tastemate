import { describe, expect, it } from "vitest";
import {
  appendAnalysisToSession,
  createDiningSession,
  dedupeMenuItems,
} from "@/services/dining-session";
import { MOCK_IZAKAYA_ANALYSIS } from "@/data/mock-menu-jp";
import type { MenuItem } from "@/types";

describe("dining session", () => {
  it("dedupes by original name keeping higher confidence", () => {
    const a: MenuItem = {
      id: "1",
      originalName: "枝豆",
      translatedName: "에다마메",
      price: 390,
      currency: "JPY",
      confidence: 0.8,
      tags: [],
      allergenHints: [],
      unverified: false,
      source: "menu",
    };
    const b: MenuItem = {
      ...a,
      id: "2",
      confidence: 0.95,
      translatedName: "에다마메 (개선)",
    };
    const merged = dedupeMenuItems([a], [b]);
    expect(merged).toHaveLength(1);
    expect(merged[0].confidence).toBe(0.95);
    expect(merged[0].id).toBe("1");
  });

  it("appends scans without wiping earlier items", () => {
    let session = createDiningSession({ restaurantName: "Test" });
    session = appendAnalysisToSession(session, MOCK_IZAKAYA_ANALYSIS);
    const firstCount = session.items.length;
    const second = {
      ...MOCK_IZAKAYA_ANALYSIS,
      id: "scan-2",
      items: [
        ...MOCK_IZAKAYA_ANALYSIS.items.slice(0, 2),
        {
          id: "extra",
          originalName: "味噌汁",
          translatedName: "미소시루",
          price: 300,
          currency: "JPY",
          confidence: 0.9,
          foodId: "jp-miso-soup",
          tags: [],
          allergenHints: ["soy"],
          unverified: false,
          source: "menu" as const,
        },
      ],
    };
    session = appendAnalysisToSession(session, second);
    expect(session.scanIds).toHaveLength(2);
    expect(session.items.length).toBeGreaterThanOrEqual(firstCount);
    expect(session.items.some((i) => i.originalName === "味噌汁")).toBe(true);
  });
});
