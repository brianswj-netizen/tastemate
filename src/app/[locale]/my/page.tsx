"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArtDesignCredits } from "@/components/settings/art-design-credits";
import { LanguageSettingsPanel } from "@/components/settings/language-settings-panel";
import { TasteProfileHub } from "@/components/my/taste-profile-hub";
import {
  loadActiveDiningSession,
  loadDiscoveryProgress,
  loadInteractionPatterns,
  loadProfile,
  loadUiPreferences,
  resetAllDemoData,
  resetUiLearning,
  saveDiscoveryProgress,
  saveUiPreferences,
} from "@/lib/storage/demo-store";
import { hasSupabaseConfig } from "@/lib/env";
import {
  avoidSelectedCount,
  canResumeAvoid,
} from "@/services/avoid-foods";
import {
  canResumeDiscovery,
  discoveryAnsweredCount,
  discoveryTotalCount,
  startDiscoveryRun,
} from "@/services/discovery";
import {
  canResumePreferenceRun,
  preferenceAnsweredCount,
} from "@/services/preference-balance";
import { buildTasteHubRows } from "@/services/taste-profile-status";
import { labelForSituation } from "@/data/session/meal-situations";
import { normalizeMealContext } from "@/services/session-situations";
import { getAvoidFoodById } from "@/data/discovery/avoid-foods";
import type {
  DiningSession,
  InteractionPatternCounts,
  LanguageSettings,
  UserProfile,
  UserUiPreferences,
} from "@/types";
import type { DiscoveryProgress } from "@/types/discovery";

