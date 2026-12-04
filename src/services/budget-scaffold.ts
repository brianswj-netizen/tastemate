import { BUDGET_QUESTIONS } from "@/data/discovery/budget-questions";
import type { PreferenceBalanceRun } from "@/types/discovery";

/**
 * Derive a coarse relative band from budget answers for later country+situation pricing.
 * Does not produce currency amounts.
 */
export function deriveBudgetRelativeBand(
  run: PreferenceBalanceRun,
): "value" | "mid" | "premium" | null {
  if (!run || Object.keys(run.answers).length === 0) return null;

  let valueVotes = 0;
  let premiumVotes = 0;

  for (const q of BUDGET_QUESTIONS) {
    const ans = run.answers[q.id];
    if (!ans || !q.pricingHints) continue;
    if (ans.choice === "prefer_a" && q.pricingHints.bandIfPreferA) {
      if (q.pricingHints.bandIfPreferA === "value") valueVotes += 1;
      if (q.pricingHints.bandIfPreferA === "premium") premiumVotes += 1;
      if (q.pricingHints.bandIfPreferA === "mid") {
        valueVotes += 0.5;
        premiumVotes += 0.5;
      }
    }
    if (ans.choice === "prefer_b" && q.pricingHints.bandIfPreferB) {
      if (q.pricingHints.bandIfPreferB === "value") valueVotes += 1;
      if (q.pricingHints.bandIfPreferB === "premium") premiumVotes += 1;
      if (q.pricingHints.bandIfPreferB === "mid") {
        valueVotes += 0.5;
        premiumVotes += 0.5;
      }
    }
  }

  if (valueVotes === 0 && premiumVotes === 0) return "mid";
  if (premiumVotes - valueVotes >= 1.5) return "premium";
  if (valueVotes - premiumVotes >= 1.5) return "value";
  return "mid";
}
