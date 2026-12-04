import type {
  InteractionPatternCounts,
  UiFieldKey,
  UserUiPreferences,
} from "@/types";

export const DEFAULT_UI_PREFS: UserUiPreferences = {
  enabled: true,
  fieldPriority: ["fit", "photo", "ingredients", "spice", "taste", "order", "compare"],
  quickActionOrder: [
    "what",
    "photo",
    "ingredients",
    "taste",
    "spice",
    "korean",
    "fit_me",
    "fit_group",
    "compare",
    "order",
    "deep",
  ],
};

export const EMPTY_PATTERNS: InteractionPatternCounts = {
  photoOpens: 0,
  ingredientViews: 0,
  spiceChecks: 0,
  compareUses: 0,
  orderHelperOpens: 0,
  detailOpens: 0,
  recommendSelects: 0,
};

/** Rule-based: bump fields the user interacts with most */
export function deriveFieldPriority(
  patterns: InteractionPatternCounts,
  base: UiFieldKey[] = DEFAULT_UI_PREFS.fieldPriority,
): UiFieldKey[] {
  const weights: Record<UiFieldKey, number> = {
    photo: patterns.photoOpens,
    ingredients: patterns.ingredientViews,
    spice: patterns.spiceChecks,
    taste: patterns.detailOpens,
    compare: patterns.compareUses,
    order: patterns.orderHelperOpens,
    fit: patterns.recommendSelects + 1,
  };
  return [...base].sort((a, b) => (weights[b] ?? 0) - (weights[a] ?? 0));
}

export function deriveQuickActionOrder(
  patterns: InteractionPatternCounts,
  base: string[] = DEFAULT_UI_PREFS.quickActionOrder,
): string[] {
  const bump: Record<string, number> = {
    photo: patterns.photoOpens,
    ingredients: patterns.ingredientViews,
    spice: patterns.spiceChecks,
    compare: patterns.compareUses,
    order: patterns.orderHelperOpens,
    deep: patterns.detailOpens,
    fit_me: patterns.recommendSelects,
  };
  return [...base].sort((a, b) => (bump[b] ?? 0) - (bump[a] ?? 0));
}

export function applyPatternsToPrefs(
  prefs: UserUiPreferences,
  patterns: InteractionPatternCounts,
): UserUiPreferences {
  if (!prefs.enabled) return prefs;
  return {
    ...prefs,
    fieldPriority: deriveFieldPriority(patterns, prefs.fieldPriority),
    quickActionOrder: deriveQuickActionOrder(patterns, prefs.quickActionOrder),
  };
}
