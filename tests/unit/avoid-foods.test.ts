import { describe, expect, it } from "vitest";
import { AVOID_FOOD_CATALOG } from "@/data/discovery/avoid-foods";
import {
  avoidSelectedCount,
  canResumeAvoid,
  completeAvoidRun,
  cycleAvoidStatus,
  skipAvoidRun,
  startAvoidRun,
} from "@/services/avoid-foods";
import { emptyDiscoveryProgress } from "@/types/discovery";

describe("avoid foods P1-B", () => {
  it("catalog has ~20 licensed photos or placeholders", () => {
    expect(AVOID_FOOD_CATALOG.length).toBeGreaterThanOrEqual(18);
    expect(AVOID_FOOD_CATALOG.length).toBeLessThanOrEqual(24);
    for (const item of AVOID_FOOD_CATALOG) {
      expect(["unsplash", "pexels", "placeholder"]).toContain(item.image.source);
      expect(item.image.license.length).toBeGreaterThan(0);
      expect("emoji" in item).toBe(false);
    }
  });

  it("cycles status and persists selections on discovery progress", () => {
    let p = startAvoidRun(emptyDiscoveryProgress());
    expect(p.avoid.status).toBe("in_progress");
    expect(p.avoid.itemIds.length).toBe(AVOID_FOOD_CATALOG.length);

    const id = p.avoid.itemIds[0];
    p = cycleAvoidStatus(p, id, "t1");
    expect(p.avoid.selections[id]?.status).toBe("dislike");
    p = cycleAvoidStatus(p, id, "t2");
    expect(p.avoid.selections[id]?.status).toBe("wont_eat");
    p = cycleAvoidStatus(p, id, "t3");
    expect(p.avoid.selections[id]?.status).toBe("never_tried");
    p = cycleAvoidStatus(p, id, "t4");
    expect(p.avoid.selections[id]).toBeUndefined();
    expect(avoidSelectedCount(p.avoid)).toBe(0);

    p = cycleAvoidStatus(p, id, "t5");
    expect(canResumeAvoid(p.avoid)).toBe(true);
    p = completeAvoidRun(p);
    expect(p.avoid.status).toBe("completed");
  });

  it("skip marks avoid skipped without clearing balance answers", () => {
    let p = emptyDiscoveryProgress();
    p = {
      ...p,
      status: "completed",
      questionIds: ["dq-01"],
      answers: {
        "dq-01": { questionId: "dq-01", choice: "prefer_a", answeredAt: "t0" },
      },
    };
    p = startAvoidRun(p);
    p = cycleAvoidStatus(p, p.avoid.itemIds[0]);
    p = skipAvoidRun(p);
    expect(p.avoid.status).toBe("skipped");
    expect(p.answers["dq-01"]?.choice).toBe("prefer_a");
  });
});
