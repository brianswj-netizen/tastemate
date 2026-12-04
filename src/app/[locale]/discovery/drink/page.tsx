"use client";

import { PreferenceBalanceGame } from "@/components/discovery/preference-balance-game";
import {
  DRINK_QUESTIONS,
  getDrinkQuestionIds,
} from "@/data/discovery/drink-questions";

const DRINK_IDS = getDrinkQuestionIds();

export default function DrinkDiscoveryPage() {
  return (
    <PreferenceBalanceGame
      track="drink"
      catalog={DRINK_QUESTIONS}
      questionIds={DRINK_IDS}
      i18nNamespace="drink"
      allowNonDrinkerSkip
    />
  );
}
