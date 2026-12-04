/** Taste Discovery Step 1 — balance game (local only) */

import type { FoodImageMeta, FoodImageRegistryEntry } from "@/types/food-image";

export const DISCOVERY_CHOICES = [
  "prefer_a",
  "prefer_b",
  "both_like",
  "both_dislike",
  "unsure",
  "skip",
] as const;

export type DiscoveryChoice = (typeof DISCOVERY_CHOICES)[number];

export type DiscoveryLocaleText = { ko: string; en: string };

export type DiscoveryFoodOption = {
  id: string;
  label: DiscoveryLocaleText;
  /** Real food photography (+ license metadata). Never emoji. */
  image: FoodImageMeta | FoodImageRegistryEntry;
  tags?: string[];
};

export type DiscoveryQuestion = {
  id: string;
  prompt: DiscoveryLocaleText;
  optionA: DiscoveryFoodOption;
  optionB: DiscoveryFoodOption;
};

export type DiscoveryAnswer = {
  questionId: string;
  choice: DiscoveryChoice;
  answeredAt: string;
};

export type DiscoveryProgressStatus = "idle" | "in_progress" | "completed";

/** P1-B avoid grid — allergy stays on profile, not here */
export const AVOID_FOOD_STATUSES = ["dislike", "wont_eat", "never_tried"] as const;
export type AvoidFoodStatus = (typeof AVOID_FOOD_STATUSES)[number];

export type AvoidFoodItem = {
  id: string;
  label: DiscoveryLocaleText;
  image: FoodImageMeta | FoodImageRegistryEntry;
  kind: "food" | "ingredient";
  tags?: string[];
};

export type AvoidFoodSelection = {
  itemId: string;
  status: AvoidFoodStatus;
  updatedAt: string;
};

export type AvoidFoodRunStatus = "idle" | "in_progress" | "completed" | "skipped";

export type AvoidFoodProgress = {
  version: 1;
  status: AvoidFoodRunStatus;
  /** Catalog ids shown in this run */
  itemIds: string[];
  selections: Record<string, AvoidFoodSelection>;
  /** Focus index for resume / back within grid */
  cursorIndex: number;
  startedAt: string | null;
  updatedAt: string | null;
  completedAt: string | null;
};

/** Shared A/B balance run (drink / budget / future tracks) */
export type PreferenceBalanceStatus =
  | "idle"
  | "in_progress"
  | "completed"
  | "skipped";

export type PreferenceBalanceRun = {
  version: 1;
  status: PreferenceBalanceStatus;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, DiscoveryAnswer>;
  startedAt: string | null;
  updatedAt: string | null;
  completedAt: string | null;
  /** Drink track: user skipped all as non-drinker */
  nonDrinkerSkip?: boolean;
};

/**
 * Scaffold for absolute pricing later (country FX + situation).
 * Relative band can be derived from answers; currency amounts stay out of P1-C.
 */
export type BudgetPricingScaffold = {
  countryCode: string | null;
  /** e.g. solo_lunch | business_dinner | date_night | travel_street */
  situationKey: string | null;
  relativeBand: "value" | "mid" | "premium" | null;
};

export type DiscoveryProgress = {
  version: 1;
  status: DiscoveryProgressStatus;
  /** Ordered question ids for this run */
  questionIds: string[];
  /** Index of the question currently shown (0-based) */
  currentIndex: number;
  answers: Record<string, DiscoveryAnswer>;
  /** Linked P1-B avoid/dislike grid (same Discovery document) */
  avoid: AvoidFoodProgress;
  /** P1-C drink preference balance */
  drink: PreferenceBalanceRun;
  /** P1-C budget preference balance */
  budget: PreferenceBalanceRun;
  /** Expand later for country + situation pricing */
  budgetScaffold: BudgetPricingScaffold;
  startedAt: string | null;
  updatedAt: string | null;
  completedAt: string | null;
};

export function emptyAvoidFoodProgress(): AvoidFoodProgress {
  return {
    version: 1,
    status: "idle",
    itemIds: [],
    selections: {},
    cursorIndex: 0,
    startedAt: null,
    updatedAt: null,
    completedAt: null,
  };
}

export function emptyPreferenceBalanceRun(): PreferenceBalanceRun {
  return {
    version: 1,
    status: "idle",
    questionIds: [],
    currentIndex: 0,
    answers: {},
    startedAt: null,
    updatedAt: null,
    completedAt: null,
  };
}

export function emptyBudgetScaffold(): BudgetPricingScaffold {
  return {
    countryCode: null,
    situationKey: null,
    relativeBand: null,
  };
}

export function emptyDiscoveryProgress(): DiscoveryProgress {
  return {
    version: 1,
    status: "idle",
    questionIds: [],
    currentIndex: 0,
    answers: {},
    avoid: emptyAvoidFoodProgress(),
    drink: emptyPreferenceBalanceRun(),
    budget: emptyPreferenceBalanceRun(),
    budgetScaffold: emptyBudgetScaffold(),
    startedAt: null,
    updatedAt: null,
    completedAt: null,
  };
}
