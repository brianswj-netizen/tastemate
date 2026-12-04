import { describe, expect, it } from "vitest";
import { DEFAULT_PROFILE, normalizeProfile } from "@/lib/storage/demo-store";
import {
  DEFAULT_LANGUAGE_SETTINGS,
  isUiRoutableLocale,
  normalizeLanguageSettings,
  patchLanguageSettings,
} from "@/services/language-settings";
import { buildTasteHubRows, trackStatus } from "@/services/taste-profile-status";
import { emptyDiscoveryProgress } from "@/types/discovery";
import { createDiningSession } from "@/services/dining-session";

describe("P3 lite language settings", () => {
  it("defaults order language to menu", () => {
    expect(DEFAULT_LANGUAGE_SETTINGS.orderLanguage).toBe("menu");
    expect(normalizeLanguageSettings({}).orderLanguage).toBe("menu");
  });

  it("patches language without touching preferences", () => {
    const prefs = { ...DEFAULT_PROFILE.preferences };
    const next = patchLanguageSettings(DEFAULT_PROFILE, {
      uiLocale: "ja",
      explanationLocale: "en",
      orderLanguage: "ja",
      voiceNote: "slow",
    });
    expect(next.languageSettings.uiLocale).toBe("ja");
    expect(next.languageSettings.explanationLocale).toBe("en");
    expect(next.languageSettings.orderLanguage).toBe("ja");
    expect(next.languageSettings.voiceNote).toBe("slow");
    expect(next.preferences).toEqual(prefs);
    expect(next.companions).toEqual(DEFAULT_PROFILE.companions);
    // stub UI keeps routable uiLocale
    expect(next.uiLocale).toBe("ko");
    expect(isUiRoutableLocale("ja")).toBe(false);
    expect(isUiRoutableLocale("en")).toBe(true);
  });

  it("migrates legacy profile JSON without wiping taste", () => {
    const legacy = {
      id: "demo-user",
      displayName: "여행자",
      uiLocale: "en" as const,
      preferences: { spicy: 2, cilantro: -2 },
      restrictions: [],
      companions: DEFAULT_PROFILE.companions,
      onboardingCompleted: true,
      demo: true,
    };
    const normalized = normalizeProfile(legacy);
    expect(normalized.preferences.spicy).toBe(2);
    expect(normalized.languageSettings.uiLocale).toBe("en");
    expect(normalized.languageSettings.orderLanguage).toBe("menu");
    expect(normalized.companions).toHaveLength(1);
  });
});

describe("P3 lite taste profile hub", () => {
  it("builds hub rows with explicit/inferred provenance", () => {
    const discovery = emptyDiscoveryProgress();
    discovery.status = "in_progress";
    discovery.answers = {
      q1: { questionId: "q1", choice: "prefer_a", answeredAt: new Date().toISOString() },
    };
    discovery.questionIds = ["q1"];
    const session = createDiningSession();
    const rows = buildTasteHubRows("ko", DEFAULT_PROFILE, discovery, session);
    expect(rows.find((r) => r.id === "food")?.provenance).toBe("explicit");
    expect(rows.find((r) => r.id === "allergies")?.provenance).toBe("explicit");
    expect(rows.find((r) => r.id === "allergies")?.status).toBe("done");
    expect(rows.find((r) => r.id === "companions")?.status).toBe("done");
    expect(rows.find((r) => r.id === "language")?.detail).toBe("ko");
    expect(trackStatus("skipped")).toBe("skipped");
  });
});
