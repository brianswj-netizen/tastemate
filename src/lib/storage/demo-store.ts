"use client";

import {
  appendAnalysisToSession,
  createDiningSession,
  endDiningSession,
  ensureOrderQuantities,
  markEnriched,
  setOrderQuantityInSession,
  toggleCompareInSession,
  toggleOrderInSession,
} from "@/services/dining-session";
import {
  applyPatternsToPrefs,
  DEFAULT_UI_PREFS,
  EMPTY_PATTERNS,
} from "@/services/ui-preferences";
import type {
  Companion,
  DiningSession,
  DiningSessionMessage,
  InteractionPatternCounts,
  JournalEntry,
  LanguageSettings,
  MenuAnalysis,
  MenuItem,
  RecommendMode,
  UserProfile,
  UserUiPreferences,
} from "@/types";
import {
  DEFAULT_LANGUAGE_SETTINGS,
  normalizeLanguageSettings,
  patchLanguageSettings,
} from "@/services/language-settings";
import type { DiscoveryProgress } from "@/types/discovery";
import { emptyDiscoveryProgress } from "@/types/discovery";
import {
  emptyPreferenceLayersScaffold,
  PREFERENCE_LAYER_STORAGE_KEYS,
  type PreferenceLayersScaffold,
  type SessionMealContext,
} from "@/types/preference-layers";
import {
  applyMealContextToSession,
  ensureSessionMealContext,
} from "@/services/session-situations";
import { uid } from "@/lib/utils";

const KEYS = {
  profile: PREFERENCE_LAYER_STORAGE_KEYS.stableProfile,
  journal: "tm:journal",
  dining: PREFERENCE_LAYER_STORAGE_KEYS.sessionDining,
  diningHistory: "tm:dining-history",
  uiPrefs: "tm:ui-prefs",
  uiPatterns: "tm:ui-patterns",
  discovery: PREFERENCE_LAYER_STORAGE_KEYS.stableDiscovery,
  preferenceLayers: PREFERENCE_LAYER_STORAGE_KEYS.contextual,
} as const;

export const DEFAULT_PROFILE: UserProfile = {
  id: "demo-user",
  displayName: "여행자",
  uiLocale: "ko",
  languageSettings: { ...DEFAULT_LANGUAGE_SETTINGS },
  preferences: {
    spicy: 1,
    seafood: 1,
    fried: 1,
    raw: 0,
    garlic: 1,
    cilantro: -2,
    meat: 1,
    vegetarian_lean: 0,
    fermented: 0,
  },
  /** Seed demo prefs are inferred until Discovery marks explicit */
  preferenceProvenance: {
    spicy: "inferred",
    seafood: "inferred",
    fried: "inferred",
    raw: "inferred",
    garlic: "inferred",
    cilantro: "inferred",
    meat: "inferred",
    vegetarian_lean: "inferred",
    fermented: "inferred",
  },
  restrictions: [],
  companions: [
    {
      id: "comp-partner",
      name: "동행",
      relation: "partner",
      preferences: {
        spicy: -1,
        seafood: 1,
        raw: -1,
        cilantro: -2,
        fried: 0,
        soft: 1,
      },
      restrictions: [
        {
          id: "r1",
          type: "allergy",
          label: "Shellfish",
          ingredientKeys: ["shellfish", "shrimp", "crab"],
        },
      ],
    },
  ],
  onboardingCompleted: false,
  demo: true,
};

/** Migrate older profiles without wiping taste / companions / restrictions */
export function normalizeProfile(raw: Partial<UserProfile> | null | undefined): UserProfile {
  const base = { ...DEFAULT_PROFILE };
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    id: raw.id ?? base.id,
    displayName: raw.displayName ?? base.displayName,
    preferences: { ...base.preferences, ...(raw.preferences ?? {}) },
    preferenceProvenance: {
      ...base.preferenceProvenance,
      ...(raw.preferenceProvenance ?? {}),
    },
    restrictions: raw.restrictions ?? base.restrictions,
    companions: raw.companions ?? base.companions,
    languageSettings: normalizeLanguageSettings(
      (raw as UserProfile).languageSettings ?? {
        uiLocale: raw.uiLocale ?? "ko",
      },
    ),
    uiLocale: raw.uiLocale === "en" ? "en" : "ko",
    onboardingCompleted: Boolean(raw.onboardingCompleted),
    demo: raw.demo ?? true,
  };
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadProfile(): UserProfile {
  const raw = readJson<Partial<UserProfile>>(KEYS.profile, DEFAULT_PROFILE);
  return normalizeProfile(raw);
}

