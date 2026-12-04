import type { DiscoveryQuestion, DiscoveryLocaleText } from "@/types/discovery";
import { getFoodImage } from "@/data/food-images/registry";

export type BudgetDimension =
  | "value"
  | "usual"
  | "special"
  | "alcohol"
  | "fine_dining"
  | "context";

export type BudgetQuestion = DiscoveryQuestion & {
  dimension: BudgetDimension;
  /** Hints for later country+situation pricing */
  pricingHints?: {
    situationKeys?: string[];
    bandIfPreferA?: "value" | "mid" | "premium";
    bandIfPreferB?: "value" | "mid" | "premium";
  };
};

function opt(
  id: string,
  label: DiscoveryLocaleText,
  imageId: string,
  tags?: string[],
) {
  return { id, label, image: getFoodImage(imageId), tags };
}

/** 9 budget balance questions — relative prefs; absolute FX later via scaffold */
export const BUDGET_QUESTIONS: BudgetQuestion[] = [
  {
    id: "bg-01",
    dimension: "value",
    prompt: { ko: "평소 가치관", en: "Usual value mindset" },
    optionA: opt("thrifty", { ko: "가성비 우선", en: "Value first" }, "budget-value", ["value"]),
    optionB: opt("premium", { ko: "퀄리티 우선", en: "Quality first" }, "budget-premium", ["premium"]),
    pricingHints: { bandIfPreferA: "value", bandIfPreferB: "premium" },
  },
  {
    id: "bg-02",
    dimension: "usual",
    prompt: { ko: "평일 보통 식사", en: "Usual weekday meal" },
    optionA: opt("casual", { ko: "캐주얼·가벼운", en: "Casual / light" }, "budget-lunch", ["usual"]),
    optionB: opt("sitdown", { ko: "제대로 앉아서", en: "Proper sit-down" }, "budget-dinner", ["usual"]),
    pricingHints: {
      situationKeys: ["solo_lunch", "weekday_dinner"],
      bandIfPreferA: "value",
      bandIfPreferB: "mid",
    },
  },
  {
    id: "bg-03",
    dimension: "special",
    prompt: { ko: "특별한 날", en: "Special occasion" },
    optionA: opt("still-careful", { ko: "그래도 신중히", en: "Still careful" }, "budget-street", ["special"]),
    optionB: opt("splash", { ko: "마음껏 쓰기", en: "Happy to splash" }, "budget-fine", ["special"]),
    pricingHints: {
      situationKeys: ["date_night", "celebration"],
      bandIfPreferA: "mid",
      bandIfPreferB: "premium",
    },
  },
  {
    id: "bg-04",
    dimension: "alcohol",
    prompt: { ko: "술 예산", en: "Alcohol budget" },
    optionA: opt("alc-included", { ko: "식사에 포함", en: "Included with meal" }, "beer", ["alcohol"]),
    optionB: opt("alc-extra", { ko: "별도 예산", en: "Separate budget" }, "wine", ["alcohol"]),
  },
  {
    id: "bg-05",
    dimension: "fine_dining",
    prompt: { ko: "파인 다이닝 관심", en: "Fine dining interest" },
    optionA: opt("casual-only", { ko: "캐주얼 위주", en: "Mostly casual" }, "budget-street", ["fine"]),
    optionB: opt("fine-ok", { ko: "파인 다이닝 OK", en: "Fine dining OK" }, "budget-fine", ["fine"]),
    pricingHints: { bandIfPreferA: "value", bandIfPreferB: "premium" },
  },
  {
    id: "bg-06",
    dimension: "context",
    prompt: { ko: "여행 중 점심", en: "Travel lunch" },
    optionA: opt("street", { ko: "길거리·로컬", en: "Street / local" }, "budget-street", ["travel"]),
    optionB: opt("cafe", { ko: "카페·레스토랑", en: "Cafe / restaurant" }, "budget-lunch", ["travel"]),
    pricingHints: { situationKeys: ["travel_street", "travel_lunch"] },
  },
  {
    id: "bg-07",
    dimension: "context",
    prompt: { ko: "주문 방식", en: "Ordering style" },
    optionA: opt("share", { ko: "나눠 먹기", en: "Share plates" }, "budget-share", ["share"]),
    optionB: opt("solo", { ko: "각자 주문", en: "Individual orders" }, "budget-solo", ["solo"]),
    pricingHints: { situationKeys: ["group_share", "solo"] },
  },
  {
    id: "bg-08",
    dimension: "usual",
    prompt: { ko: "한 끼 기대 수준", en: "Meal expectation" },
    optionA: opt("fill", { ko: "배부르면 OK", en: "Filling is enough" }, "budget-value", ["expect"]),
    optionB: opt("experience", { ko: "경험·플레이팅", en: "Experience / plating" }, "budget-fine", ["expect"]),
    pricingHints: { bandIfPreferA: "value", bandIfPreferB: "premium" },
  },
  {
    id: "bg-09",
    dimension: "special",
    prompt: { ko: "비즈니스·접대", en: "Business / hosting" },
    optionA: opt("modest", { ko: "무난한 선", en: "Keep it modest" }, "budget-dinner", ["biz"]),
    optionB: opt("impress", { ko: "인상 남기기", en: "Make an impression" }, "budget-premium", ["biz"]),
    pricingHints: {
      situationKeys: ["business_dinner"],
      bandIfPreferA: "mid",
      bandIfPreferB: "premium",
    },
  },
];

export function getBudgetQuestionIds(): string[] {
  return BUDGET_QUESTIONS.map((q) => q.id);
}

export function getBudgetQuestionById(id: string): BudgetQuestion | undefined {
  return BUDGET_QUESTIONS.find((q) => q.id === id);
}
