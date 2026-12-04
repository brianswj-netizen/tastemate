import type { FoodImageMeta } from "@/types/food-image";

/** Shared Unsplash crop helper for Discovery photos */
export function unsplash(photoId: string, photographer: string): FoodImageMeta {
  return {
    url: `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=640&h=480&q=75`,
    source: "unsplash",
    license: "Unsplash License",
    photographer,
    pageUrl: `https://unsplash.com/photos/${photoId}`,
  };
}
