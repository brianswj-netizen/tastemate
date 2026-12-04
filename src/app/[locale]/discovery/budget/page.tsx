"use client";

import { PreferenceBalanceGame } from "@/components/discovery/preference-balance-game";
import {
  BUDGET_QUESTIONS,
  getBudgetQuestionIds,
} from "@/data/discovery/budget-questions";

const BUDGET_IDS = getBudgetQuestionIds();

export default function BudgetDiscoveryPage() {
  return (
    <PreferenceBalanceGame
      track="budget"
      catalog={BUDGET_QUESTIONS}
      questionIds={BUDGET_IDS}
      i18nNamespace="budget"
    />
  );
}
