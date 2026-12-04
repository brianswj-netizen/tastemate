import {
  scoreForGroup,
  scoreForProfile,
  scoreMenuItem,
} from "@/services/recommendation";
import type {
  Companion,
  DiningSession,
  RecommendMode,
  ScoredRecommendation,
  UserProfile,
  ZeroPromptBoard,
} from "@/types";

export function buildZeroPromptBoard(
  session: DiningSession,
  profile: Pick<UserProfile, "preferences" | "restrictions" | "displayName" | "companions">,
  options?: { companionIds?: string[]; mode?: RecommendMode },
): ZeroPromptBoard {
  const mode = options?.mode ?? session.recommendMode;
  const companionIds = options?.companionIds ?? session.memberCompanionIds;
  const companions: Companion[] = profile.companions.filter((c) =>
    companionIds.includes(c.id),
  );

  const mealContext = session.mealContext;
  const personal = scoreForProfile(session.items, profile, mode, mealContext);
  const group =
    companions.length > 0
      ? scoreForGroup(session.items, profile, companions, mode, mealContext)
      : personal;

  const byId = new Map(personal.map((s) => [s.menuItemId, s]));

  const topPicks = personal.filter((s) => s.band !== "avoid").slice(0, 5);

  const companionFriendly = group
    .filter((s) => s.band === "great" || s.band === "good")
    .slice(0, 5);

  const adventurePicks = session.items
    .map((item) => {
      const tags = item.tags ?? [];
      const isAdv =
        tags.includes("adventure") ||
        tags.includes("raw") ||
        (item.spiceLevel ?? 0) >= 3;
      if (!isAdv) return null;
      return scoreMenuItem({
        item,
        preferences: profile.preferences,
        restrictions: profile.restrictions,
        mode: "adventure",
        mealContext,
      });
    })
    .filter((s): s is ScoredRecommendation => Boolean(s && s.band !== "avoid"))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const avoidOrCaution = personal
    .filter((s) => s.band === "avoid" || s.band === "caution")
    .slice(0, 6);

  // Ensure group metadata attached when relevant
  for (const g of group) {
    const p = byId.get(g.menuItemId);
    if (p && g.group) p.group = g.group;
  }

  return { topPicks, companionFriendly, adventurePicks, avoidOrCaution };
}

export function scoreMapForSession(
  session: DiningSession,
  profile: Pick<UserProfile, "preferences" | "restrictions">,
): Map<string, ScoredRecommendation> {
  const list = scoreForProfile(
    session.items,
    profile,
    session.recommendMode,
    session.mealContext,
  );
  return new Map(list.map((s) => [s.menuItemId, s]));
}
