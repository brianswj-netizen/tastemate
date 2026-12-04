import { z } from "zod";
import type { SessionMealContext } from "@/types/preference-layers";

export const PreferenceScaleSchema = z.number().int().min(-2).max(2);
export type PreferenceScale = z.infer<typeof PreferenceScaleSchema>;

export const PreferenceDimensionSchema = z.enum([
  "spicy",
  "sweet",
  "salty",
  "sour",
  "umami",
  "bitter",
  "fatty",
  "crispy",
  "chewy",
  "soft",
  "raw",
  "fermented",
  "grilled",
  "fried",
  "cilantro",
  "garlic",
  "seafood",
  "meat",
  "vegetarian_lean",
]);
export type PreferenceDimension = z.infer<typeof PreferenceDimensionSchema>;

export type PreferenceMap = Partial<Record<PreferenceDimension, PreferenceScale | null>>;

export type DietaryRestriction = {
  id: string;
  type: "allergy" | "diet" | "religion" | "other";
  label: string;
  ingredientKeys: string[];
};

export type Companion = {
  id: string;
  name: string;
  relation: string;
  preferences: PreferenceMap;
  restrictions: DietaryRestriction[];
};

/** Selectable language codes — only ko/en ship full UI strings for now */
export const LANGUAGE_CODES = ["ko", "en", "ja", "zh-CN", "zh-TW", "fr"] as const;
export type LanguageCode = (typeof LANGUAGE_CODES)[number];

/** Order phrases follow menu source language when "menu" */
export type OrderLanguageSetting = "menu" | LanguageCode;

export type LanguageSettings = {
  /** App chrome locale (ko/en wired; others stub) */
  uiLocale: LanguageCode;
  /** Explanations / food copy preferred language */
  explanationLocale: LanguageCode;
  /** Order phrase language; default menu = match scanned menu */
  orderLanguage: OrderLanguageSetting;
  /** Free-text note for TTS / pronunciation preference */
  voiceNote: string;
};

/** Per-dimension provenance — explicit (Discovery/user) vs inferred (seed/default) */
export type PreferenceProvenance = "explicit" | "inferred";

export type UserProfile = {
  id: string;
  displayName: string;
  /** Routing locale for next-intl (ko/en only) */
  uiLocale: "ko" | "en";
  languageSettings: LanguageSettings;
  preferences: PreferenceMap;
  /** Optional labels; missing keys treated as inferred for seed prefs */
  preferenceProvenance?: Partial<Record<PreferenceDimension, PreferenceProvenance>>;
  restrictions: DietaryRestriction[];
  companions: Companion[];
  onboardingCompleted: boolean;
  demo: boolean;
};

export const RecommendModeSchema = z.enum(["safe", "balanced", "adventure"]);
export type RecommendMode = z.infer<typeof RecommendModeSchema>;

export const InfoDepthSchema = z.enum(["brief", "detailed", "deep"]);
export type InfoDepth = z.infer<typeof InfoDepthSchema>;

export const MenuItemSchema = z.object({
  id: stringId(),
  originalName: z.string(),
  translatedName: z.string(),
  pronunciation: z.string().optional(),
  romanization: z.string().optional(),
  price: z.number().nullable(),
  currency: z.string().nullable(),
  category: z.string().optional(),
  confidence: z.number().min(0).max(1),
  foodId: z.string().nullable().optional(),
  spiceLevel: z.number().int().min(0).max(5).optional(),
  tags: z.array(z.string()).default([]),
  allergenHints: z.array(z.string()).default([]),
  unverified: z.boolean().default(false),
  source: z.enum(["menu", "db", "estimated", "unverified"]).default("menu"),
});

function stringId() {
  return z.string().min(1);
}

export type MenuItem = z.infer<typeof MenuItemSchema>;

export const MenuAnalysisSchema = z.object({
  id: z.string(),
  locale: z.string(),
  restaurantHint: z.string().optional(),
  items: z.array(MenuItemSchema),
  mock: z.boolean(),
  notes: z.array(z.string()).default([]),
});
export type MenuAnalysis = z.infer<typeof MenuAnalysisSchema>;

export type FoodRecord = {
  id: string;
  countryCode: "JP" | "CN" | "FR" | "KR" | "OTHER";
  region?: string;
  slug: string;
  names: { ko: string; en: string; local: string; pronunciation?: string };
  category: string;
  ingredients: string[];
  cookingMethods: string[];
  taste: PreferenceMap;
  spiceLevel: number;
  texture: string[];
  allergenPossible: string[];
  koreanComparison?: string;
  similarIds: string[];
  description: { brief: string; detailed: string; deep: string };
  imageHint?: string;
  filled: boolean;
};

export type ScoredRecommendation = {
  menuItemId: string;
  foodId: string | null;
  score: number;
  band: "great" | "good" | "ok" | "caution" | "avoid";
  reasons: string[];
  warnings: string[];
  group?: {
    average: number;
    minimum: number;
    blockedBy: string[];
  };
};

export type OrderPhrase = {
  itemId: string;
  original: string;
  translation: string;
  pronunciation: string;
  language: string;
};

export type JournalEntry = {
  id: string;
  createdAt: string;
  foodName: string;
  rating?: number;
  note?: string;
  photoDataUrl?: string;
  menuItemId?: string;
  diningSessionId?: string;
};

export type DiningSessionStatus = "active" | "ended";

export type DiningSessionMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  focusedMenuItemId?: string;
};

export type DiningSession = {
  id: string;
  status: DiningSessionStatus;
  restaurantName: string;
  location?: string;
  countryCode: string;
  menuLocale: string;
  createdAt: string;
  updatedAt: string;
  memberCompanionIds: string[];
  scanIds: string[];
  analyses: MenuAnalysis[];
  /** Deduped merged menu items across scans */
  items: MenuItem[];
  orderItemIds: string[];
  /** Qty per selected menu item id (session cart) */
  orderQuantities: Record<string, number>;
  compareItemIds: string[];
  focusedMenuItemId: string | null;
  recommendMode: RecommendMode;
  messages: DiningSessionMessage[];
  enrichmentStage: "fast" | "enriched";
  /** Today’s meal situations — session layer only; does not mutate stable taste */
  mealContext: SessionMealContext;
};

export type ZeroPromptBoard = {
  topPicks: ScoredRecommendation[];
  companionFriendly: ScoredRecommendation[];
  adventurePicks: ScoredRecommendation[];
  avoidOrCaution: ScoredRecommendation[];
};

export type UiFieldKey =
  | "photo"
  | "ingredients"
  | "spice"
  | "taste"
  | "compare"
  | "order"
  | "fit";

export type UserUiPreferences = {
  enabled: boolean;
  fieldPriority: UiFieldKey[];
  quickActionOrder: string[];
  resetAt?: string;
};

export type InteractionPatternCounts = {
  photoOpens: number;
  ingredientViews: number;
  spiceChecks: number;
  compareUses: number;
  orderHelperOpens: number;
  detailOpens: number;
  recommendSelects: number;
};
