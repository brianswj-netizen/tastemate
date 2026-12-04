import { FOOD_CATALOG, getFilledFoods, getFoodById } from "@/data/foods/catalog";
import type { FoodRecord, InfoDepth, MenuItem } from "@/types";

export class FoodKnowledgeService {
  getById(id: string): FoodRecord | undefined {
    return getFoodById(id);
  }

  listFilled(country?: FoodRecord["countryCode"]) {
    return getFilledFoods(country);
  }

  listAll() {
    return FOOD_CATALOG;
  }

  matchItem(item: MenuItem): FoodRecord | undefined {
    if (item.foodId) return getFoodById(item.foodId);
    const q = item.originalName.trim();
    return FOOD_CATALOG.find(
      (f) => f.filled && (f.names.local === q || f.names.local.includes(q)),
    );
  }

  description(food: FoodRecord, depth: InfoDepth): string {
    return food.description[depth];
  }

  enrich(item: MenuItem): MenuItem {
    const food = this.matchItem(item);
    if (!food) return item;
    return {
      ...item,
      foodId: food.id,
      allergenHints: Array.from(
        new Set([...(item.allergenHints ?? []), ...food.allergenPossible]),
      ),
      spiceLevel: item.spiceLevel ?? food.spiceLevel,
    };
  }
}

export const foodKnowledgeService = new FoodKnowledgeService();
