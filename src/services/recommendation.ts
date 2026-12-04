import { getFoodById } from "@/data/foods/catalog";
import { sessionSituationScoreDelta } from "@/services/session-situations";
import type {
  Companion,
  DietaryRestriction,
  MenuItem,
  PreferenceMap,
  RecommendMode,
  ScoredRecommendation,
  UserProfile,
} from "@/types";
import type { SessionMealContext } from "@/types/preference-layers";

export type ScoreInput = {
  item: MenuItem;
  preferences: PreferenceMap;
  restrictions: DietaryRestriction[];
  mode: RecommendMode;
  /** Session layer only — never written back to stable prefs */
  mealContext?: SessionMealContext | null;
};

function restrictionBlocks(
  ingredientKeys: string[],
  allergenHints: string[],
  restrictions: DietaryRestriction[],
): string[] {
  const haystack = new Set(
    [...ingredientKeys, ...allergenHints].map((s) => s.toLowerCase()),
  );
  const blocked: string[] = [];
  for (const r of restrictions) {
    if (r.type !== "allergy" && r.type !== "diet") continue;
    for (const key of r.ingredientKeys) {
      if (haystack.has(key.toLowerCase())) {
        blocked.push(r.label);
        break;
      }
    }
  }
  return blocked;
}

function preferenceAlignment(prefs: PreferenceMap, foodTaste: PreferenceMap): number {
  let score = 0;
  let weighed = 0;
  for (const [dim, foodVal] of Object.entries(foodTaste) as [keyof PreferenceMap, number | null | undefined][]) {
    if (foodVal == null) continue;
    const userVal = prefs[dim];
    // null / undefined preference = unknown → skip (unknown ≠ neutral 0)
    if (userVal === null || userVal === undefined) continue;
    weighed += 1;
    // Prefer when signs align; penalize when user dislikes what food has strongly
    const contrib = userVal * (foodVal / 2);
    score += contrib;
  }
  if (weighed === 0) return 0.15; // mild prior when no overlapping known prefs
  return score / weighed;
}

function modeAdjust(mode: RecommendMode, item: MenuItem, spice: number, tags: string[]): number {
  const adventure = tags.includes("adventure") || tags.includes("raw") || item.category === "raw";
  if (mode === "safe") {
    let adj = 0;
    if (spice >= 3) adj -= 0.35;
    if (adventure) adj -= 0.4;
    if (item.unverified) adj -= 0.15;
    return adj;
  }
  if (mode === "adventure") {
    let adj = 0;
    if (adventure) adj += 0.25;
    if (spice >= 3) adj += 0.1;
    return adj;
  }
  // balanced
  if (spice >= 4) return -0.1;
  if (item.unverified) return -0.05;
  return 0;
}

function toBand(score: number, blocked: boolean): ScoredRecommendation["band"] {
  if (blocked || score <= 0) return "avoid";
  if (score >= 0.65) return "great";
  if (score >= 0.4) return "good";
  if (score >= 0.2) return "ok";
  return "caution";
}

/** Pure scoring — used by UI and unit tests */
export function scoreMenuItem(input: ScoreInput): ScoredRecommendation {
  const { item, preferences, restrictions, mode, mealContext } = input;
  const food = item.foodId ? getFoodById(item.foodId) : undefined;
  const ingredients = food?.ingredients ?? [];
  const allergenHints = [
    ...(item.allergenHints ?? []),
    ...(food?.allergenPossible ?? []),
  ];
  const blocked = restrictionBlocks(ingredients, allergenHints, restrictions);
  if (blocked.length) {
    return {
      menuItemId: item.id,
      foodId: item.foodId ?? null,
      score: 0,
      band: "avoid",
      reasons: [],
      warnings: blocked.map((b) => `제한/알레르기 가능: ${b} — 식당에서 확인하세요`),
    };
  }

  const taste = food?.taste ?? {};
  const spice = item.spiceLevel ?? food?.spiceLevel ?? 0;
  const tags = item.tags ?? [];
  let raw = 0.45 + preferenceAlignment(preferences, taste);
  raw += modeAdjust(mode, item, spice, tags);

  const sessionAdj = sessionSituationScoreDelta(item, mealContext);
  raw += sessionAdj.delta;

  // Confidence soft factor
  raw *= 0.85 + 0.15 * item.confidence;
  const score = Math.max(0, Math.min(1, raw));

  const reasons: string[] = [];
  if (preferenceAlignment(preferences, taste) > 0.2) {
    reasons.push("취향과 잘 맞는 맛 프로필");
  }
  if (mode === "safe" && spice <= 1 && !tags.includes("raw")) {
    reasons.push("Safe 모드에서 비교적 부담이 적은 선택");
  }
  if (mode === "adventure" && (tags.includes("adventure") || tags.includes("raw"))) {
    reasons.push("Adventure 모드에 맞는 새로운 경험");
  }
  if (sessionAdj.reasons.length) {
    reasons.push("오늘 식사 상황 반영");
  }
  if (!food) {
    reasons.push("메뉴판 정보만 있음 — 상세는 미확인");
  }

  const warnings: string[] = [];
  if (item.unverified) warnings.push("일부 정보가 미확인입니다");
  if (allergenHints.length) {
    warnings.push(`알레르기 가능(추정): ${allergenHints.join(", ")} — 식당 확인 필요`);
  }
  if (spice >= 3) warnings.push("매운맛이 있을 수 있습니다");

  return {
    menuItemId: item.id,
    foodId: item.foodId ?? null,
    score,
    band: toBand(score, false),
    reasons,
    warnings,
  };
}

