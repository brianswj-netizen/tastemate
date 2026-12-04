import { avoidSelectedCount } from "@/services/avoid-foods";
import { discoveryAnsweredCount } from "@/services/discovery";
import { preferenceAnsweredCount } from "@/services/preference-balance";
import { normalizeMealContext } from "@/services/session-situations";
import type { DiningSession, PreferenceProvenance, UserProfile } from "@/types";
import type { DiscoveryProgress } from "@/types/discovery";

export type HubRowStatus = "empty" | "in_progress" | "done" | "skipped";

export type TasteHubRow = {
  id: string;
  status: HubRowStatus;
  detail?: string;
  /** explicit = user-declared; inferred = seed/default; none = N/A */
  provenance: PreferenceProvenance | "none";
  href: string;
};

export function trackStatus(
  status: string | undefined,
  answered = 0,
): HubRowStatus {
  if (status === "completed") return "done";
  if (status === "skipped") return "skipped";
  if (status === "in_progress" || answered > 0) return "in_progress";
  return "empty";
}

export function buildTasteHubRows(
  locale: string,
  profile: UserProfile,
  discovery: DiscoveryProgress | null,
  session: DiningSession | null,
): TasteHubRow[] {
  const base = `/${locale}`;
  const foodAnswered = discovery ? discoveryAnsweredCount(discovery) : 0;
  const drinkAnswered = discovery?.drink
    ? preferenceAnsweredCount(discovery.drink)
    : 0;
  const budgetAnswered = discovery?.budget
    ? preferenceAnsweredCount(discovery.budget)
    : 0;
  const avoidCount = discovery?.avoid ? avoidSelectedCount(discovery.avoid) : 0;
  const meal = session ? normalizeMealContext(session.mealContext) : null;

  const allergyCount =
    profile.restrictions.filter((r) => r.type === "allergy").length +
    profile.companions.reduce(
      (n, c) => n + c.restrictions.filter((r) => r.type === "allergy").length,
      0,
    );
  const hasExplicitPrefs = Object.values(profile.preferenceProvenance ?? {}).some(
    (p) => p === "explicit",
  );
  const foodProvenance: PreferenceProvenance =
    foodAnswered > 0 || hasExplicitPrefs ? "explicit" : "inferred";

  return [
    {
      id: "food",
      status: trackStatus(discovery?.status, foodAnswered),
      detail: foodAnswered ? `${foodAnswered}` : undefined,
      provenance: foodProvenance,
      href: `${base}/discovery`,
    },
    {
      id: "avoid",
      status: trackStatus(discovery?.avoid?.status, avoidCount),
      detail: avoidCount ? `${avoidCount}` : undefined,
      provenance: avoidCount > 0 ? "explicit" : "none",
      href: `${base}/discovery/avoid`,
    },
    {
      id: "drink",
      status: trackStatus(discovery?.drink?.status, drinkAnswered),
      detail: drinkAnswered ? `${drinkAnswered}` : undefined,
      provenance:
        drinkAnswered > 0 || discovery?.drink?.status === "skipped"
          ? "explicit"
          : "none",
      href: `${base}/discovery/drink`,
    },
    {
      id: "budget",
      status: trackStatus(discovery?.budget?.status, budgetAnswered),
      detail:
        discovery?.budgetScaffold?.relativeBand ??
        (budgetAnswered ? `${budgetAnswered}` : undefined),
      provenance: budgetAnswered > 0 ? "explicit" : "none",
      href: `${base}/discovery/budget`,
    },
    {
      id: "situation",
      status: meal
        ? meal.status === "skipped"
          ? "skipped"
          : meal.status === "answered"
            ? "done"
            : "empty"
        : "empty",
      detail: meal?.situationIds.length
        ? meal.situationIds.join(",")
        : undefined,
      provenance: meal?.status === "answered" ? "explicit" : "none",
      href: `${base}/session/situation`,
    },
    {
      id: "allergies",
      status: allergyCount > 0 ? "done" : "empty",
      detail: allergyCount ? `${allergyCount}` : undefined,
      provenance: allergyCount > 0 ? "explicit" : "none",
      href: `${base}/my#allergies`,
    },
    {
      id: "companions",
      status: profile.companions.length > 0 ? "done" : "empty",
      detail: profile.companions.length
        ? `${profile.companions.length}`
        : undefined,
      provenance: profile.companions.length > 0 ? "explicit" : "none",
      href: `${base}/my#companions`,
    },
    {
      id: "language",
      status: "done",
      detail: profile.languageSettings.uiLocale,
      provenance: "explicit",
      href: `${base}/my#language`,
    },
  ];
}
