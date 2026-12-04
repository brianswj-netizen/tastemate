import type { DiscoveryQuestion } from "@/types/discovery";
import { getFoodImage } from "@/data/food-images/registry";

/**
 * Step 1 mock pool: 18 image-balance questions.
 * Images from shared FOOD_IMAGE_REGISTRY (licensed Unsplash/Pexels).
 */
export const DISCOVERY_MOCK_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: "dq-01",
    prompt: { ko: "지금 더 땡기는 쪽은?", en: "Which are you craving more?" },
    optionA: {
      id: "sashimi",
      label: { ko: "회·사시미", en: "Sashimi" },
      image: getFoodImage("sashimi"),
      tags: ["raw", "seafood"],
    },
    optionB: {
      id: "steak",
      label: { ko: "스테이크", en: "Steak" },
      image: getFoodImage("steak"),
      tags: ["meat", "grilled"],
    },
  },
  {
    id: "dq-02",
    prompt: { ko: "어느 쪽이 더 끌리나요?", en: "Which pulls you in?" },
    optionA: {
      id: "ramen",
      label: { ko: "라멘", en: "Ramen" },
      image: getFoodImage("ramen"),
      tags: ["noodles", "umami"],
    },
    optionB: {
      id: "salad",
      label: { ko: "신선 샐러드", en: "Fresh salad" },
      image: getFoodImage("salad"),
      tags: ["vegetarian_lean", "fresh"],
    },
  },
  {
    id: "dq-03",
    prompt: { ko: "매운 음식 vs 담백한 음식", en: "Spicy vs mild" },
    optionA: {
      id: "spicy-stew",
      label: { ko: "매운 커리·찌개", en: "Spicy curry / stew" },
      image: getFoodImage("spicy-stew"),
      tags: ["spicy"],
    },
    optionB: {
      id: "mild-soup",
      label: { ko: "담백한 수프", en: "Mild soup" },
      image: getFoodImage("mild-soup"),
      tags: ["soft", "umami"],
    },
  },
  {
    id: "dq-04",
    prompt: { ko: "바삭 vs 부드러운 식감", en: "Crispy vs soft" },
    optionA: {
      id: "karaage",
      label: { ko: "가라아게·치킨", en: "Fried chicken" },
      image: getFoodImage("karaage"),
      tags: ["fried", "crispy", "meat"],
    },
    optionB: {
      id: "tofu",
      label: { ko: "부드러운 채소 보울", en: "Soft veggie bowl" },
      image: getFoodImage("tofu"),
      tags: ["soft", "vegetarian_lean"],
    },
  },
  {
    id: "dq-05",
    prompt: { ko: "해산물 vs 육류", en: "Seafood vs meat" },
    optionA: {
      id: "grilled-fish",
      label: { ko: "구운 연어·생선", en: "Grilled salmon" },
      image: getFoodImage("grilled-fish"),
      tags: ["seafood", "grilled"],
    },
    optionB: {
      id: "yakiniku",
      label: { ko: "야키니쿠·구운 고기", en: "Grilled beef" },
      image: getFoodImage("yakiniku"),
      tags: ["meat", "grilled"],
    },
  },
  {
    id: "dq-06",
    prompt: { ko: "발효 향 vs 깔끔한 맛", en: "Fermented vs clean" },
    optionA: {
      id: "natto",
      label: { ko: "절임·발효", en: "Pickles / fermented" },
      image: getFoodImage("natto"),
      tags: ["fermented"],
    },
    optionB: {
      id: "rice-bowl",
      label: { ko: "담백한 덮밥", en: "Clean rice bowl" },
      image: getFoodImage("rice-bowl"),
      tags: ["umami"],
    },
  },
  {
    id: "dq-07",
    prompt: { ko: "마늘·향신 vs 담백", en: "Garlicky vs plain" },
    optionA: {
      id: "garlic-dish",
      label: { ko: "마늘", en: "Garlic" },
      image: getFoodImage("garlic-dish"),
      tags: ["garlic"],
    },
    optionB: {
      id: "plain-grill",
      label: { ko: "담백한 구이", en: "Simple grill" },
      image: getFoodImage("plain-grill"),
      tags: ["grilled"],
    },
  },
  {
    id: "dq-08",
    prompt: { ko: "허브·잎채소 향?", en: "Leafy herbs?" },
    optionA: {
      id: "herb-heavy",
      label: { ko: "잎채소·허브", en: "Leafy greens / herbs" },
      image: getFoodImage("herb-heavy"),
      tags: ["cilantro"],
    },
    optionB: {
      id: "no-herb",
      label: { ko: "담백한 생선 플레이트", en: "Simple fish plate" },
      image: getFoodImage("no-herb"),
      tags: [],
    },
  },
  {
    id: "dq-09",
    prompt: { ko: "튀김 vs 삶·찜", en: "Fried vs steamed" },
    optionA: {
      id: "tempura",
      label: { ko: "새우 튀김", en: "Fried shrimp" },
      image: getFoodImage("tempura"),
      tags: ["fried", "crispy", "seafood"],
    },
    optionB: {
      id: "steamed-bun",
      label: { ko: "찐 만두", en: "Steamed dumpling" },
      image: getFoodImage("steamed-bun"),
      tags: ["soft"],
    },
  },
  {
    id: "dq-10",
    prompt: { ko: "치즈·크리미 vs 담백", en: "Creamy vs light" },
    optionA: {
      id: "cheese",
      label: { ko: "치즈", en: "Cheese" },
      image: getFoodImage("cheese"),
      tags: ["fatty", "soft"],
    },
    optionB: {
      id: "light-veg",
      label: { ko: "가벼운 채소", en: "Light veggies" },
      image: getFoodImage("light-veg"),
      tags: ["vegetarian_lean"],
    },
  },
  {
    id: "dq-11",
    prompt: { ko: "달콤한 맛 vs 짭짤한 맛", en: "Sweet vs savory" },
    optionA: {
      id: "sweet-glaze",
      label: { ko: "달콤한 페이스트리", en: "Sweet pastry" },
      image: getFoodImage("sweet-glaze"),
      tags: ["sweet"],
    },
    optionB: {
      id: "salty-umami",
      label: { ko: "짭짤 파스타", en: "Savory pasta" },
      image: getFoodImage("salty-umami"),
      tags: ["salty", "umami"],
    },
  },
  {
    id: "dq-12",
    prompt: { ko: "면 요리 vs 밥 요리", en: "Noodles vs rice" },
    optionA: {
      id: "udon",
      label: { ko: "면 요리", en: "Noodle soup" },
      image: getFoodImage("udon"),
      tags: ["chewy"],
    },
    optionB: {
      id: "donburi",
      label: { ko: "덮밥", en: "Rice bowl" },
      image: getFoodImage("donburi"),
      tags: [],
    },
  },
  {
    id: "dq-13",
    prompt: { ko: "매콤 튀김 vs 시원한 안주", en: "Spicy fry vs cool snack" },
    optionA: {
      id: "spicy-fry",
      label: { ko: "매콤 튀김", en: "Spicy fry" },
      image: getFoodImage("spicy-fry"),
      tags: ["spicy", "fried"],
    },
    optionB: {
      id: "edamame",
      label: { ko: "시원한 채소", en: "Cool greens" },
      image: getFoodImage("edamame"),
      tags: ["vegetarian_lean", "salty"],
    },
  },
  {
    id: "dq-14",
    prompt: { ko: "도전 고기 vs 익숙한 한 상", en: "Adventure meat vs safe classic" },
    optionA: {
      id: "offal",
      label: { ko: "꼬치·도전 고기", en: "Skewers / adventure" },
      image: getFoodImage("offal"),
      tags: ["meat", "adventure"],
    },
    optionB: {
      id: "safe-classic",
      label: { ko: "익숙한 한 상", en: "Safe classic" },
      image: getFoodImage("safe-classic"),
      tags: ["safe"],
    },
  },
  {
    id: "dq-15",
    prompt: { ko: "신맛·산미 vs 고소함", en: "Tangy vs nutty" },
    optionA: {
      id: "pickles",
      label: { ko: "절임·산미", en: "Pickles / tangy" },
      image: getFoodImage("pickles"),
      tags: ["sour", "fermented"],
    },
    optionB: {
      id: "sesame",
      label: { ko: "참깨·고소", en: "Sesame / nutty" },
      image: getFoodImage("sesame"),
      tags: ["fatty"],
    },
  },
  {
    id: "dq-16",
    prompt: { ko: "뜨거운 음식 vs 면 요리", en: "Hot meal vs noodles" },
    optionA: {
      id: "hot-pot",
      label: { ko: "뜨거운 커리·스튜", en: "Hot curry" },
      image: getFoodImage("hot-pot"),
      tags: ["umami"],
    },
    optionB: {
      id: "cold-noodles",
      label: { ko: "면 요리", en: "Noodles" },
      image: getFoodImage("cold-noodles"),
      tags: ["soft"],
    },
  },
  {
    id: "dq-17",
    prompt: { ko: "빵·밀가루 vs 쌀", en: "Bread vs rice" },
    optionA: {
      id: "bread",
      label: { ko: "빵", en: "Bread" },
      image: getFoodImage("bread"),
      tags: ["wheat"],
    },
    optionB: {
      id: "rice",
      label: { ko: "흰쌀밥", en: "Steamed rice" },
      image: getFoodImage("rice"),
      tags: [],
    },
  },
  {
    id: "dq-18",
    prompt: { ko: "디저트형 단맛 vs 짭짤 안주", en: "Dessert-sweet vs savory snack" },
    optionA: {
      id: "mochi",
      label: { ko: "케이크·디저트", en: "Cake / dessert" },
      image: getFoodImage("mochi"),
      tags: ["sweet", "soft"],
    },
    optionB: {
      id: "skewers",
      label: { ko: "꼬치 안주", en: "Skewers" },
      image: getFoodImage("skewers"),
      tags: ["salty", "grilled"],
    },
  },
];

export const DISCOVERY_SIGNUP_QUESTION_COUNT = 15;

export function getDiscoveryQuestionById(id: string): DiscoveryQuestion | undefined {
  return DISCOVERY_MOCK_QUESTIONS.find((q) => q.id === id);
}

export function getSignupDiscoveryQuestionIds(
  count = DISCOVERY_SIGNUP_QUESTION_COUNT,
): string[] {
  return DISCOVERY_MOCK_QUESTIONS.slice(0, Math.min(count, DISCOVERY_MOCK_QUESTIONS.length)).map(
    (q) => q.id,
  );
}

export function listDiscoveryFoodOptions() {
  return DISCOVERY_MOCK_QUESTIONS.flatMap((q) => [q.optionA, q.optionB]);
}
