import { getMealSituationById, isMealSituationId } from "@/data/session/meal-situations";
import type { DiningSession, MenuItem } from "@/types";
import {
  emptySessionMealContext,
  type MealSituationId,
  type SessionMealContext,
} from "@/types/preference-layers";

export function normalizeMealContext(
  raw: SessionMealContext | null | undefined,
): SessionMealContext {
  if (!raw || raw.version !== 1) return emptySessionMealContext();
  const situationIds = (raw.situationIds ?? []).filter(isMealSituationId);
  return {
    version: 1,
    status: raw.status ?? "idle",
    situationIds,
    customText: typeof raw.customText === "string" ? raw.customText : "",
    updatedAt: raw.updatedAt ?? null,
  };
}

export function ensureSessionMealContext(session: DiningSession): DiningSession {
  if (session.mealContext?.version === 1) {
    return { ...session, mealContext: normalizeMealContext(session.mealContext) };
  }
  return {
    ...session,
    mealContext: emptySessionMealContext(),
  };
}

export function toggleSituation(
  ctx: SessionMealContext,
  id: MealSituationId,
): SessionMealContext {
  const set = new Set(ctx.situationIds);
  if (set.has(id)) set.delete(id);
  else set.add(id);
  return {
    ...ctx,
    situationIds: [...set],
    status: "answered",
    updatedAt: new Date().toISOString(),
  };
}

export function setCustomText(ctx: SessionMealContext, text: string): SessionMealContext {
  return {
    ...ctx,
    customText: text.slice(0, 200),
    status: ctx.situationIds.length || text.trim() ? "answered" : ctx.status,
    updatedAt: new Date().toISOString(),
  };
}

export function skipMealContext(ctx: SessionMealContext): SessionMealContext {
  return {
    ...ctx,
    situationIds: [],
    customText: "",
    status: "skipped",
    updatedAt: new Date().toISOString(),
  };
}

export function completeMealContext(ctx: SessionMealContext): SessionMealContext {
  return {
    ...ctx,
    status: ctx.situationIds.length || ctx.customText.trim() ? "answered" : "skipped",
    updatedAt: new Date().toISOString(),
  };
}

export function applyMealContextToSession(
  session: DiningSession,
  mealContext: SessionMealContext,
): DiningSession {
  return {
    ...session,
    mealContext: normalizeMealContext(mealContext),
    updatedAt: new Date().toISOString(),
  };
}

export function needsMealContextPrompt(session: DiningSession | null): boolean {
  if (!session || session.status !== "active") return false;
  const ctx = normalizeMealContext(session.mealContext);
  return ctx.status === "idle";
}

/**
 * Light session-only score delta. Does not mutate stable PreferenceMap.
 * Soft caps keep override subtle vs base taste alignment.
 */
export function sessionSituationScoreDelta(
  item: MenuItem,
  mealContext: SessionMealContext | null | undefined,
): { delta: number; reasons: string[] } {
  const ctx = normalizeMealContext(mealContext);
  if (ctx.status === "skipped" || ctx.status === "idle" || ctx.situationIds.length === 0) {
    return { delta: 0, reasons: [] };
  }

  const tags = new Set((item.tags ?? []).map((t) => t.toLowerCase()));
  const category = (item.category ?? "").toLowerCase();
  const spice = item.spiceLevel ?? 0;
  const price = item.price;

  let delta = 0;
  const reasons: string[] = [];
  let leanSafe = 0;
  let leanAdventure = 0;

  for (const id of ctx.situationIds) {
    const hints = getMealSituationById(id)?.scoreHints;
    if (!hints) continue;

    if (hints.leanSafe) leanSafe += 1;
    if (hints.leanAdventure) leanAdventure += 1;

    for (const t of hints.boostTags ?? []) {
      if (tags.has(t.toLowerCase())) {
        delta += 0.06;
        reasons.push(`세션·${id}: +${t}`);
      }
    }
    for (const t of hints.penalizeTags ?? []) {
      if (tags.has(t.toLowerCase())) {
        delta -= 0.08;
        reasons.push(`세션·${id}: −${t}`);
      }
    }
    for (const c of hints.boostCategories ?? []) {
      if (category === c.toLowerCase() || tags.has(c.toLowerCase())) {
        delta += 0.05;
        reasons.push(`세션·${id}: ${c}`);
      }
    }
    if (hints.preferLowPrice && price != null && price > 0) {
      if (price <= 600) delta += 0.05;
      else if (price >= 1500) delta -= 0.04;
    }
    if (hints.preferMildSpice) {
      if (spice >= 3) delta -= 0.08;
      else if (spice <= 1) delta += 0.03;
    }
  }

  if (leanSafe > leanAdventure) {
    if (tags.has("raw") || tags.has("adventure")) delta -= 0.06;
    if (spice >= 4) delta -= 0.05;
  } else if (leanAdventure > leanSafe) {
    if (tags.has("adventure") || tags.has("raw")) delta += 0.05;
  }

  // Soft cap — session never dominates stable taste
  delta = Math.max(-0.18, Math.min(0.18, delta));
  return { delta, reasons: reasons.slice(0, 3) };
}
