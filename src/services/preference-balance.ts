import type {
  DiscoveryAnswer,
  DiscoveryChoice,
  DiscoveryProgress,
  DiscoveryQuestion,
  PreferenceBalanceRun,
} from "@/types/discovery";
import { emptyPreferenceBalanceRun } from "@/types/discovery";
import { deriveBudgetRelativeBand } from "@/services/budget-scaffold";

export function preferenceAnsweredCount(run: PreferenceBalanceRun): number {
  return Object.keys(run.answers).length;
}

export function canResumePreferenceRun(run: PreferenceBalanceRun): boolean {
  return (
    run.status === "in_progress" &&
    run.questionIds.length > 0 &&
    preferenceAnsweredCount(run) < run.questionIds.length
  );
}

export function startPreferenceRun(
  questionIds: string[],
  now = new Date().toISOString(),
): PreferenceBalanceRun {
  return {
    version: 1,
    status: "in_progress",
    questionIds: [...questionIds],
    currentIndex: 0,
    answers: {},
    startedAt: now,
    updatedAt: now,
    completedAt: null,
    nonDrinkerSkip: false,
  };
}

export function recordPreferenceAnswer(
  run: PreferenceBalanceRun,
  questionId: string,
  choice: DiscoveryChoice,
  now = new Date().toISOString(),
): PreferenceBalanceRun {
  if (run.status === "idle" || run.status === "skipped" || run.questionIds.length === 0) {
    return run;
  }
  const idx = run.questionIds.indexOf(questionId);
  if (idx < 0) return run;

  const answer: DiscoveryAnswer = { questionId, choice, answeredAt: now };
  const answers = { ...run.answers, [questionId]: answer };
  const answeredAll = run.questionIds.every((id) => answers[id]);

  let advanceTo = Math.min(idx + 1, run.questionIds.length - 1);
  if (!answeredAll) {
    const from = idx + 1;
    const firstOpen = run.questionIds.findIndex((id, i) => i >= from && !answers[id]);
    if (firstOpen >= 0) advanceTo = firstOpen;
    else {
      const anyOpen = run.questionIds.findIndex((id) => !answers[id]);
      advanceTo = anyOpen >= 0 ? anyOpen : run.questionIds.length - 1;
    }
  } else {
    advanceTo = run.questionIds.length - 1;
  }

  return {
    ...run,
    answers,
    currentIndex: advanceTo,
    status: answeredAll ? "completed" : "in_progress",
    updatedAt: now,
    completedAt: answeredAll ? now : null,
    nonDrinkerSkip: false,
  };
}

export function goBackPreferenceRun(run: PreferenceBalanceRun): PreferenceBalanceRun {
  if (run.questionIds.length === 0) return run;
  const nextIndex = Math.max(0, run.currentIndex - 1);
  if (nextIndex === run.currentIndex) return run;
  return {
    ...run,
    currentIndex: nextIndex,
    status: run.status === "completed" ? "in_progress" : run.status,
    completedAt: run.status === "completed" ? null : run.completedAt,
    updatedAt: new Date().toISOString(),
  };
}

export function skipAllPreferenceRun(
  questionIds: string[],
  asNonDrinker = false,
  now = new Date().toISOString(),
): PreferenceBalanceRun {
  return {
    version: 1,
    status: "skipped",
    questionIds: [...questionIds],
    currentIndex: 0,
    answers: {},
    startedAt: now,
    updatedAt: now,
    completedAt: now,
    nonDrinkerSkip: asNonDrinker,
  };
}

export function currentPreferenceQuestion(
  run: PreferenceBalanceRun,
  catalog: DiscoveryQuestion[],
): DiscoveryQuestion | null {
  const id = run.questionIds[run.currentIndex];
  if (!id) return null;
  return catalog.find((q) => q.id === id) ?? null;
}

export function ensureDrinkBudget(progress: DiscoveryProgress): DiscoveryProgress {
  return {
    ...progress,
    drink: progress.drink ?? emptyPreferenceBalanceRun(),
    budget: progress.budget ?? emptyPreferenceBalanceRun(),
    budgetScaffold: progress.budgetScaffold ?? {
      countryCode: null,
      situationKey: null,
      relativeBand: null,
    },
  };
}

export function patchDrinkRun(
  progress: DiscoveryProgress,
  drink: PreferenceBalanceRun,
): DiscoveryProgress {
  const base = ensureDrinkBudget(progress);
  return { ...base, drink, updatedAt: drink.updatedAt };
}

export function patchBudgetRun(
  progress: DiscoveryProgress,
  budget: PreferenceBalanceRun,
): DiscoveryProgress {
  const base = ensureDrinkBudget(progress);
  const scaffold = {
    ...base.budgetScaffold,
    relativeBand: deriveBudgetRelativeBand(budget),
  };
  return { ...base, budget, budgetScaffold: scaffold, updatedAt: budget.updatedAt };
}
