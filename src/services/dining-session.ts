import { uid } from "@/lib/utils";
import type { DiningSession, MenuAnalysis, MenuItem, RecommendMode } from "@/types";
import { emptySessionMealContext } from "@/types/preference-layers";

function normalizeName(name: string): string {
  return name.replace(/\s+/g, "").toLowerCase();
}

/** Merge new analysis items into existing list; prefer higher confidence */
export function dedupeMenuItems(existing: MenuItem[], incoming: MenuItem[]): MenuItem[] {
  const map = new Map<string, MenuItem>();
  for (const item of existing) {
    map.set(normalizeName(item.originalName), item);
  }
  for (const item of incoming) {
    const key = normalizeName(item.originalName);
    const prev = map.get(key);
    if (!prev || item.confidence >= prev.confidence) {
      map.set(key, { ...item, id: prev?.id ?? item.id });
    }
  }
  return [...map.values()];
}

export function createDiningSession(partial?: Partial<DiningSession>): DiningSession {
  const now = new Date().toISOString();
  return {
    id: uid("dining"),
    status: "active",
    restaurantName: partial?.restaurantName ?? "현재 식당",
    location: partial?.location,
    countryCode: partial?.countryCode ?? "JP",
    menuLocale: partial?.menuLocale ?? "ja",
    createdAt: now,
    updatedAt: now,
    memberCompanionIds: partial?.memberCompanionIds ?? [],
    scanIds: [],
    analyses: [],
    items: [],
    orderItemIds: [],
    orderQuantities: partial?.orderQuantities ?? {},
    compareItemIds: [],
    focusedMenuItemId: null,
    recommendMode: partial?.recommendMode ?? "balanced",
    messages: [],
    enrichmentStage: "fast",
    mealContext: partial?.mealContext ?? emptySessionMealContext(),
  };
}

/** Migrate older sessions missing orderQuantities */
export function ensureOrderQuantities(session: DiningSession): DiningSession {
  const quantities = { ...(session.orderQuantities ?? {}) };
  let changed = !session.orderQuantities;
  for (const id of session.orderItemIds) {
    if (!quantities[id] || quantities[id] < 1) {
      quantities[id] = 1;
      changed = true;
    }
  }
  for (const id of Object.keys(quantities)) {
    if (!session.orderItemIds.includes(id)) {
      delete quantities[id];
      changed = true;
    }
  }
  if (!changed) return session;
  return { ...session, orderQuantities: quantities };
}

export function appendAnalysisToSession(
  session: DiningSession,
  analysis: MenuAnalysis,
): DiningSession {
  const items = dedupeMenuItems(session.items, analysis.items);
  return {
    ...session,
    updatedAt: new Date().toISOString(),
    restaurantName:
      session.analyses.length === 0 && analysis.restaurantHint
        ? analysis.restaurantHint
        : session.restaurantName,
    menuLocale: analysis.locale || session.menuLocale,
    scanIds: [...session.scanIds, analysis.id],
    analyses: [...session.analyses, analysis],
    items,
    enrichmentStage: "fast",
  };
}

export function endDiningSession(session: DiningSession): DiningSession {
  return {
    ...session,
    status: "ended",
    updatedAt: new Date().toISOString(),
  };
}

export function setRecommendMode(session: DiningSession, mode: RecommendMode): DiningSession {
  return { ...session, recommendMode: mode, updatedAt: new Date().toISOString() };
}

export function toggleOrderInSession(session: DiningSession, itemId: string): DiningSession {
  const base = ensureOrderQuantities(session);
  const set = new Set(base.orderItemIds);
  const quantities = { ...base.orderQuantities };
  if (set.has(itemId)) {
    set.delete(itemId);
    delete quantities[itemId];
  } else {
    set.add(itemId);
    quantities[itemId] = 1;
  }
  return {
    ...base,
    orderItemIds: [...set],
    orderQuantities: quantities,
    focusedMenuItemId: itemId,
    updatedAt: new Date().toISOString(),
  };
}

export function setOrderQuantityInSession(
  session: DiningSession,
  itemId: string,
  qty: number,
): DiningSession {
  const base = ensureOrderQuantities(session);
  const quantities = { ...base.orderQuantities };
  const ids = new Set(base.orderItemIds);
  if (qty <= 0) {
    ids.delete(itemId);
    delete quantities[itemId];
  } else {
    ids.add(itemId);
    quantities[itemId] = Math.min(99, Math.floor(qty));
  }
  return {
    ...base,
    orderItemIds: base.orderItemIds.filter((id) => ids.has(id)).concat(
      [...ids].filter((id) => !base.orderItemIds.includes(id)),
    ),
    orderQuantities: quantities,
    focusedMenuItemId: itemId,
    updatedAt: new Date().toISOString(),
  };
}

export function getOrderQuantity(session: DiningSession, itemId: string): number {
  const q = ensureOrderQuantities(session).orderQuantities[itemId];
  return q && q > 0 ? q : session.orderItemIds.includes(itemId) ? 1 : 0;
}

export function toggleCompareInSession(session: DiningSession, itemId: string): DiningSession {
  const set = new Set(session.compareItemIds);
  if (set.has(itemId)) set.delete(itemId);
  else set.add(itemId);
  return {
    ...session,
    compareItemIds: [...set],
    focusedMenuItemId: itemId,
    updatedAt: new Date().toISOString(),
  };
}

export function markEnriched(session: DiningSession): DiningSession {
  return { ...session, enrichmentStage: "enriched", updatedAt: new Date().toISOString() };
}
