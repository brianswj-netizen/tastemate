"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { saveLanguageSettings } from "@/lib/storage/demo-store";
import {
  isUiRoutableLocale,
  LANGUAGE_LABELS,
} from "@/services/language-settings";
import type { LanguageCode, LanguageSettings, OrderLanguageSetting } from "@/types";
import { LANGUAGE_CODES } from "@/types";

type Props = {
  settings: LanguageSettings;
  pathSuffix?: string;
  onChange: (next: LanguageSettings) => void;
};

export function LanguageSettingsPanel({
  settings,
  pathSuffix = "/my",
  onChange,
}: Props) {
  const t = useTranslations("language");
  const router = useRouter();

  const persist = (patch: Partial<LanguageSettings>) => {
    const next = saveLanguageSettings(patch);
    onChange(next.languageSettings);
    return next;
  };

  const onUiLocale = (code: LanguageCode) => {
    const next = persist({ uiLocale: code });
    if (isUiRoutableLocale(code)) {
      router.push(`/${code}${pathSuffix}`);
    } else {
      // Stub locales: keep current route; preference still saved
      void next;
    }
  };

  return (
    <div id="language" className="space-y-3">
      <div>
        <p className="text-xs font-medium text-[var(--charcoal)]/55">{t("ui")}</p>
        <p className="mt-0.5 text-[11px] text-[var(--charcoal)]/45">{t("uiHint")}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {LANGUAGE_CODES.map((code) => {
            const wired = isUiRoutableLocale(code);
            const active = settings.uiLocale === code;
            return (
              <Button
                key={code}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                className="min-h-8"
                onClick={() => onUiLocale(code)}
              >
                {LANGUAGE_LABELS[code]}
                {!wired ? (
                  <span className="ml-1 text-[10px] opacity-70">{t("stub")}</span>
                ) : null}
              </Button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-[var(--charcoal)]/55">{t("explanation")}</p>
        <p className="mt-0.5 text-[11px] text-[var(--charcoal)]/45">{t("explanationHint")}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {LANGUAGE_CODES.map((code) => (
            <Button
              key={code}
              type="button"
              size="sm"
              variant={settings.explanationLocale === code ? "default" : "outline"}
              className="min-h-8"
              onClick={() => persist({ explanationLocale: code })}
            >
              {LANGUAGE_LABELS[code]}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-[var(--charcoal)]/55">{t("order")}</p>
        <p className="mt-0.5 text-[11px] text-[var(--charcoal)]/45">{t("orderHint")}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(["menu", ...LANGUAGE_CODES] as OrderLanguageSetting[]).map((code) => (
            <Button
              key={code}
              type="button"
              size="sm"
              variant={settings.orderLanguage === code ? "default" : "outline"}
              className="min-h-8"
              onClick={() => persist({ orderLanguage: code })}
            >
              {code === "menu" ? t("orderMenu") : LANGUAGE_LABELS[code]}
            </Button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="text-xs font-medium text-[var(--charcoal)]/55">{t("voice")}</span>
        <p className="mt-0.5 text-[11px] text-[var(--charcoal)]/45">{t("voiceHint")}</p>
        <textarea
          className="mt-2 w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm outline-none focus:border-[var(--sunset)]"
          rows={2}
          maxLength={280}
          placeholder={t("voicePlaceholder")}
          value={settings.voiceNote}
          onChange={(e) => persist({ voiceNote: e.target.value })}
        />
      </label>
    </div>
  );
}
