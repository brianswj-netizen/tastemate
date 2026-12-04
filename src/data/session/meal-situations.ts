import type { MealSituationDef, MealSituationId } from "@/types/preference-layers";
import { MEAL_SITUATION_IDS } from "@/types/preference-layers";

export const MEAL_SITUATION_CATALOG: MealSituationDef[] = [
  {
    id: "date",
    label: { ko: "데이트", en: "Date" },
    scoreHints: { leanAdventure: true, boostTags: ["share"], penalizeTags: [] },
  },
  {
    id: "value",
    label: { ko: "가성비", en: "Value" },
    scoreHints: { preferLowPrice: true, boostCategories: ["otsumami", "side", "noodles"] },
  },
  {
    id: "gourmet",
    label: { ko: "미식", en: "Gourmet" },
    scoreHints: { leanAdventure: true, boostTags: ["adventure"] },
  },
  {
    id: "hangover",
    label: { ko: "해장", en: "Hangover" },
    scoreHints: {
      preferMildSpice: true,
      boostCategories: ["soup", "noodles"],
      boostTags: ["soft"],
      leanSafe: true,
    },
  },
  {
    id: "business",
    label: { ko: "비즈니스", en: "Business" },
    scoreHints: { leanSafe: true, penalizeTags: ["raw", "adventure"] },
  },
  {
    id: "everyday",
    label: { ko: "평소", en: "Everyday" },
    scoreHints: { preferLowPrice: true },
  },
  {
    id: "special",
    label: { ko: "특별한 날", en: "Special day" },
    scoreHints: { leanAdventure: true },
  },
  {
    id: "family",
    label: { ko: "가족", en: "Family" },
    scoreHints: { leanSafe: true, preferMildSpice: true, penalizeTags: ["adventure"] },
  },
  {
    id: "solo",
    label: { ko: "혼밥", en: "Solo" },
    scoreHints: { preferLowPrice: true, boostCategories: ["noodles", "don", "bowl"] },
  },
  {
    id: "friends",
    label: { ko: "친구", en: "Friends" },
    scoreHints: { boostCategories: ["otsumami", "fried", "grill"], boostTags: ["share"] },
  },
  {
    id: "light",
    label: { ko: "간단", en: "Light / simple" },
    scoreHints: {
      preferLowPrice: true,
      leanSafe: true,
      boostCategories: ["otsumami", "side", "soup"],
      preferMildSpice: true,
    },
  },
];

export function getMealSituationById(id: string): MealSituationDef | undefined {
  return MEAL_SITUATION_CATALOG.find((s) => s.id === id);
}

export function isMealSituationId(id: string): id is MealSituationId {
  return (MEAL_SITUATION_IDS as readonly string[]).includes(id);
}

export function labelForSituation(
  id: MealSituationId,
  locale: "ko" | "en",
): string {
  return getMealSituationById(id)?.label[locale] ?? id;
}
