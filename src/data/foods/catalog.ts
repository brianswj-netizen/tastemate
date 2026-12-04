import type { FoodRecord } from "@/types";
import { JP_FOODS } from "./jp-sample";

/** Placeholder slots so the catalog aims at ~120 foods (30 × JP/CN/FR/KR). */
function placeholders(
  country: FoodRecord["countryCode"],
  prefix: string,
  count: number,
  startIndex: number,
): FoodRecord[] {
  return Array.from({ length: count }, (_, i) => {
    const n = startIndex + i + 1;
    const id = `${prefix}-slot-${n}`;
    return {
      id,
      countryCode: country,
      slug: `${prefix}-slot-${n}`,
      names: {
        ko: `${country} 음식 슬롯 ${n}`,
        en: `${country} food slot ${n}`,
        local: `${country} slot ${n}`,
      },
      category: "placeholder",
      ingredients: [],
      cookingMethods: [],
      taste: {},
      spiceLevel: 0,
      texture: [],
      allergenPossible: [],
      similarIds: [],
      description: {
        brief: "Phase 2에서 채워질 예정입니다.",
        detailed: "카탈로그 구조 예약 슬롯입니다.",
        deep: "국가별 약 30종 목표를 위한 플레이스홀더입니다.",
      },
      filled: false,
    } satisfies FoodRecord;
  });
}

const jpPlaceholders = placeholders("JP", "jp", Math.max(0, 30 - JP_FOODS.length), JP_FOODS.length);
const cnFoods = placeholders("CN", "cn", 30, 0);
const frFoods = placeholders("FR", "fr", 30, 0);
const krFoods = placeholders("KR", "kr", 30, 0);

export const FOOD_CATALOG: FoodRecord[] = [
  ...JP_FOODS,
  ...jpPlaceholders,
  ...cnFoods,
  ...frFoods,
  ...krFoods,
];

export function getFoodById(id: string): FoodRecord | undefined {
  return FOOD_CATALOG.find((f) => f.id === id);
}

export function getFilledFoods(country?: FoodRecord["countryCode"]): FoodRecord[] {
  return FOOD_CATALOG.filter((f) => f.filled && (!country || f.countryCode === country));
}

export function catalogStats() {
  const byCountry = { JP: 0, CN: 0, FR: 0, KR: 0, OTHER: 0 };
  let filled = 0;
  for (const f of FOOD_CATALOG) {
    byCountry[f.countryCode] += 1;
    if (f.filled) filled += 1;
  }
  return { total: FOOD_CATALOG.length, filled, byCountry };
}
