import type {
  LanguageCode,
  LanguageSettings,
  OrderLanguageSetting,
  UserProfile,
} from "@/types";
import { LANGUAGE_CODES } from "@/types";

export const DEFAULT_LANGUAGE_SETTINGS: LanguageSettings = {
  uiLocale: "ko",
  explanationLocale: "ko",
  orderLanguage: "menu",
  voiceNote: "",
};

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  ko: "한국어",
  en: "English",
  ja: "日本語",
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  fr: "Français",
};

export function isLanguageCode(v: string): v is LanguageCode {
  return (LANGUAGE_CODES as readonly string[]).includes(v);
}

export function isUiRoutableLocale(code: LanguageCode): code is "ko" | "en" {
  return code === "ko" || code === "en";
}

export function normalizeLanguageSettings(
  raw: Partial<LanguageSettings> | null | undefined,
): LanguageSettings {
  const ui = raw?.uiLocale && isLanguageCode(raw.uiLocale) ? raw.uiLocale : "ko";
  const explanation =
    raw?.explanationLocale && isLanguageCode(raw.explanationLocale)
      ? raw.explanationLocale
      : ui;
  let orderLanguage: OrderLanguageSetting = "menu";
  if (raw?.orderLanguage === "menu") orderLanguage = "menu";
  else if (raw?.orderLanguage && isLanguageCode(raw.orderLanguage)) {
    orderLanguage = raw.orderLanguage;
  }
  return {
    uiLocale: ui,
    explanationLocale: explanation,
    orderLanguage,
    voiceNote: typeof raw?.voiceNote === "string" ? raw.voiceNote.slice(0, 280) : "",
  };
}

/**
 * Update language fields only — never touches preferences / restrictions / discovery.
 */
export function patchLanguageSettings(
  profile: UserProfile,
  patch: Partial<LanguageSettings>,
): UserProfile {
  const languageSettings = normalizeLanguageSettings({
    ...profile.languageSettings,
    ...patch,
  });
  const uiLocale = isUiRoutableLocale(languageSettings.uiLocale)
    ? languageSettings.uiLocale
    : profile.uiLocale;
  return {
    ...profile,
    languageSettings,
    uiLocale,
  };
}
