import type { FoodImageRegistryEntry } from "@/types/food-image";
import { FOOD_IMAGE_AUDIT_AT } from "@/types/food-image";

function u(
  foodId: string,
  photoId: string,
  photographer: string,
  depictedFoodName: string,
  note?: string,
): FoodImageRegistryEntry {
  return {
    foodId,
    url: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=640&h=480&q=75`,
    source: "unsplash",
    license: "Unsplash License",
    photographer,
    pageUrl: `https://unsplash.com/photos/${photoId}`,
    depictedFoodName,
    verificationStatus: "pending_unverified",
    verifiedAt: FOOD_IMAGE_AUDIT_AT,
    verificationNote:
      note ??
      "Visual thumb review only — paid Vision/OpenAI not used (pending explicit approval).",
  };
}

function p(
  foodId: string,
  pexelsId: number,
  photographer: string,
  depictedFoodName: string,
  note?: string,
): FoodImageRegistryEntry {
  return {
    foodId,
    url: `https://images.pexels.com/photos/${pexelsId}/pexels-photo-${pexelsId}.jpeg?auto=compress&cs=tinysrgb&w=640&h=480&fit=crop`,
    source: "pexels",
    license: "Pexels License",
    photographer,
    pageUrl: `https://www.pexels.com/photo/${pexelsId}/`,
    depictedFoodName,
    verificationStatus: "pending_unverified",
    verifiedAt: FOOD_IMAGE_AUDIT_AT,
    verificationNote:
      note ??
      "Visual thumb review only — paid Vision/OpenAI not used (pending explicit approval).",
  };
}

/**
 * Shared food image registry (Discovery balance + avoid grid + future reuse).
 * All statuses are pending_unverified: no paid Vision/OpenAI this run.
 */