export function saveProfile(profile: UserProfile) {
  writeJson(KEYS.profile, normalizeProfile(profile));
}

/** Language-only write — preferences / discovery keys untouched */
export function saveLanguageSettings(patch: Partial<LanguageSettings>): UserProfile {
  const next = patchLanguageSettings(loadProfile(), patch);
  saveProfile(next);
  return next;
}

export function loadJournal(): JournalEntry[] {
  return readJson<JournalEntry[]>(KEYS.journal, []);
}

export function saveJournal(entries: JournalEntry[]) {
  writeJson(KEYS.journal, entries);
}

export function addJournalEntry(
  partial: Omit<JournalEntry, "id" | "createdAt">,
): JournalEntry[] {
  const entry: JournalEntry = {
    ...partial,
    id: uid("journal"),
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...loadJournal()];
  saveJournal(next);
  return next;
}

function normalizeDiningSession(session: DiningSession): DiningSession {
  return ensureOrderQuantities(ensureSessionMealContext(session));
}

export function loadActiveDiningSession(): DiningSession | null {
  const raw = readJson<DiningSession | null>(KEYS.dining, null);
  if (!raw) return null;
  return normalizeDiningSession(raw);
}

export function saveActiveDiningSession(session: DiningSession | null) {
  writeJson(KEYS.dining, session ? normalizeDiningSession(session) : null);
  if (session) {
    const layers = loadPreferenceLayersScaffold();
    writeJson(KEYS.preferenceLayers, {
      ...layers,
      activeDiningSessionId: session.status === "active" ? session.id : null,
    } satisfies PreferenceLayersScaffold);
  }
}

export function loadPreferenceLayersScaffold(): PreferenceLayersScaffold {
  return readJson(KEYS.preferenceLayers, emptyPreferenceLayersScaffold());
}

export function savePreferenceLayersScaffold(layers: PreferenceLayersScaffold) {
  writeJson(KEYS.preferenceLayers, layers);
}

export function saveSessionMealContext(mealContext: SessionMealContext): DiningSession | null {
  return updateActiveSession((s) => applyMealContextToSession(s, mealContext));
}

export function loadDiningHistory(): DiningSession[] {
  return readJson<DiningSession[]>(KEYS.diningHistory, []);
}

export function startOrGetDiningSession(opts?: {
  forceNew?: boolean;
  restaurantName?: string;
  companionIds?: string[];
}): DiningSession {
  const existing = loadActiveDiningSession();
  if (existing && existing.status === "active" && !opts?.forceNew) {
    return existing;
  }
  if (existing && opts?.forceNew) {
    const ended = endDiningSession(existing);
    writeJson(KEYS.diningHistory, [ended, ...loadDiningHistory()].slice(0, 20));
  }
  const profile = loadProfile();
  const session = createDiningSession({
    restaurantName: opts?.restaurantName,
    memberCompanionIds:
      opts?.companionIds ?? profile.companions.slice(0, 1).map((c) => c.id),
  });
  saveActiveDiningSession(session);
  return session;
}

export function ingestAnalysis(analysis: MenuAnalysis): DiningSession {
  const session = startOrGetDiningSession({
    restaurantName: analysis.restaurantHint,
  });
  const next = appendAnalysisToSession(session, analysis);
  saveActiveDiningSession(next);
  return next;
}

export function enrichActiveSession(): DiningSession | null {
  const session = loadActiveDiningSession();
  if (!session) return null;
  const next = markEnriched(session);
  saveActiveDiningSession(next);
  return next;
}

export function endActiveDiningSession(): DiningSession | null {
  const session = loadActiveDiningSession();
  if (!session) return null;
  const ended = endDiningSession(session);
  writeJson(KEYS.diningHistory, [ended, ...loadDiningHistory()].slice(0, 20));
  saveActiveDiningSession(null);
  return ended;
}