export function scoreForProfile(
  items: MenuItem[],
  profile: Pick<UserProfile, "preferences" | "restrictions">,
  mode: RecommendMode,
  mealContext?: SessionMealContext | null,
): ScoredRecommendation[] {
  return items
    .map((item) =>
      scoreMenuItem({
        item,
        preferences: profile.preferences,
        restrictions: profile.restrictions,
        mode,
        mealContext,
      }),
    )
    .sort((a, b) => b.score - a.score);
}

export function scoreForGroup(
  items: MenuItem[],
  self: Pick<UserProfile, "preferences" | "restrictions" | "displayName">,
  companions: Companion[],
  mode: RecommendMode,
  mealContext?: SessionMealContext | null,
): ScoredRecommendation[] {
  const people: { name: string; preferences: PreferenceMap; restrictions: DietaryRestriction[] }[] =
    [
      {
        name: self.displayName || "Me",
        preferences: self.preferences,
        restrictions: self.restrictions,
      },
      ...companions.map((c) => ({
        name: c.name,
        preferences: c.preferences,
        restrictions: c.restrictions,
      })),
    ];

  return items
    .map((item) => {
      const personal = people.map((p) => ({
        name: p.name,
        result: scoreMenuItem({
          item,
          preferences: p.preferences,
          restrictions: p.restrictions,
          mode,
          mealContext,
        }),
      }));
      const blockedBy = personal
        .filter((p) => p.result.band === "avoid" || p.result.score === 0)
        .map((p) => p.name);
      const scores = personal.map((p) => p.result.score);
      const average = scores.reduce((a, b) => a + b, 0) / scores.length;
      const minimum = Math.min(...scores);
      // Allergy hard-fail for anyone → group avoid
      if (blockedBy.length) {
        return {
          menuItemId: item.id,
          foodId: item.foodId ?? null,
          score: 0,
          band: "avoid" as const,
          reasons: [],
          warnings: [`그룹 제한: ${blockedBy.join(", ")}`],
          group: { average: 0, minimum: 0, blockedBy },
        };
      }
      const score = 0.6 * average + 0.4 * minimum;
      return {
        menuItemId: item.id,
        foodId: item.foodId ?? null,
        score,
        band: toBand(score, false),
        reasons: [`그룹 평균 ${(average * 100).toFixed(0)}점 · 최저 ${(minimum * 100).toFixed(0)}점`],
        warnings: personal.flatMap((p) => p.result.warnings).slice(0, 3),
        group: { average, minimum, blockedBy },
      };
    })
    .sort((a, b) => b.score - a.score);
}

export class RecommendationService {
  scorePersonal(
    items: MenuItem[],
    profile: Pick<UserProfile, "preferences" | "restrictions">,
    mode: RecommendMode = "balanced",
    mealContext?: SessionMealContext | null,
  ) {
    return scoreForProfile(items, profile, mode, mealContext);
  }

  scoreGroup(
    items: MenuItem[],
    self: Pick<UserProfile, "preferences" | "restrictions" | "displayName">,
    companions: Companion[],
    mode: RecommendMode = "balanced",
    mealContext?: SessionMealContext | null,
  ) {
    return scoreForGroup(items, self, companions, mode, mealContext);
  }
}

export const recommendationService = new RecommendationService();
