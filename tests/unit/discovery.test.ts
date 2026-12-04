import { describe, expect, it } from "vitest";
import {
  DISCOVERY_MOCK_QUESTIONS,
  getSignupDiscoveryQuestionIds,
  listDiscoveryFoodOptions,
} from "@/data/discovery/mock-questions";
import {
  canResumeDiscovery,
  discoveryAnsweredCount,
  goBackDiscovery,
  recordDiscoveryAnswer,
  startDiscoveryRun,
} from "@/services/discovery";

describe("discovery step 1", () => {
  it("has 15–20 mock questions and signup run uses 15", () => {
    expect(DISCOVERY_MOCK_QUESTIONS.length).toBeGreaterThanOrEqual(15);
    expect(DISCOVERY_MOCK_QUESTIONS.length).toBeLessThanOrEqual(20);
    const ids = getSignupDiscoveryQuestionIds();
    expect(ids).toHaveLength(15);
  });

  it("every food option has licensed photo metadata (no emoji)", () => {
    const foods = listDiscoveryFoodOptions();
    expect(foods).toHaveLength(36);
    for (const f of foods) {
      expect(["unsplash", "pexels", "placeholder"]).toContain(f.image.source);
      expect(f.image.license.length).toBeGreaterThan(0);
      if (f.image.source !== "placeholder") {
        expect(f.image.url).toMatch(/^https:\/\//);
      }
      expect("emoji" in f).toBe(false);
    }
  });

  it("starts a run and records answers advancing index", () => {
    const run = startDiscoveryRun(["dq-01", "dq-02", "dq-03"], "2026-01-01T00:00:00.000Z");
    expect(run.status).toBe("in_progress");
    expect(run.currentIndex).toBe(0);

    const after1 = recordDiscoveryAnswer(
      run,
      "dq-01",
      "prefer_a",
      "2026-01-01T00:00:01.000Z",
    );
    expect(after1.answers["dq-01"]?.choice).toBe("prefer_a");
    expect(after1.currentIndex).toBe(1);
    expect(discoveryAnsweredCount(after1)).toBe(1);
    expect(canResumeDiscovery(after1)).toBe(true);

    const after2 = recordDiscoveryAnswer(after1, "dq-02", "both_like");
    expect(after2.currentIndex).toBe(2);

    const after3 = recordDiscoveryAnswer(after2, "dq-03", "skip");
    expect(after3.status).toBe("completed");
    expect(after3.completedAt).toBeTruthy();
    expect(canResumeDiscovery(after3)).toBe(false);
  });

  it("supports back then edit overwrite", () => {
    let run = startDiscoveryRun(["dq-01", "dq-02"]);
    run = recordDiscoveryAnswer(run, "dq-01", "prefer_a");
    run = recordDiscoveryAnswer(run, "dq-02", "prefer_b");
    expect(run.status).toBe("completed");

    run = goBackDiscovery(run);
    expect(run.currentIndex).toBe(0);
    expect(run.status).toBe("in_progress");

    run = recordDiscoveryAnswer(run, "dq-01", "both_dislike");
    expect(run.answers["dq-01"]?.choice).toBe("both_dislike");
    // after edit, jumps to first unanswered (dq-02 still answered → completes)
    expect(run.status).toBe("completed");
  });

  it("accepts all six choice values", () => {
    const choices = [
      "prefer_a",
      "prefer_b",
      "both_like",
      "both_dislike",
      "unsure",
      "skip",
    ] as const;
    let run = startDiscoveryRun(getSignupDiscoveryQuestionIds().slice(0, 6));
    choices.forEach((choice, i) => {
      const qid = run.questionIds[i];
      run = recordDiscoveryAnswer(run, qid, choice);
      expect(run.answers[qid]?.choice).toBe(choice);
    });
    expect(run.status).toBe("completed");
  });
});
