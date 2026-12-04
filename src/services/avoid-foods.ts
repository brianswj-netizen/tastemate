import { listAvoidFoodIds } from "@/data/discovery/avoid-foods";
import type {
  AvoidFoodProgress,
  AvoidFoodStatus,
  DiscoveryProgress,
} from "@/types/discovery";
import { emptyAvoidFoodProgress } from "@/types/discovery";

const STATUS_CYCLE: Array<AvoidFoodStatus | null> = [
  null,
  "dislike",
  "wont_eat",
  "never_tried",
];

export function ensureAvoidOnProgress(progress: DiscoveryProgress): DiscoveryProgress {
  if (progress.avoid && progress.avoid.version === 1) return progress;
  return { ...progress, avoid: emptyAvoidFoodProgress() };
}

export function canResumeAvoid(avoid: AvoidFoodProgress): boolean {
  return (
    avoid.status === "in_progress" &&
    avoid.itemIds.length > 0 &&
    Object.keys(avoid.selections).length > 0
  );
}

export function avoidSelectedCount(avoid: AvoidFoodProgress): number {
  return Object.keys(avoid.selections).length;
}

export function listAvoidSelections(avoid: AvoidFoodProgress) {
  return Object.values(avoid.selections);
}

export function startAvoidRun(
  progress: DiscoveryProgress,
  itemIds: string[] = listAvoidFoodIds(),
  now = new Date().toISOString(),
): DiscoveryProgress {
  const base = ensureAvoidOnProgress(progress);
  return {
    ...base,
    avoid: {
      version: 1,
      status: "in_progress",
      itemIds: [...itemIds],
      selections: {},
      cursorIndex: 0,
      startedAt: now,
      updatedAt: now,
      completedAt: null,
    },
    updatedAt: now,
  };
}

/** Resume existing in-progress avoid, or start fresh if idle/skipped empty. */
export function startOrResumeAvoid(
  progress: DiscoveryProgress,
  forceNew = false,
  now = new Date().toISOString(),
): DiscoveryProgress {
  const base = ensureAvoidOnProgress(progress);
  if (
    !forceNew &&
    (base.avoid.status === "in_progress" || base.avoid.status === "completed") &&
    base.avoid.itemIds.length > 0
  ) {
    return {
      ...base,
      avoid: {
        ...base.avoid,
        status: base.avoid.status === "completed" ? "completed" : "in_progress",
        updatedAt: now,
      },
      updatedAt: now,
    };
  }
  return startAvoidRun(base, listAvoidFoodIds(), now);
}

export function cycleAvoidStatus(
  progress: DiscoveryProgress,
  itemId: string,
  now = new Date().toISOString(),
): DiscoveryProgress {
  const base = ensureAvoidOnProgress(progress);
  const avoid = base.avoid;
  if (!avoid.itemIds.includes(itemId)) return base;

  const current = avoid.selections[itemId]?.status ?? null;
  const idx = STATUS_CYCLE.indexOf(current);
  const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];

  const selections = { ...avoid.selections };
  if (nextStatus === null) {
    delete selections[itemId];
  } else {
    selections[itemId] = { itemId, status: nextStatus, updatedAt: now };
  }

  const cursorIndex = Math.max(0, avoid.itemIds.indexOf(itemId));

  return {
    ...base,
    avoid: {
      ...avoid,
      status: avoid.status === "idle" ? "in_progress" : avoid.status === "skipped" ? "in_progress" : avoid.status,
      selections,
      cursorIndex,
      startedAt: avoid.startedAt ?? now,
      updatedAt: now,
      completedAt: avoid.status === "completed" ? null : avoid.completedAt,
    },
    updatedAt: now,
  };
}

export function setAvoidStatus(
  progress: DiscoveryProgress,
  itemId: string,
  status: AvoidFoodStatus | null,
  now = new Date().toISOString(),
): DiscoveryProgress {
  const base = ensureAvoidOnProgress(progress);
  const avoid = base.avoid;
  if (!avoid.itemIds.includes(itemId) && avoid.itemIds.length > 0) {
    // allow edit even if catalog expanded: still set
  }
  const selections = { ...avoid.selections };
  if (status === null) delete selections[itemId];
  else selections[itemId] = { itemId, status, updatedAt: now };

  return {
    ...base,
    avoid: {
      ...avoid,
      status:
        avoid.status === "idle" || avoid.status === "skipped"
          ? "in_progress"
          : avoid.status === "completed"
            ? "in_progress"
            : avoid.status,
      itemIds: avoid.itemIds.length ? avoid.itemIds : listAvoidFoodIds(),
      selections,
      startedAt: avoid.startedAt ?? now,
      updatedAt: now,
      completedAt: null,
    },
    updatedAt: now,
  };
}

export function completeAvoidRun(
  progress: DiscoveryProgress,
  now = new Date().toISOString(),
): DiscoveryProgress {
  const base = ensureAvoidOnProgress(progress);
  return {
    ...base,
    avoid: {
      ...base.avoid,
      status: "completed",
      updatedAt: now,
      completedAt: now,
    },
    updatedAt: now,
  };
}

export function skipAvoidRun(
  progress: DiscoveryProgress,
  now = new Date().toISOString(),
): DiscoveryProgress {
  const base = ensureAvoidOnProgress(progress);
  return {
    ...base,
    avoid: {
      ...base.avoid,
      status: "skipped",
      updatedAt: now,
      completedAt: now,
    },
    updatedAt: now,
  };
}

export function nextAvoidStatus(current: AvoidFoodStatus | null): AvoidFoodStatus | null {
  const idx = STATUS_CYCLE.indexOf(current);
  return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length] ?? null;
}
