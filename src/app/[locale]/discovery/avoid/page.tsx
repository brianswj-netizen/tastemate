"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FoodImage } from "@/components/food/food-image";
import { AVOID_FOOD_CATALOG, getAvoidFoodById } from "@/data/discovery/avoid-foods";
import {
  loadDiscoveryProgress,
  saveDiscoveryProgress,
} from "@/lib/storage/demo-store";
import {
  avoidSelectedCount,
  completeAvoidRun,
  cycleAvoidStatus,
  ensureAvoidOnProgress,
  skipAvoidRun,
  startOrResumeAvoid,
} from "@/services/avoid-foods";
import type { AvoidFoodStatus, DiscoveryProgress } from "@/types/discovery";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<AvoidFoodStatus, string> = {
  dislike: "statusDislike",
  wont_eat: "statusWontEat",
  never_tried: "statusNeverTried",
};

export default function AvoidFoodsPage() {
  const t = useTranslations("avoid");
  const locale = useLocale() as "ko" | "en";
  const router = useRouter();
  const [progress, setProgress] = useState<DiscoveryProgress | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let p = ensureAvoidOnProgress(loadDiscoveryProgress());
    if (p.avoid.status === "idle" || p.avoid.itemIds.length === 0) {
      p = startOrResumeAvoid(p, true);
      saveDiscoveryProgress(p);
    } else if (p.avoid.status === "skipped") {
      // reopen for edit
      p = startOrResumeAvoid(p, false);
      if (p.avoid.itemIds.length === 0) p = startOrResumeAvoid(p, true);
      saveDiscoveryProgress(p);
    }
    setProgress(p);
    setHydrated(true);
  }, []);

  const persist = useCallback((next: DiscoveryProgress) => {
    saveDiscoveryProgress(next);
    setProgress(next);
  }, []);

  const items = useMemo(() => {
    if (!progress) return AVOID_FOOD_CATALOG;
    const ids = progress.avoid.itemIds.length
      ? progress.avoid.itemIds
      : AVOID_FOOD_CATALOG.map((i) => i.id);
    return ids.map((id) => getAvoidFoodById(id)).filter(Boolean) as typeof AVOID_FOOD_CATALOG;
  }, [progress]);

  const selected = progress ? avoidSelectedCount(progress.avoid) : 0;

  const onCycle = (itemId: string) => {
    if (!progress) return;
    persist(cycleAvoidStatus(progress, itemId));
  };

  const onExit = () => {
    if (progress && progress.avoid.status === "idle") {
      // mark in progress so resume works even with 0 selections
      const next = {
        ...progress,
        avoid: {
          ...progress.avoid,
          status: "in_progress" as const,
          updatedAt: new Date().toISOString(),
          startedAt: progress.avoid.startedAt ?? new Date().toISOString(),
        },
      };
      persist(next);
    }
    router.push(`/${locale}/my`);
  };

  const onSkip = () => {
    if (!progress) return;
    persist(skipAvoidRun(progress));
    router.push(`/${locale}/my`);
  };

  const onDone = () => {
    if (!progress) return;
    persist(completeAvoidRun(progress));
    router.push(`/${locale}/my`);
  };

  if (!hydrated || !progress) {
    return (
      <div className="px-4 pt-8 text-sm text-[var(--charcoal)]/60">{t("loading")}</div>
    );
  }

  return (
    <div className="px-4 pt-4 pb-8 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/${locale}/discovery`}>{t("back")}</Link>
        </Button>
        <p className="text-xs font-semibold text-[var(--charcoal)]/55">
          {t("selected", { count: selected })}
        </p>
        <Button variant="ghost" size="sm" onClick={onExit}>
          {t("exit")}
        </Button>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--coral)]">
          {t("eyebrow")}
        </p>
        <h1 className="brand mt-1 text-2xl leading-tight">{t("title")}</h1>
        <p className="mt-1 text-sm text-[var(--charcoal)]/65">{t("subtitle")}</p>
        <p className="mt-1 text-xs text-[var(--charcoal)]/45">{t("allergyNote")}</p>
        <p className="mt-1 text-xs text-[var(--charcoal)]/50">{t("tapHint")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {items.map((item, i) => {
          const sel = progress.avoid.selections[item.id];
          const name = locale === "en" ? item.label.en : item.label.ko;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onCycle(item.id)}
              className={cn(
                "surface overflow-hidden text-left transition-transform active:scale-[0.98]",
                sel && "ring-2 ring-[var(--coral)]",
              )}
              aria-pressed={Boolean(sel)}
            >
              <FoodImage
                image={item.image}
                alt={name}
                aspectClassName="aspect-square"
                sizes="(max-width: 480px) 45vw, 200px"
                priority={i < 4}
              />
              <div className="px-2 py-2">
                <p className="text-sm font-semibold leading-snug">{name}</p>
                {sel ? (
                  <p className="mt-0.5 text-[11px] font-medium text-[var(--coral-dark)]">
                    {t(STATUS_LABEL[sel.status])}
                  </p>
                ) : (
                  <p className="mt-0.5 text-[11px] text-[var(--charcoal)]/40">{t("notMarked")}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <Button onClick={onDone}>{t("done")}</Button>
        <Button variant="outline" onClick={onSkip}>
          {t("skip")}
        </Button>
      </div>
    </div>
  );
}