export function updateActiveSession(mutator: (s: DiningSession) => DiningSession) {
  const session = loadActiveDiningSession();
  if (!session) return null;
  const next = mutator(session);
  saveActiveDiningSession(next);
  return next;
}

export function toggleOrderItem(itemId: string) {
  return updateActiveSession((s) => toggleOrderInSession(s, itemId));
}

export function setOrderItemQuantity(itemId: string, qty: number) {
  return updateActiveSession((s) => setOrderQuantityInSession(s, itemId, qty));
}

export function toggleCompareItem(itemId: string) {
  return updateActiveSession((s) => toggleCompareInSession(s, itemId));
}

export function setSessionRecommendMode(mode: RecommendMode) {
  return updateActiveSession((s) => ({
    ...s,
    recommendMode: mode,
    updatedAt: new Date().toISOString(),
  }));
}

export function setFocusedItem(itemId: string | null) {
  return updateActiveSession((s) => ({
    ...s,
    focusedMenuItemId: itemId,
    updatedAt: new Date().toISOString(),
  }));
}

export function appendSessionMessage(
  message: Omit<DiningSessionMessage, "id" | "createdAt">,
) {
  return updateActiveSession((s) => ({
    ...s,
    messages: [
      ...s.messages,
      { ...message, id: uid("msg"), createdAt: new Date().toISOString() },
    ],
    updatedAt: new Date().toISOString(),
  }));
}

export function getOrderItems(session?: DiningSession | null): MenuItem[] {
  const s = session ?? loadActiveDiningSession();
  if (!s) return [];
  return s.items.filter((i) => s.orderItemIds.includes(i.id));
}

export function upsertCompanion(companion: Companion) {
  const p = loadProfile();
  const idx = p.companions.findIndex((c) => c.id === companion.id);
  const companions = [...p.companions];
  if (idx >= 0) companions[idx] = companion;
  else companions.push(companion);
  saveProfile({ ...p, companions });
}

export function loadUiPreferences(): UserUiPreferences {
  return readJson(KEYS.uiPrefs, DEFAULT_UI_PREFS);
}

export function saveUiPreferences(prefs: UserUiPreferences) {
  writeJson(KEYS.uiPrefs, prefs);
}

export function loadInteractionPatterns(): InteractionPatternCounts {
  return readJson(KEYS.uiPatterns, EMPTY_PATTERNS);
}

export function bumpInteraction(
  key: keyof InteractionPatternCounts,
  by = 1,
): InteractionPatternCounts {
  const current = loadInteractionPatterns();
  const next = { ...current, [key]: current[key] + by };
  writeJson(KEYS.uiPatterns, next);
  const prefs = loadUiPreferences();
  if (prefs.enabled) {
    saveUiPreferences(applyPatternsToPrefs(prefs, next));
  }
  return next;
}

export function resetUiLearning() {
  writeJson(KEYS.uiPatterns, EMPTY_PATTERNS);
  saveUiPreferences({
    ...DEFAULT_UI_PREFS,
    resetAt: new Date().toISOString(),
  });
}

export function loadDiscoveryProgress(): DiscoveryProgress {
  const empty = emptyDiscoveryProgress();
  const raw = readJson<DiscoveryProgress>(KEYS.discovery, empty);
  // Migrate older Discovery documents missing linked tracks
  return {
    ...empty,
    ...raw,
    avoid: raw.avoid ?? empty.avoid,
    drink: raw.drink ?? empty.drink,
    budget: raw.budget ?? empty.budget,
    budgetScaffold: raw.budgetScaffold ?? empty.budgetScaffold,
  };
}

export function saveDiscoveryProgress(progress: DiscoveryProgress) {
  writeJson(KEYS.discovery, progress);
}

export function clearDiscoveryProgress() {
  writeJson(KEYS.discovery, emptyDiscoveryProgress());
}

export function resetAllDemoData() {
  writeJson(KEYS.profile, DEFAULT_PROFILE);
  writeJson(KEYS.journal, []);
  writeJson(KEYS.dining, null);
  writeJson(KEYS.diningHistory, []);
  writeJson(KEYS.preferenceLayers, emptyPreferenceLayersScaffold());
  clearDiscoveryProgress();
  resetUiLearning();
}
