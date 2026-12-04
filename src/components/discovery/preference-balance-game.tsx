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
  canResumePreferenceRun,
  currentPreferenceQuestion,
  ensureDrinkBudget,
  goBackPreferenceRun,
  patchBudgetRun,
  patchDrinkRun,
  preferenceAnsweredCount,
  recordPreferenceAnswer,
  skipAllPreferenceRun,
  startPreferenceRun,
} from "@/services/preference-balance";
import type {
  DiscoveryChoice,
  DiscoveryProgress,
  DiscoveryQuestion,
  PreferenceBalanceRun,
} from "@/types/discovery";

const CHOICE_KEYS: { choice: DiscoveryChoice; labelKey: string }[] = [
  { choice: "both_like", labelKey: "bothLike" },
  { choice: "both_dislike", labelKey: "bothDislike" },
  { choice: "unsure", labelKey: "unsure" },
  { choice: "skip", labelKey: "skip" },
];

type Track = "drink" | "budget";

type Props = {
  track: Track;
  catalog: DiscoveryQuestion[];
  questionIds: string[];
  i18nNamespace: "drink" | "budget";
  /** Drink: show skip-all for non-drinkers */
  allowNonDrinkerSkip?: boolean;
};

function getRun(progress: DiscoveryProgress, track: Track): PreferenceBalanceRun {
  return track === "drink" ? progress.drink : progress.budget;
}

function applyRun(
  progress: DiscoveryProgress,
  track: Track,
  run: PreferenceBalanceRun,
): DiscoveryProgress {
  return track === "drink" ? patchDrinkRun(progress, run) : patchBudgetRun(progress, run);
}

export function PreferenceBalanceGame({
  track,
  catalog,
  questionIds,
  i18nNamespace,
  allowNonDrinkerSkip = false,
}: Props) {
  const t = useTranslations(i18nNamespace);
  const td = useTranslations("discovery");
  const locale = useLocale() as "ko" | "en";
  const router = useRouter();
  const [progress, setProgress] = useState<DiscoveryProgress | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let p = ensureDrinkBudget(loadDiscoveryProgress());
    let run = getRun(p, track);
    if (run.status === "idle" || run.questionIds.length === 0) {
      run = startPreferenceRun(questionIds);
      p = applyRun(p, track, run);
      saveDiscoveryProgress(p);
    } else if (run.status === "skipped") {
      // keep skipped visible
    } else if (!canResumePreferenceRun(run) && run.status !== "completed") {
      run = startPreferenceRun(questionIds);
      p = applyRun(p, track, run);
      saveDiscoveryProgress(p);
    }
    setProgress(p);
    setHydrated(true);
  }, [track, questionIds]);

  const persist = useCallback((next: DiscoveryProgress) => {
    saveDiscoveryProgress(next);
    setProgress(next);
  }, []);

  const run = progress ? getRun(progress, track) : null;
  const question = useMemo(
    () => (run ? currentPreferenceQuestion(run, catalog) : null),
    [run, catalog],
  );

  const answered = run ? preferenceAnsweredCount(run) : 0;
  const total = run?.questionIds.length ?? 0;
  const currentChoice =
    question && run ? run.answers[question.id]?.choice : undefined;

  const onChoose = (choice: DiscoveryChoice) => {
    if (!progress || !run || !question) return;
    if (run.status === "completed" || run.status === "skipped") return;
    const nextRun = recordPreferenceAnswer(run, question.id, choice);
    persist(applyRun(progress, track, nextRun));
  };

  const onBack = () => {
    if (!progress || !run) return;
    persist(applyRun(progress, track, goBackPreferenceRun(run)));
  };

  const onExit = () => router.push(`/${locale}/my`);

  const onRestart = () => {
    if (!progress) return;
    persist(applyRun(progress, track, startPreferenceRun(questionIds)));
  };

  const onSkipAllNonDrinker = () => {
    if (!progress) return;
    persist(applyRun(progress, track, skipAllPreferenceRun(questionIds, true)));
  };

  if (!hydrated || !progress || !run) {
    return (
      <div className="px-4 pt-8 text-sm text-[var(--charcoal)]/60">{t("loading")}</div>
    );
  }

  if (run.status === "skipped") {
    return (
      <div className="px-4 pt-6 pb-8 space-y-4">
        <h1 className="brand text-3xl">{t("skippedTitle")}</h1>
        <p className="text-sm text-[var(--charcoal)]/65">{t("skippedBody")}</p>
        <Button asChild>
          <Link href={`/${locale}/my`}>{td("backToMy")}</Link>
        </Button>
        <Button variant="outline" onClick={onRestart}>
          {t("restart")}
        </Button>
      </div>
    );
  }

  if (run.status === "completed") {
    return (
      <div className="px-4 pt-6 pb-8 space-y-4">
        <h1 className="brand text-3xl">{t("doneTitle")}</h1>
        <p className="text-sm text-[var(--charcoal)]/65">{t("doneBody")}</p>
        {track === "budget" && progress.budgetScaffold.relativeBand && (
          <p className="text-sm font-medium">
            {t("bandLabel", { band: progress.budgetScaffold.relativeBand })}
          </p>
        )}
        <Button asChild>
          <Link href={`/${locale}/my`}>{td("backToMy")}</Link>
        </Button>
        <Button variant="outline" onClick={onRestart}>
          {t("restart")}
        </Button>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="px-4 pt-6">
        <p className="text-sm">{td("empty")}</p>
        <Button className="mt-4" asChild>
          <Link href={`/${locale}/my`}>{td("backToMy")}</Link>
        </Button>
      </div>
    );
  }

  const prompt = locale === "en" ? question.prompt.en : question.prompt.ko;
  const stepLabel = Math.min(run.currentIndex + 1, total);

  return (
    <div className="px-4 pt-4 pb-8 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          disabled={run.currentIndex === 0}
        >
          {td("back")}
        </Button>
        <p className="text-xs font-semibold text-[var(--charcoal)]/55">
          {td("progress", { current: stepLabel, total })}
        </p>
        <Button variant="ghost" size="sm" onClick={onExit}>
          {td("exit")}
        </Button>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--coral)]">
          {t("eyebrow")}
        </p>
        <h1 className="brand mt-1 text-2xl leading-tight">{prompt}</h1>
        <p className="mt-1 text-xs text-[var(--charcoal)]/50">
          {td("answeredHint", { count: answered, total })}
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
            {td(labelKey)}
          </Button>
        ))}
      </div>

      {allowNonDrinkerSkip && (
        <Button variant="ghost" className="w-full text-[var(--charcoal)]/70" onClick={onSkipAllNonDrinker}>
          {t("skipAllNonDrinker")}
        </Button>
      )}
    </div>
  );
}
