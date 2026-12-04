"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DEFAULT_PROFILE, loadProfile, saveProfile } from "@/lib/storage/demo-store";
import type { PreferenceMap } from "@/types";

const SLIDERS: { key: keyof PreferenceMap; labelKey: string }[] = [
  { key: "spicy", labelKey: "spicy" },
  { key: "seafood", labelKey: "seafood" },
  { key: "raw", labelKey: "raw" },
  { key: "fried", labelKey: "fried" },
  { key: "cilantro", labelKey: "cilantro" },
];

export default function OnboardingPage() {
  const t = useTranslations("onboarding");
  const locale = useLocale();
  const router = useRouter();
  const [prefs, setPrefs] = useState<PreferenceMap>(() => loadProfile().preferences);

  const finish = (skip: boolean) => {
    const current = loadProfile();
    const nextPrefs = skip ? DEFAULT_PROFILE.preferences : prefs;
    const provenance = { ...current.preferenceProvenance };
    if (!skip) {
      for (const key of Object.keys(nextPrefs)) {
        provenance[key as keyof typeof provenance] = "explicit";
      }
    }
    const ui = locale === "en" ? "en" : "ko";
    saveProfile({
      ...current,
      preferences: nextPrefs,
      preferenceProvenance: provenance,
      onboardingCompleted: true,
      uiLocale: ui,
      languageSettings: {
        ...current.languageSettings,
        uiLocale: ui,
        explanationLocale: current.languageSettings?.explanationLocale ?? ui,
      },
    });
    router.replace(`/${locale}`);
  };

  return (
    <div className="px-4 pt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--coral)]">
        TasteMate
      </p>
      <h1 className="brand mt-2 text-3xl">{t("title")}</h1>
      <p className="mt-2 text-sm text-[var(--charcoal)]/65">{t("subtitle")}</p>

      <div className="mt-6 space-y-5">
        {SLIDERS.map((s) => (
          <label key={s.key} className="block">
            <div className="mb-1 flex justify-between text-sm font-medium">
              <span>{t(s.labelKey)}</span>
              <span className="text-[var(--charcoal)]/50">{prefs[s.key] ?? 0}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={2}
              step={1}
              value={prefs[s.key] ?? 0}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, [s.key]: Number(e.target.value) }))
              }
              className="w-full accent-[var(--coral)]"
            />
          </label>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-2">
        <Button onClick={() => finish(false)}>{t("continue")}</Button>
        <Button variant="ghost" onClick={() => finish(true)}>
          {t("skip")}
        </Button>
      </div>
    </div>
  );
}
