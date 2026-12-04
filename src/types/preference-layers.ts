/**
 * Preference layers scaffold (Discovery 2.0 Phase C lite).
 * Stable = long-lived taste; Contextual = trip/country; Session = today’s meal.
 * No ML — types + storage keys only for later expansion.
 */

import type { DiscoveryLocaleText } from "@/types/discovery";

/** Documented localStorage keys for the three layers */
export const PREFERENCE_LAYER_STORAGE_KEYS = {
  /** Stable taste: profile prefs + Discovery progress */
  stableProfile: "tm:profile",
  stableDiscovery: "tm:discovery",
  /** Contextual (country/travel) — scaffold only for now */
  contextual: "tm:preference-layers",
  /** Session meal context lives on active dining session */
  sessionDining: "tm:dining",
} as const;

export type PreferenceLayerKind = "stable" | "contextual" | "session";

export const MEAL_SITUATION_IDS = [
  "date",
  "value",
  "gourmet",
  "hangover",
  "business",
  "everyday",
  "special",
  "family",
  "solo",
  "friends",
  "light",
] as const;

export type MealSituationId = (typeof MEAL_SITUATION_IDS)[number];

export type MealSituationDef = {
  id: MealSituationId;
  label: DiscoveryLocaleText;
  /** Soft scoring hints — never overwrite stable prefs */
  scoreHints?: {
    boostTags?: string[];
    boostCategories?: string[];
    penalizeTags?: string[];
    preferLowPrice?: boolean;
    preferMildSpice?: boolean;
    leanSafe?: boolean;
    leanAdventure?: boolean;
  };
};

export type SessionMealContextStatus = "idle" | "answered" | "skipped";

/** Per Dining Session — today’s meal situations */
export type SessionMealContext = {
  version: 1;
  status: SessionMealContextStatus;
  situationIds: MealSituationId[];
  customText: string;
  updatedAt: string | null;
};

/** Contextual layer scaffold (country / travel) — unused in scoring yet */
export type ContextualPrefsScaffold = {
  version: 1;
  countryCode: string | null;
  travelMode: boolean;
  updatedAt: string | null;
};

/** Map of layers for docs / later wiring — not a single blob of taste */
export type PreferenceLayersScaffold = {
  version: 1;
  contextual: ContextualPrefsScaffold;
  /** Session pointer is the active dining id when present */
  activeDiningSessionId: string | null;
};

export function emptySessionMealContext(): SessionMealContext {
  return {
    version: 1,
    status: "idle",
    situationIds: [],
    customText: "",
    updatedAt: null,
  };
}

export function emptyContextualPrefs(): ContextualPrefsScaffold {
  return {
    version: 1,
    countryCode: null,
    travelMode: false,
    updatedAt: null,
  };
}

export function emptyPreferenceLayersScaffold(): PreferenceLayersScaffold {
  return {
    version: 1,
    contextual: emptyContextualPrefs(),
    activeDiningSessionId: null,
  };
}
