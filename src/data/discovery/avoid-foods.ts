import type { AvoidFoodItem } from "@/types/discovery";
import { getFoodImage } from "@/data/food-images/registry";

/** ~20 food/ingredient photos for dislike/avoid grid (shared registry). */
export const AVOID_FOOD_CATALOG: AvoidFoodItem[] = [
  {
    id: "av-cilantro",
    label: { ko: "잎채소·허브", en: "Leafy herbs" },
    image: getFoodImage("cilantro"),
    kind: "ingredient",
    tags: ["cilantro", "herb"],
  },
  {
    id: "av-raw-fish",
    label: { ko: "회·사시미", en: "Raw fish" },
    image: getFoodImage("raw-fish"),
    kind: "food",
    tags: ["raw", "seafood"],
  },
  {
    id: "av-organ",
    label: { ko: "꼬치·도전 고기", en: "Adventure skewers" },
    image: getFoodImage("organ"),
    kind: "food",
    tags: ["meat"],
  },
  {
    id: "av-natto",
    label: { ko: "절임·발효", en: "Pickles / fermented" },
    image: getFoodImage("natto"),
    kind: "food",
    tags: ["fermented"],
  },
  {
    id: "av-blue-cheese",
    label: { ko: "치즈", en: "Cheese" },
    image: getFoodImage("blue-cheese"),
    kind: "food",
    tags: ["dairy", "fermented"],
  },
  {
    id: "av-oyster",
    label: { ko: "조개·해산물", en: "Shellfish platter" },
    image: getFoodImage("oyster"),
    kind: "food",
    tags: ["seafood", "shellfish"],
  },
  {
    id: "av-anchovy",
    label: { ko: "강한 생선", en: "Strong fish" },
    image: getFoodImage("anchovy"),
    kind: "ingredient",
    tags: ["seafood", "salty"],
  },
  {
    id: "av-liver",
    label: { ko: "진한 고기 구이", en: "Heavy grilled meat" },
    image: getFoodImage("liver"),
    kind: "food",
    tags: ["meat"],
  },
  {
    id: "av-eggplant",
    label: { ko: "가지", en: "Eggplant" },
    image: getFoodImage("eggplant"),
    kind: "ingredient",
    tags: ["vegetable"],
  },
  {
    id: "av-mushroom",
    label: { ko: "버섯", en: "Mushrooms" },
    image: getFoodImage("mushroom"),
    kind: "ingredient",
    tags: ["umami"],
  },
  {
    id: "av-spicy",
    label: { ko: "매운 고추·커리", en: "Hot chili / curry" },
    image: getFoodImage("spicy"),
    kind: "ingredient",
    tags: ["spicy"],
  },
  {
    id: "av-garlic",
    label: { ko: "마늘", en: "Garlic" },
    image: getFoodImage("garlic"),
    kind: "ingredient",
    tags: ["garlic"],
  },
  {
    id: "av-onion",
    label: { ko: "생양파", en: "Raw onion" },
    image: getFoodImage("onion"),
    kind: "ingredient",
    tags: [],
  },
  {
    id: "av-pickle",
    label: { ko: "절임·피클", en: "Pickles" },
    image: getFoodImage("pickle"),
    kind: "food",
    tags: ["sour", "fermented"],
  },
  {
    id: "av-lamb",
    label: { ko: "양고기·붉은 고기", en: "Lamb / red meat" },
    image: getFoodImage("lamb"),
    kind: "food",
    tags: ["meat"],
  },
  {
    id: "av-tofu",
    label: { ko: "두부·식물성 보울", en: "Tofu / plant bowl" },
    image: getFoodImage("avoid-tofu"),
    kind: "food",
    tags: ["soy"],
  },
  {
    id: "av-sesame",
    label: { ko: "참깨", en: "Sesame" },
    image: getFoodImage("avoid-sesame"),
    kind: "ingredient",
    tags: ["sesame"],
  },
  {
    id: "av-coconut",
    label: { ko: "크리미 디저트", en: "Creamy dessert" },
    image: getFoodImage("coconut"),
    kind: "ingredient",
    tags: [],
  },
  {
    id: "av-fried",
    label: { ko: "기름진 튀김", en: "Heavy fry" },
    image: getFoodImage("fried"),
    kind: "food",
    tags: ["fried"],
  },
  {
    id: "av-seaweed",
    label: { ko: "해조·잎채소", en: "Seaweed / greens" },
    image: getFoodImage("seaweed"),
    kind: "ingredient",
    tags: ["seafood"],
  },
];

export function getAvoidFoodById(id: string): AvoidFoodItem | undefined {
  return AVOID_FOOD_CATALOG.find((i) => i.id === id);
}

export function listAvoidFoodIds(): string[] {
  return AVOID_FOOD_CATALOG.map((i) => i.id);
}