export const FOOD_IMAGE_REGISTRY: Record<string, FoodImageRegistryEntry> = {
  // —— Balance pairs (unique foodIds) ——
  sashimi: u(
    "sashimi",
    "photo-1579584425555-c3ce17fd4351",
    "Fernando Andrade",
    "Assorted sushi / sashimi platter",
  ),
  steak: u(
    "steak",
    "photo-1600891964092-4316c288032e",
    "Amirali Mirhashemian",
    "Grilled steak",
  ),
  ramen: u(
    "ramen",
    "photo-1569718212165-3a8278d5f624",
    "Diogo Nunes",
    "Shrimp ramen bowl",
  ),
  salad: u(
    "salad",
    "photo-1512621776951-a57141f2eefd",
    "Anna Pelzer",
    "Fresh green salad",
  ),
  "spicy-stew": u(
    "spicy-stew",
    "photo-1455619452474-d2be8b1e70cd",
    "Unsplash contributor",
    "Thai red curry (spicy stew)",
    "Replaced pho mismatch; depicts spicy Thai curry.",
  ),
  "mild-soup": u(
    "mild-soup",
    "photo-1547592166-23ac45744acd",
    "Karolina Grabowska",
    "Creamy tomato / vegetable soup",
  ),
  karaage: u(
    "karaage",
    "photo-1626645738196-c2a7c87a8f58",
    "Chad Montano",
    "Fried chicken",
  ),
  tofu: p(
    "tofu",
    1640777,
    "Pexels contributor",
    "Roasted vegetable grain bowl (soft veg / plant-forward)",
    "Exact silky tofu photo unavailable in audit set; plant-forward bowl used. Label kept soft/veg lean.",
  ),
  "grilled-fish": u(
    "grilled-fish",
    "photo-1519708227418-c8fd9a32b7a2",
    "David Clode",
    "Pan-seared salmon fillet",
  ),
  yakiniku: u(
    "yakiniku",
    "photo-1558030006-450675393462",
    "Alex Haney",
    "Grilled sliced beef",
  ),
  natto: u(
    "natto",
    "photo-1607305387299-a3d9611cd469",
    "Louis Hansel",
    "Pickled / fermented vegetables",
    "Natto photo unavailable; pickled vegetables used for fermented axis (label aligned).",
  ),
  "rice-bowl": u(
    "rice-bowl",
    "photo-1512058564366-18510be2db19",
    "Davide Cantelli",
    "Rice bowl with toppings",
  ),
  "garlic-dish": p(
    "garlic-dish",
    928251,
    "Pexels contributor",
    "Whole garlic bulbs",
  ),
  "plain-grill": u(
    "plain-grill",
    "photo-1544025162-d76694265947",
    "Unsplash contributor",
    "BBQ ribs (grilled meat)",
  ),
  "herb-heavy": u(
    "herb-heavy",
    "photo-1576045057995-568f588f82fb",
    "Unsplash contributor",
    "Fresh spinach / leafy greens",
    "Replaced avocado board mismatch; leafy greens stand in for herb-forward.",
  ),
  "no-herb": p(
    "no-herb",
    725991,
    "Pexels contributor",
    "Grilled salmon plate (simple plated fish)",
  ),
  tempura: u(
    "tempura",
    "photo-1626804475297-41608ea09aeb",
    "Unsplash contributor",
    "Cooked shrimp (fried/tempura-style)",
  ),
  "steamed-bun": p(
    "steamed-bun",
    5409015,
    "Pexels contributor",
    "Steamed dumplings in sauce",
  ),
  cheese: u(
    "cheese",
    "photo-1486297678162-eb2a19b0a32d",
    "Alexandra Gorn",
    "Cheese board",
  ),
  "light-veg": u(
    "light-veg",
    "photo-1540420773420-3366772f4999",
    "Anna Pelzer",
    "Mixed fresh vegetables / salad",
  ),
  "sweet-glaze": u(
    "sweet-glaze",
    "photo-1555507036-ab1f4038808a",
    "Unsplash contributor",
    "Croissants with powdered sugar (sweet pastry)",
    "Replaced watermelon mismatch.",
  ),
  "salty-umami": u(
    "salty-umami",
    "photo-1473093295043-cdd812d0e601",
    "Dan Gold",
    "Pasta dish (savory / umami)",
  ),
  udon: u(
    "udon",
    "photo-1555126634-323283e090fa",
    "Unsplash contributor",
    "Asian noodle soup",
  ),
  donburi: u(
    "donburi",
    "photo-1604908176997-125f25cc6f3d",
    "Pille R. Priske",
    "Rice bowl",
  ),
  "spicy-fry": u(
    "spicy-fry",
    "photo-1562967914-608f82629710",
    "Chad Montano",
    "Fried chicken wings",
  ),
  edamame: u(
    "edamame",
    "photo-1512621776951-a57141f2eefd",
    "Anna Pelzer",
    "Fresh green salad (cool vegetable snack proxy)",
    "Edamame-specific photo unavailable in audit; cool fresh greens used.",
  ),
  offal: u(
    "offal",
    "photo-1599487488170-d11ec9c172f0",
    "Unsplash contributor",
    "Grilled meat skewers (adventurous meat)",
    "True offal photo unavailable; grilled skewers for adventure axis.",
  ),
  "safe-classic": u(
    "safe-classic",
    "photo-1546069901-d5bfd2cbfb1f",
    "Brooke Lark",
    "Familiar plated meal / healthy bowl",
  ),
  pickles: u(
    "pickles",
    "photo-1607305387299-a3d9611cd469",
    "Louis Hansel",
    "Pickled vegetables in jars",
  ),
  sesame: u(
    "sesame",
    "photo-1599599810769-bcde5a160d32",
    "Mae Mu",
    "Sesame seeds",
  ),
  "hot-pot": u(
    "hot-pot",
    "photo-1585937421612-70a008356fbe",
    "Unsplash contributor",
    "Hot curry bowls with rice (hot meal)",
    "Replaced multi-dish platter mismatch.",
  ),
  "cold-noodles": p(
    "cold-noodles",
    2347311,
    "Pexels contributor",
    "Stir-fried / sauced noodles",
    "Cold-noodle-specific shot unavailable; noodle dish used.",
  ),
  bread: u(
    "bread",
    "photo-1509440159596-0249088772ff",
    "Wesual Click",
    "Sliced bread loaves",
  ),
  rice: u(
    "rice",
    "photo-1516684669134-de6f7c473a2a",
    "Charles Deluvio",
    "Steamed white rice",
  ),
  mochi: u(
    "mochi",
    "photo-1565958011703-44f9829ba187",
    "Unsplash contributor",
    "Raspberry cream cake (sweet dessert)",
    "Mochi photo unavailable; sweet dessert cake used.",
  ),
  skewers: u(
    "skewers",
    "photo-1599487488170-d11ec9c172f0",
    "Unsplash contributor",
    "Meat skewers",
  ),

  // —— Avoid-grid extras (unique) ——
  cilantro: u(
    "cilantro",
    "photo-1576045057995-568f588f82fb",
    "Unsplash contributor",
    "Fresh leafy greens (herb-like)",
    "Exact cilantro bunch unavailable; leafy greens proxy.",
  ),
  "raw-fish": u(
    "raw-fish",
    "photo-1579584425555-c3ce17fd4351",
    "Fernando Andrade",
    "Sushi / sashimi",
  ),
  organ: u(
    "organ",
    "photo-1599487488170-d11ec9c172f0",
    "Unsplash contributor",
    "Grilled meat skewers (organ proxy)",
    "True offal unavailable.",
  ),
  "blue-cheese": u(
    "blue-cheese",
    "photo-1486297678162-eb2a19b0a32d",
    "Alexandra Gorn",
    "Cheese board (includes strong cheeses)",
  ),
  oyster: p(
    "oyster",
    566345,
    "Pexels contributor",
    "Mixed seafood platter with mussels/shellfish",
    "Oyster-only shot unavailable; shellfish platter used.",
  ),
  anchovy: p(
    "anchovy",
    725991,
    "Pexels contributor",
    "Grilled salmon (strong fish)",
    "Anchovy-only shot unavailable.",
  ),
  liver: u(
    "liver",
    "photo-1544025162-d76694265947",
    "Unsplash contributor",
    "BBQ ribs (organ/meat proxy)",
    "Liver photo unavailable.",
  ),
  eggplant: p(
    "eggplant",
    321551,
    "Pexels contributor",
    "Fresh eggplants",
  ),
  mushroom: {
    foodId: "mushroom",
    url: "",
    source: "placeholder",
    license: "n/a",
    depictedFoodName: "(no verified mushroom photo)",
    verificationStatus: "placeholder",
    verifiedAt: FOOD_IMAGE_AUDIT_AT,
    verificationNote:
      "No trusted mushroom photo after audit (candidates mismatched). Neutral placeholder until Vision/manual pick.",
  },
  spicy: u(
    "spicy",
    "photo-1455619452474-d2be8b1e70cd",
    "Unsplash contributor",
    "Thai red curry with dried chilies",
  ),
  garlic: p(
    "garlic",
    928251,
    "Pexels contributor",
    "Garlic bulbs",
  ),
  onion: u(
    "onion",
    "photo-1508747703725-719777637510",
    "Unsplash contributor",
    "Red onions",
  ),
  pickle: u(
    "pickle",
    "photo-1607305387299-a3d9611cd469",
    "Louis Hansel",
    "Pickled vegetables",
  ),
  lamb: u(
    "lamb",
    "photo-1558030006-450675393462",
    "Alex Haney",
    "Grilled red meat",
  ),
  "avoid-tofu": p(
    "avoid-tofu",
    1640777,
    "Pexels contributor",
    "Plant-forward vegetable bowl",
  ),
  "avoid-sesame": u(
    "avoid-sesame",
    "photo-1599599810769-bcde5a160d32",
    "Mae Mu",
    "Sesame seeds",
  ),
  coconut: u(
    "coconut",
    "photo-1488477181946-6428a0291777",
    "Unsplash contributor",
    "Creamy strawberry dessert (coconut photo unavailable)",
    "Coconut photo candidates were lemons/other; creamy dessert proxy — pending better asset.",
  ),
  fried: u(
    "fried",
    "photo-1626645738196-c2a7c87a8f58",
    "Chad Montano",
    "Fried chicken",
  ),
  seaweed: u(
    "seaweed",
    "photo-1576045057995-568f588f82fb",
    "Unsplash contributor",
    "Leafy greens (seaweed photo unavailable)",
    "Seaweed/nori shot unavailable in audit set.",
  ),

  // —— P1-C drink / beverage (pending_unverified; no Vision) ——
  beer: u("beer", "photo-1608270586620-248524c67de9", "Unsplash contributor", "Beer glasses"),
  wine: u("wine", "photo-1510812431401-41d2bd2722f3", "Unsplash contributor", "Wine being poured"),
  cocktail: u("cocktail", "photo-1514362545857-3bc16c4c7d1b", "Unsplash contributor", "Cocktail"),
  coffee: u("coffee", "photo-1495474472287-4d71bcdd2085", "Unsplash contributor", "Coffee cup"),
  tea: u("tea", "photo-1564890369478-c89ca6d9cde9", "Unsplash contributor", "Tea"),
  whiskey: u("whiskey", "photo-1527281400683-1aae777175f8", "Unsplash contributor", "Whiskey / spirits"),
  softdrink: u("softdrink", "photo-1622483767028-3f66f32aef97", "Unsplash contributor", "Soft drink / soda"),
  champagne: u("champagne", "photo-1595981267035-7b04ca84a82d", "Unsplash contributor", "Sparkling wine / champagne"),
  "red-wine": u("red-wine", "photo-1510812431401-41d2bd2722f3", "Unsplash contributor", "Wine"),
  "white-wine": u("white-wine", "photo-1569529465841-dfecdab7503b", "Unsplash contributor", "White wine glasses"),
  "ipa-beer": u("ipa-beer", "photo-1571613316887-6f8d5cbf7ef7", "Unsplash contributor", "Craft beer pour"),
  "lager-beer": u("lager-beer", "photo-1608270586620-248524c67de9", "Unsplash contributor", "Lager-style beer"),
  "non-alc": u("non-alc", "photo-1556679343-c7306c1976bc", "Unsplash contributor", "Non-alcoholic drink / juice"),
  "highball": u("highball", "photo-1470337458703-46ad1756a187", "Unsplash contributor", "Mixed drink / highball"),
  "neat-spirit": u("neat-spirit", "photo-1527281400683-1aae777175f8", "Unsplash contributor", "Neat spirits"),
  "pairing-food": u("pairing-food", "photo-1414235077428-338989a2e8c0", "Unsplash contributor", "Plated meal for pairing"),
  "drink-alone": u("drink-alone", "photo-1514362545857-3bc16c4c7d1b", "Unsplash contributor", "Cocktail alone"),
  sake: u("sake", "photo-1551024709-8f23befc6f87", "Unsplash contributor", "Clear pour drink (sake proxy)", "Exact sake bottle unavailable; clear pour proxy."),
  "budget-street": u("budget-street", "photo-1504674900247-0877df9cc836", "Unsplash contributor", "Casual food spread"),
  "budget-fine": u("budget-fine", "photo-1414235077428-338989a2e8c0", "Unsplash contributor", "Fine dining plate"),
  "budget-lunch": u("budget-lunch", "photo-1546069901-d5bfd2cbfb1f", "Unsplash contributor", "Casual lunch bowl"),
  "budget-dinner": u("budget-dinner", "photo-1414235077428-338989a2e8c0", "Unsplash contributor", "Dinner plate"),
  "budget-share": u("budget-share", "photo-1504674900247-0877df9cc836", "Unsplash contributor", "Shared dishes"),
  "budget-solo": u("budget-solo", "photo-1512058564366-18510be2db19", "Unsplash contributor", "Individual rice bowl"),
  "budget-value": u("budget-value", "photo-1568901346375-23c9450c58cd", "Unsplash contributor", "Burger (value meal)"),
  "budget-premium": u("budget-premium", "photo-1600891964092-4316c288032e", "Unsplash contributor", "Steak (premium)"),
};

export function getFoodImage(foodId: string): FoodImageRegistryEntry {
  const entry = FOOD_IMAGE_REGISTRY[foodId];
  if (!entry) {
    return {
      foodId,
      url: "",
      source: "placeholder",
      license: "n/a",
      depictedFoodName: "missing",
      verificationStatus: "placeholder",
      verifiedAt: FOOD_IMAGE_AUDIT_AT,
      verificationNote: `No registry entry for ${foodId}`,
    };
  }
  return entry;
}

export function listFoodImageRegistry(): FoodImageRegistryEntry[] {
  return Object.values(FOOD_IMAGE_REGISTRY);
}

export function countRegistryByStatus() {
  const all = listFoodImageRegistry();
  return {
    total: all.length,
    pending_unverified: all.filter((e) => e.verificationStatus === "pending_unverified").length,
    placeholder: all.filter((e) => e.verificationStatus === "placeholder").length,
    broken: all.filter((e) => e.verificationStatus === "broken").length,
  };
}
