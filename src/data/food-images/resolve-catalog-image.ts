import { getFoodImage } from "@/data/food-images/registry";
import type { FoodRecord } from "@/types";
import type { FoodImageRegistryEntry } from "@/types/food-image";

/**
 * Map catalog food ids/slugs → shared FOOD_IMAGE_REGISTRY keys.
 * Never invents "verified" — uses registry statuses as-is.
 */
const CATALOG_TO_REGISTRY: Record<string, string> = {
  "jp-edamame": "edamame",
  edamame: "edamame",
  "jp-hiyayakko": "tofu",
  hiyayakko: "tofu",
  "jp-karaage": "karaage",
  karaage: "karaage",
  "jp-yakitori-negima": "skewers",
  "yakitori-negima": "skewers",
  "jp-sashimi-moriawase": "sashimi",
  "sashimi-moriawase": "sashimi",
  "jp-sushi-nigiri": "sashimi",
  "sushi-nigiri": "sashimi",
  "jp-takoyaki": "fried",
  takoyaki: "fried",
  "jp-okonomiyaki": "salty-umami",
  okonomiyaki: "salty-umami",
  "jp-ramen-shoyu": "ramen",
  "ramen-shoyu": "ramen",
  "jp-gyoza": "steamed-bun",
  gyoza: "steamed-bun",
  "jp-miso-soup": "mild-soup",
  "miso-soup": "mild-soup",
  "jp-tonkatsu": "fried",
  tonkatsu: "fried",
  "jp-kushikatsu": "skewers",
  kushikatsu: "skewers",
  "jp-chawanmushi": "mild-soup",
  chawanmushi: "mild-soup",
  "jp-agedashi-tofu": "tofu",
  "agedashi-tofu": "tofu",
  "jp-nasu-miso": "eggplant",
  "nasu-dengaku": "eggplant",
  "jp-basashi": "raw-fish",
  basashi: "raw-fish",
  "jp-mentaiko": "salty-umami",
  mentaiko: "salty-umami",
  "jp-oshinko": "pickles",
  oshinko: "pickles",
  "jp-sake-kasu-nabe": "hot-pot",
  "nabe-assort": "hot-pot",
};

const CATEGORY_FALLBACK: Record<string, string> = {
  otsumami: "edamame",
  fried: "fried",
  grill: "yakiniku",
  raw: "sashimi",
  sushi: "sashimi",
  street: "fried",
  noodles: "ramen",
  soup: "mild-soup",
  steam: "steamed-bun",
  side: "pickles",
  hotpot: "hot-pot",
  don: "donburi",
  bowl: "rice-bowl",
};

function registryKeyCandidates(food: Pick<FoodRecord, "id" | "slug" | "category">): string[] {
  const keys: string[] = [];
  const push = (k?: string) => {
    if (k && !keys.includes(k)) keys.push(k);
  };
  push(CATALOG_TO_REGISTRY[food.id]);
  push(CATALOG_TO_REGISTRY[food.slug]);
  push(food.id);
  push(food.slug);
  // jp-karaage → karaage
  if (food.id.includes("-")) push(food.id.split("-").slice(1).join("-"));
  push(CATEGORY_FALLBACK[food.category]);
  return keys;
}

/** Resolve Explore/list thumbnail from shared registry (pending_unverified | placeholder). */
export function resolveCatalogFoodImage(
  food: Pick<FoodRecord, "id" | "slug" | "category">,
): FoodImageRegistryEntry {
  for (const key of registryKeyCandidates(food)) {
    const entry = getFoodImage(key);
    if (entry.source !== "placeholder" && entry.url.startsWith("http")) {
      return entry;
    }
    // Keep explicit placeholder (e.g. mushroom) if that was the mapped key
    if (entry.verificationStatus === "placeholder" && CATALOG_TO_REGISTRY[food.id] === key) {
      return entry;
    }
  }
  return getFoodImage(food.id);
}