export default function MyPage() {
  const t = useTranslations("my");
  const locale = useLocale();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<DiningSession | null>(null);
  const [uiPrefs, setUiPrefs] = useState<UserUiPreferences | null>(null);
  const [patterns, setPatterns] = useState<InteractionPatternCounts | null>(null);
  const [discovery, setDiscovery] = useState<DiscoveryProgress | null>(null);
  const [mode, setMode] = useState<"mock" | "openai">("mock");

  useEffect(() => {
    setProfile(loadProfile());
    setSession(loadActiveDiningSession());
    setUiPrefs(loadUiPreferences());
    setPatterns(loadInteractionPatterns());
    setDiscovery(loadDiscoveryProgress());
    void fetch("/api/menu/analyze")
      .then((r) => r.json())
      .then((d: { provider?: "mock" | "openai" }) => {
        if (d.provider) setMode(d.provider);
      })
      .catch(() => undefined);
  }, []);

  const discoveryResumable = discovery ? canResumeDiscovery(discovery) : false;
  const discoveryDone = discovery?.status === "completed";
  const discoveryAnswered = discovery ? discoveryAnsweredCount(discovery) : 0;
  const discoveryTotal = discovery ? discoveryTotalCount(discovery) : 0;
  const avoid = discovery?.avoid;
  const avoidCount = avoid ? avoidSelectedCount(avoid) : 0;
  const avoidResumable = avoid ? canResumeAvoid(avoid) : false;
  const avoidHasList = avoidCount > 0 || avoid?.status === "completed";
  const drink = discovery?.drink;
  const budget = discovery?.budget;
  const drinkResumable = drink ? canResumePreferenceRun(drink) : false;
  const budgetResumable = budget ? canResumePreferenceRun(budget) : false;
  const drinkAnswered = drink ? preferenceAnsweredCount(drink) : 0;
  const budgetAnswered = budget ? preferenceAnsweredCount(budget) : 0;

  const hubRows = useMemo(() => {
    if (!profile) return [];
    return buildTasteHubRows(locale, profile, discovery, session);
  }, [profile, discovery, session, locale]);

  const restartBalance = () => {
    const prev = loadDiscoveryProgress();
    const next = startDiscoveryRun(undefined, undefined, prev);
    saveDiscoveryProgress(next);
    setDiscovery(next);
    router.push(`/${locale}/discovery`);
  };

  const onLanguageChange = (languageSettings: LanguageSettings) => {
    setProfile((p) => (p ? { ...p, languageSettings } : p));
  };

  const allergies = profile?.restrictions.filter((r) => r.type === "allergy") ?? [];

  return (
    <div className="px-4 pt-5 pb-6 space-y-4">
      <h1 className="brand text-3xl">{t("title")}</h1>

      <div className="surface p-3">
        <p className="text-xs text-[var(--charcoal)]/50">{t("mode")}</p>
        <div className="mt-1 flex items-center gap-2">
          <Badge className="bg-[var(--coral-soft)] text-[var(--coral-dark)]">
            {mode === "mock" ? t("mock") : "OpenAI"}
          </Badge>
          <span className="text-xs text-[var(--charcoal)]/55">
            Supabase: {hasSupabaseConfig() ? "configured" : "off (demo local)"}
          </span>
        </div>
        <p className="mt-2 text-sm">{t("demo")}</p>
      </div>

      {profile && <TasteProfileHub rows={hubRows} />}

      <div className="surface p-3">
        <p className="text-xs text-[var(--charcoal)]/50">{t("discovery")}</p>
        <p className="mt-1 text-sm text-[var(--charcoal)]/70">{t("discoveryHint")}</p>
        {discoveryResumable && (
          <p className="mt-1 text-xs font-medium text-[var(--coral-dark)]">
            {t("discoveryProgress", {
              current: discoveryAnswered,
              total: discoveryTotal,
            })}
          </p>
        )}
        {discoveryDone && (
          <p className="mt-1 text-xs font-medium text-[var(--sage)]">
            {t("discoveryComplete", { total: discoveryTotal })}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          {discoveryResumable ? (
            <>
              <Button asChild size="sm">
                <Link href={`/${locale}/discovery`}>{t("discoveryContinue")}</Link>
              </Button>
              <Button size="sm" variant="outline" onClick={restartBalance}>
                {t("discoveryRestart")}
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={restartBalance}>
              {discoveryDone ? t("discoveryRestart") : t("discoveryStart")}
            </Button>
          )}
          <Button asChild size="sm" variant="outline">
            <Link href={`/${locale}/discovery/avoid`}>
              {avoidResumable
                ? t("avoidContinue")
                : avoidHasList
                  ? t("avoidEdit")
                  : t("avoidStart")}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/${locale}/discovery/drink`}>
              {drinkResumable
                ? t("drinkContinue")
                : drink?.status === "completed" || drink?.status === "skipped"
                  ? t("drinkEdit")
                  : t("drinkStart")}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/${locale}/discovery/budget`}>
              {budgetResumable
                ? t("budgetContinue")
                : budget?.status === "completed"
                  ? t("budgetEdit")
                  : t("budgetStart")}
            </Link>
          </Button>
        </div>
        {avoidCount > 0 && (
          <p className="mt-2 text-xs text-[var(--charcoal)]/60">
            {t("avoidCount", { count: avoidCount })}
            {drinkAnswered ? ` · drink ${drinkAnswered}` : ""}
            {budgetAnswered ? ` · budget ${budgetAnswered}` : ""}
          </p>
        )}
        {avoidHasList && avoid && (
          <ul className="mt-2 space-y-1">
            {Object.values(avoid.selections)
              .slice(0, 6)
              .map((s) => {
                const item = getAvoidFoodById(s.itemId);
                if (!item) return null;
                const name = locale === "en" ? item.label.en : item.label.ko;
                return (
                  <li key={s.itemId} className="text-xs text-[var(--charcoal)]/75">
                    {name} · {s.status}
                  </li>
                );
              })}
          </ul>
        )}
      </div>

      <div className="surface p-3">
        <p className="text-xs text-[var(--charcoal)]/50">{t("sessionSituation")}</p>
        <p className="mt-1 text-sm text-[var(--charcoal)]/70">{t("sessionSituationHint")}</p>
        {session ? (
          (() => {
            const meal = normalizeMealContext(session.mealContext);
            const loc = locale === "en" ? "en" : "ko";
            return (
              <>
                {meal.status === "skipped" ? (
                  <p className="mt-1 text-xs font-medium text-[var(--sage)]">
                    {t("sessionSituationSkipped")}
                  </p>
                ) : meal.situationIds.length || meal.customText.trim() ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {meal.situationIds.map((id) => (
                      <Badge key={id}>{labelForSituation(id, loc)}</Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-[var(--charcoal)]/50">
                    {t("sessionSituationEmpty")}
                  </p>
                )}
                <Button asChild size="sm" className="mt-2">
                  <Link href={`/${locale}/session/situation`}>
                    {meal.status === "idle"
                      ? t("sessionSituationStart")
                      : t("sessionSituationEdit")}
                  </Link>
                </Button>
              </>
            );
          })()
        ) : (
          <Button asChild size="sm" className="mt-2">
            <Link href={`/${locale}/session/situation`}>{t("sessionSituationStart")}</Link>
          </Button>
        )}
      </div>

      {profile && (
        <div className="surface p-3" id="allergies">
          <p className="text-xs text-[var(--charcoal)]/50">{t("allergies")}</p>
          <p className="mt-1 text-sm text-[var(--charcoal)]/70">{t("allergiesHint")}</p>
          <Badge className="mt-2 bg-[var(--landscape-soft)] text-[var(--landscape)] text-[10px]">
            {t("explicitLabel")}
          </Badge>
          {allergies.length === 0 && profile.companions.every((c) => !c.restrictions.length) ? (
            <p className="mt-2 text-xs text-[var(--charcoal)]/50">{t("allergiesEmpty")}</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {allergies.map((r) => (
                <li key={r.id} className="text-sm">
                  {r.label}{" "}
                  <span className="text-xs text-[var(--charcoal)]/45">({r.type})</span>
                </li>
              ))}
              {profile.companions.flatMap((c) =>
                c.restrictions
                  .filter((r) => r.type === "allergy")
                  .map((r) => (
                    <li key={`${c.id}-${r.id}`} className="text-sm">
                      {c.name}: {r.label}
                    </li>
                  )),
              )}
            </ul>
          )}
        </div>
      )}

      {profile && (
        <div className="surface p-3" id="companions">
          <p className="text-xs text-[var(--charcoal)]/50">{t("companions")}</p>
          {profile.companions.map((c) => (
            <p key={c.id} className="mt-1 text-sm">
              {c.name} ({c.relation})
            </p>
          ))}
          <p className="mt-3 text-xs text-[var(--charcoal)]/50">{t("prefs")}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {Object.entries(profile.preferences).map(([k, v]) => {
              const src = profile.preferenceProvenance?.[k as keyof typeof profile.preferenceProvenance];
              return (
                <Badge key={k}>
                  {k}:{v}
                  {src ? ` · ${src === "explicit" ? t("explicitLabel") : t("inferredLabel")}` : ""}
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      <div className="surface p-3">
        <p className="text-xs text-[var(--charcoal)]/50">{t("language")}</p>
        <p className="mt-1 text-sm text-[var(--charcoal)]/70">{t("languageHint")}</p>
        {profile && (
          <div className="mt-3">
            <LanguageSettingsPanel
              settings={profile.languageSettings}
              onChange={onLanguageChange}
            />
          </div>
        )}
      </div>

      <div className="surface p-3">
        <p className="text-sm font-semibold">UI 패턴 학습 (취향과 별개)</p>
        <p className="mt-1 text-xs text-[var(--charcoal)]/60">
          자주 보는 정보 우선 표시 · 비활성/초기화 가능
        </p>
        {uiPrefs && (
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={uiPrefs.enabled}
              onChange={(e) => {
                const next = { ...uiPrefs, enabled: e.target.checked };
                saveUiPreferences(next);
                setUiPrefs(next);
              }}
            />
            활성화
          </label>
        )}
        {patterns && (
          <pre className="mt-2 overflow-auto rounded-lg bg-black/5 p-2 text-[10px]">
            {JSON.stringify(patterns, null, 2)}
          </pre>
        )}
        <Button
          size="sm"
          variant="outline"
          className="mt-2"
          onClick={() => {
            resetUiLearning();
            setUiPrefs(loadUiPreferences());
            setPatterns(loadInteractionPatterns());
          }}
        >
          UI 학습 초기화
        </Button>
      </div>

      <Button
        variant="outline"
        onClick={() => {
          resetAllDemoData();
          setProfile(loadProfile());
          setSession(null);
          setUiPrefs(loadUiPreferences());
          setPatterns(loadInteractionPatterns());
          setDiscovery(loadDiscoveryProgress());
        }}
      >
        {t("reset")}
      </Button>

      <ArtDesignCredits />
    </div>
  );
}
