import {
  DISCOVERY_MOCK_QUESTIONS,
  getSignupDiscoveryQuestionIds,
} from "@/data/discovery/mock-questions";
import type {
  DiscoveryAnswer,
  DiscoveryChoice,
  DiscoveryProgress,
  DiscoveryQuestion,
} from "@/types/discovery";
import { emptyDiscoveryProgress } from "@/types/discovery";

export function listDiscoveryQuestions(ids: string[]): DiscoveryQuestion[] {
  const map = new Map(DISCOVERY_MOCK_QUESTIONS.map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)).filter(Boolean) as DiscoveryQuestion[];
}

export function discoveryAnsweredCount(progress: DiscoveryProgress): number {
  return Object.keys(progress.answers).length;
}

export function discoveryTotalCount(progress: DiscoveryProgress): number {
  return progress.questionIds.length;
}

export function canResumeDiscovery(progress: DiscoveryProgress): boolean {
  return (
    progress.status === "in_progress" &&
    progress.questionIds.length > 0 &&
    discoveryAnsweredCount(progress) < progress.questionIds.length
  );
}

export function startDiscoveryRun(
  questionIds: string[] = getSignupDiscoveryQuestionIds(),
  now = new Date().toISOString(),
  previous?: DiscoveryProgress | null,
): DiscoveryProgress {
  const empty = emptyDiscoveryProgress();
  return {
    version: 1,
    status: "in_progress",
    questionIds: [...questionIds],
    currentIndex: 0,
    answers: {},
    /** Keep linked tracks when restarting food balance only */
    avoid: previous?.avoid ?? empty.avoid,
    drink: previous?.drink ?? empty.drink,
    budget: previous?.budget ?? empty.budget,
    budgetScaffold: previous?.budgetScaffold ?? empty.budgetScaffold,
    startedAt: now,
    updatedAt: now,
    completedAt: null,
  };
}

export function recordDiscoveryAnswer(
  progress: DiscoveryProgress,
  questionId: string,
  choice: DiscoveryChoice,
  now = new Date().toISOString(),
): DiscoveryProgress {
  if (progress.status === "idle" || progress.questionIds.length === 0) {
    return progress;
  }
  const idx = progress.questionIds.indexOf(questionId);
  if (idx < 0) return progress;

  const answer: DiscoveryAnswer = { questionId, choice, answeredAt: now };
  const answers = { ...progress.answers, [questionId]: answer };

  const answeredAll = progress.questionIds.every((id) => answers[id]);
  const nextIndex = answeredAll
    ? progress.questionIds.length - 1
    : Math.min(idx + 1, progress.questionIds.length - 1);

  // Advance to first unanswered after this one when editing mid-run
  let advanceTo = nextIndex;
  if (!answeredAll) {
    const from = idx + 1;
    const firstOpen = progress.questionIds.findIndex(
      (id, i) => i >= from && !answers[id],
    );
    if (firstOpen >= 0) advanceTo = firstOpen;
    else {
      const anyOpen = progress.questionIds.findIndex((id) => !answers[id]);
      advanceTo = anyOpen >= 0 ? anyOpen : progress.questionIds.length - 1;
    }
  }

  return {
    ...progress,
    answers,
    currentIndex: advanceTo,
    status: answeredAll ? "completed" : "in_progress",
    updatedAt: now,
    completedAt: answeredAll ? now : null,
  };
}

export function goBackDiscovery(
  progress: DiscoveryProgress,
): DiscoveryProgress {
  if (progress.questionIds.length === 0) return progress;
  const nextIndex = Math.max(0, progress.currentIndex - 1);
  if (nextIndex === progress.currentIndex) return progress;
  return {
    ...progress,
    currentIndex: nextIndex,
    status: progress.status === "completed" ? "in_progress" : progress.status,
    completedAt: progress.status === "completed" ? null : progress.completedAt,
    updatedAt: new Date().toISOString(),
  };
}

export function resetDiscoveryProgress(): DiscoveryProgress {
  return emptyDiscoveryProgress();
}

export function currentDiscoveryQuestion(
  progress: DiscoveryProgress,
): DiscoveryQuestion | null {
  const id = progress.questionIds[progress.currentIndex];
  if (!id) return null;
  return DISCOVERY_MOCK_QUESTIONS.find((q) => q.id === id) ?? null;
}
