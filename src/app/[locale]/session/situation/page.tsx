"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MEAL_SITUATION_CATALOG } from "@/data/session/meal-situations";
import {
  loadActiveDiningSession,
  saveSessionMealContext,
  startOrGetDiningSession,
} from "@/lib/storage/demo-store";
import {
  completeMealContext,
  ensureSessionMealContext,
  setCustomText,
  skipMealContext,
  toggleSituation,
} from "@/services/session-situations";
import type { DiningSession } from "@/types";
import type { MealSituationId, SessionMealContext } from "@/types/preference-layers";
import { cn } from "@/lib/utils";

export default function SessionSituationPage() {
  const t = useTranslations("sessionSituation");
  const locale = useLocale() as "ko" | "en";
  const router = useRouter();
  const [session, setSession] = useState<DiningSession | null>(null);
  const [ctx, setCtx] = useState<SessionMealContext | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let s = loadActiveDiningSession();
    if (!s) {
      s = startOrGetDiningSession({ forceNew: true });
    } else {
      s = ensureSessionMealContext(s);
    }
    setSession(s);
    setCtx(s.mealContext);
    setHydrated(true);
  }, []);

  const persist = useCallback((next: SessionMealContext) => {
    const saved = saveSessionMealContext(next);
    if (saved) {
      setSession(saved);
      setCtx(saved.mealContext);
    } else {
      setCtx(next);
    }
  }, []);

  if (!hydrated || !ctx) {
    return <div className="p-6 text-sm text-[var(--charcoal)]/50">{t("loading")}</div>;
  }

  const onToggle = (id: MealSituationId) => {
    persist(toggleSituation(ctx, id));
  };

  const onSkip = () => {
    persist(skipMealContext(ctx));
    router.push(`/${locale}`);
  };

  const onDone = () => {
    persist(completeMealContext(ctx));
    router.push(`/${locale}`);
  };

  return (
    <div className="mx-auto max-w-lg px-4 pb-10 pt-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--coral)]">
        {t("eyebrow")}
      </p>
      <h1 className="brand mt-1 text-2xl leading-tight">{t("title")}</h1>
      <p className="mt-2 text-sm text-[var(--charcoal)]/65">{t("subtitle")}</p>
      {session && (
        <p className="mt-1 text-xs text-[var(--charcoal)]/45">
          {session.restaurantName}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {MEAL_SITUATION_CATALOG.map((s) => {
          const on = ctx.situationIds.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onToggle(s.id)}
              className={cn(
                "rounded-2xl border px-3 py-4 text-left transition",
                on
                  ? "border-[var(--coral)] bg-[var(--coral)]/10 shadow-[0_0_0_1px_var(--coral)]"
                  : "border-black/8 bg-white/70 hover:border-black/15",
              )}
            >
              <span className="text-sm font-semibold text-[var(--charcoal)]">
                {s.label[locale]}
              </span>
            </button>
          );
        })}
      </div>

      <label className="mt-5 block">
        <span className="text-xs text-[var(--charcoal)]/50">{t("customLabel")}</span>
        <textarea
          className="mt-1 w-full rounded-xl border border-black/10 bg-white/80 px-3 py-2 text-sm outline-none focus:border-[var(--coral)]"
          rows={2}
          maxLength={200}
          placeholder={t("customPlaceholder")}
          value={ctx.customText}
          onChange={(e) => persist(setCustomText(ctx, e.target.value))}
        />
      </label>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button type="button" onClick={onDone}>
          {t("save")}
        </Button>
        <Button type="button" variant="outline" onClick={onSkip}>
          {t("skip")}
        </Button>
        <Button asChild type="button" variant="ghost">
          <Link href={`/${locale}/my`}>{t("toMy")}</Link>
        </Button>
      </div>
    </div>
  );
}
