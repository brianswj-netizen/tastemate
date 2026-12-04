"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FoodImageCard } from "@/components/discovery/food-image-card";
import {
  loadDiscoveryProgress,
  saveDiscoveryProgress,
} from "@/lib/storage/demo-store";
import {
  canResumeDiscovery,
  currentDiscoveryQuestion,
  discoveryAnsweredCount,
  discoveryTotalCount,
  goBackDiscovery,
  recordDiscoveryAnswer,
  startDiscoveryRun,
} from "@/services/discovery";
import type { DiscoveryChoice, DiscoveryProgress } from "@/types/discovery";

/** Non-A/B choices — A/B are the image cards themselves */
const CHOICE_KEYS: { choice: DiscoveryChoice; labelKey: string }[] = [
  { choice: "both_like", labelKey: "bothLike" },
  { choice: "both_dislike", labelKey: "bothDislike" },
  { choice: "unsure", labelKey: "unsure" },
  { choice: "skip", labelKey: "skip" },
];

export default function DiscoveryPage() {
  const t = useTranslations("discovery");
  const locale = useLocale() as "ko" | "en";
  const router = useRouter();
  const [progress, setProgress] = useState<DiscoveryProgress | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let p = loadDiscoveryProgress();
    if (p.status === "idle" || p.questionIds.length === 0) {
      p = startDiscoveryRun(undefined, undefined, p);
      saveDiscoveryProgress(p);
    } else if (p.status === "completed") {
      // Keep completed state visible; user can restart from My
    } else if (!canResumeDiscovery(p)) {
      p = startDiscoveryRun(undefined, undefined, p);
      saveDiscoveryProgress(p);
    }
    setProgress(p);
    setHydrated(true);
  }, []);

  const persist = useCallback((next: DiscoveryProgress) => {
    saveDiscoveryProgress(next);
    setProgress(next);
  }, []);

  const question = useMemo(
    () => (progress ? currentDiscoveryQuestion(progress) : null),
    [progress],
  );

  const answered = progress ? discoveryAnsweredCount(progress) : 0;
  const total = progress ? discoveryTotalCount(progress) : 0;
  const currentChoice =
    question && progress ? progress.answers[question.id]?.choice : undefined;

  const onChoose = (choice: DiscoveryChoice) => {
    if (!progress || !question || progress.status === "completed") return;
    const next = recordDiscoveryAnswer(progress, question.id, choice);
    persist(next);
  };

  const onBack = () => {
    if (!progress) return;
    persist(goBackDiscovery(progress));
  };

  const onExit = () => {
    router.push(`/${locale}/my`);
  };

  if (!hydrated || !progress) {
    return (
      <div className="px-4 pt-8 text-sm text-[var(--charcoal)]/60">
        {t("loading")}
      </div>
    );
  }

  if (progress.status === "completed") {
    return (
      <div className="px-4 pt-6 pb-8 space-y-4">
        <h1 className="brand text-3xl">{t("doneTitle")}</h1>
        <p className="text-sm text-[var(--charcoal)]/65">{t("doneBody")}</p>
        <p className="text-sm font-medium">
          {t("progress", { current: total, total })}
        </p>
        <Button asChild>
          <Link href={`/${locale}/my`}>{t("backToMy")}</Link>
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const next = startDiscoveryRun(undefined, undefined, progress);
            persist(next);
          }}
        >
          {t("restart")}
        </Button>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="px-4 pt-6">
        <p className="text-sm">{t("empty")}</p>
        <Button className="mt-4" asChild>
          <Link href={`/${locale}/my`}>{t("backToMy")}</Link>
        </Button>
      </div>
    );
  }

  const prompt = locale === "en" ? question.prompt.en : question.prompt.ko;
  const stepLabel = Math.min(progress.currentIndex + 1, total);

  return (
    <div className="px-4 pt-4 pb-8 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack} disabled={progress.currentIndex === 0}>
          {t("back")}
        </Button>
        <p className="text-xs font-semibold text-[var(--charcoal)]/55">
          {t("progress", { current: stepLabel, total })}
        </p>
        <Button variant="ghost" size="sm" onClick={onExit}>
          {t("exit")}
        </Button>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--coral)]">
          {t("eyebrow")}
        </p>
        <h1 className="brand mt-1 text-2xl leading-tight">{prompt}</h1>
        <p className="mt-1 text-xs text-[var(--charcoal)]/50">
          {t("answeredHint", { count: answered, total })}
        </p>
      </div>

      <div
        className="h-1.5 overflow-hidden rounded-full bg-[var(--cream-deep)]"
        role="progressbar"
        aria-valuenow={answered}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <div
          className="h-full rounded-full bg-[var(--coral)] transition-all"
          style={{ width: `${total ? (answered / total) * 100 : 0}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FoodImageCard
          option={question.optionA}
          sideLabel="A"
          locale={locale}
          selected={currentChoice === "prefer_a"}
          onSelect={() => onChoose("prefer_a")}
          priority
        />
        <FoodImageCard
          option={question.optionB}
          sideLabel="B"
          locale={locale}
          selected={currentChoice === "prefer_b"}
          onSelect={() => onChoose("prefer_b")}
          priority
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        {CHOICE_KEYS.map(({ choice, labelKey }) => (
          <Button
            key={choice}
            variant={currentChoice === choice ? "default" : "outline"}
            size="sm"
            className="min-h-11"
            onClick={() => onChoose(choice)}
          >
            {t(labelKey)}
          </Button>
        ))}
      </div>
    </div>
  );
}
