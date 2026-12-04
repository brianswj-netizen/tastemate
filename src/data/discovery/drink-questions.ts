import type { DiscoveryQuestion, DiscoveryLocaleText } from "@/types/discovery";
import { getFoodImage } from "@/data/food-images/registry";

export type DrinkDimension =
  | "type"
  | "style"
  | "aroma"
  | "taste"
  | "abv"
  | "pairing";

export type DrinkQuestion = DiscoveryQuestion & {
  dimension: DrinkDimension;
};

function opt(
  id: string,
  label: DiscoveryLocaleText,
  imageId: string,
  tags?: string[],
) {
  return { id, label, image: getFoodImage(imageId), tags };
}

/** 14 drink balance questions — non-drinkers may skip entire track */
export const DRINK_QUESTIONS: DrinkQuestion[] = [
  {
    id: "dr-01",
    dimension: "type",
    prompt: { ko: "술 자리에서 더 가까운 쪽은?", en: "At drinks, which pulls you more?" },
    optionA: opt("beer", { ko: "맥주", en: "Beer" }, "beer", ["beer"]),
    optionB: opt("wine", { ko: "와인", en: "Wine" }, "wine", ["wine"]),
  },
  {
    id: "dr-02",
    dimension: "style",
    prompt: { ko: "와인 스타일", en: "Wine style" },
    optionA: opt("red", { ko: "레드", en: "Red wine" }, "red-wine", ["wine", "red"]),
    optionB: opt("white", { ko: "화이트", en: "White wine" }, "white-wine", ["wine", "white"]),
  },
  {
    id: "dr-03",
    dimension: "style",
    prompt: { ko: "맥주 스타일", en: "Beer style" },
    optionA: opt("lager", { ko: "라거·깔끔", en: "Lager / clean" }, "lager-beer", ["beer", "lager"]),
    optionB: opt("ipa", { ko: "IPA·홉", en: "IPA / hoppy" }, "ipa-beer", ["beer", "ipa"]),
  },
  {
    id: "dr-04",
    dimension: "type",
    prompt: { ko: "칵테일 vs 스트레이트", en: "Cocktail vs neat" },
    optionA: opt("cocktail", { ko: "칵테일", en: "Cocktail" }, "cocktail", ["cocktail"]),
    optionB: opt("neat", { ko: "스트레이트", en: "Neat spirit" }, "neat-spirit", ["spirit"]),
  },
  {
    id: "dr-05",
    dimension: "taste",
    prompt: { ko: "단맛 vs 드라이", en: "Sweet vs dry" },
    optionA: opt("sweet", { ko: "달콤한 한 잔", en: "Sweet drink" }, "cocktail", ["sweet"]),
    optionB: opt("dry", { ko: "드라이·담백", en: "Dry / crisp" }, "white-wine", ["dry"]),
  },
  {
    id: "dr-06",
    dimension: "aroma",
    prompt: { ko: "향의 방향", en: "Aroma direction" },
    optionA: opt("fruity", { ko: "과일 향", en: "Fruity" }, "champagne", ["aroma", "fruity"]),
    optionB: opt("oaky", { ko: "오크·스파이시", en: "Oak / spicy" }, "whiskey", ["aroma", "oak"]),
  },
  {
    id: "dr-07",
    dimension: "abv",
    prompt: { ko: "도수 선호", en: "ABV preference" },
    optionA: opt("low-abv", { ko: "낮은 도수", en: "Lower ABV" }, "beer", ["abv", "low"]),
    optionB: opt("high-abv", { ko: "높은 도수", en: "Higher ABV" }, "whiskey", ["abv", "high"]),
  },
  {
    id: "dr-08",
    dimension: "style",
    prompt: { ko: "스파클링?", en: "Sparkling?" },
    optionA: opt("sparkling", { ko: "스파클링", en: "Sparkling" }, "champagne", ["sparkling"]),
    optionB: opt("still", { ko: "스틸 와인", en: "Still wine" }, "red-wine", ["still"]),
  },
  {
    id: "dr-09",
    dimension: "pairing",
    prompt: { ko: "페어링 방식", en: "How do you pair?" },
    optionA: opt("with-food", { ko: "음식과 함께", en: "With food" }, "pairing-food", ["pairing"]),
    optionB: opt("solo-sip", { ko: "술만 즐기기", en: "Drink on its own" }, "drink-alone", ["solo"]),
  },
  {
    id: "dr-10",
    dimension: "type",
    prompt: { ko: "동아시아 술", en: "East Asian drinks" },
    optionA: opt("sake", { ko: "사케", en: "Sake" }, "sake", ["sake"]),
    optionB: opt("highball", { ko: "하이볼", en: "Highball" }, "highball", ["highball"]),
  },
  {
    id: "dr-11",
    dimension: "type",
    prompt: { ko: "식후 음료", en: "After-meal drink" },
    optionA: opt("coffee", { ko: "커피", en: "Coffee" }, "coffee", ["coffee"]),
    optionB: opt("tea", { ko: "차", en: "Tea" }, "tea", ["tea"]),
  },
  {
    id: "dr-12",
    dimension: "type",
    prompt: { ko: "논알콜 옵션", en: "Non-alcoholic option" },
    optionA: opt("soft", { ko: "탄산·소다", en: "Soda / soft drink" }, "softdrink", ["soft"]),
    optionB: opt("juice", { ko: "주스·논알콜", en: "Juice / NA" }, "non-alc", ["na"]),
  },
  {
    id: "dr-13",
    dimension: "pairing",
    prompt: { ko: "식사 중 기본 음료", en: "Default with the meal" },
    optionA: opt("alc-meal", { ko: "술과 함께", en: "With alcohol" }, "beer", ["meal"]),
    optionB: opt("na-meal", { ko: "논알콜·차", en: "NA / tea" }, "tea", ["meal", "na"]),
  },
  {
    id: "dr-14",
    dimension: "style",
    prompt: { ko: "익숙함 vs 로컬 스페셜", en: "Familiar vs local specialty" },
    optionA: opt("familiar", { ko: "익숙한 브랜드", en: "Familiar brand" }, "lager-beer", ["familiar"]),
    optionB: opt("local", { ko: "현지 스페셜", en: "Local specialty" }, "sake", ["local"]),
  },
];

export function getDrinkQuestionIds(): string[] {
  return DRINK_QUESTIONS.map((q) => q.id);
}

export function getDrinkQuestionById(id: string): DrinkQuestion | undefined {
  return DRINK_QUESTIONS.find((q) => q.id === id);
}
