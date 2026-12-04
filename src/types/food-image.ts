/** Shared food photography metadata (Discovery + reuse later) */

export type FoodImageSource = "unsplash" | "pexels" | "placeholder";

/**
 * Vision/OpenAI was NOT used (no paid API without approval).
 * `pending_unverified` = mapped by agent visual review of downloaded stock thumbs only.
 * `broken` = URL failed to load at audit time.
 */
export type FoodImageVerificationStatus =
  | "pending_unverified"
  | "broken"
  | "placeholder";

export type FoodImageMeta = {
  /** Direct image URL (crop/size params allowed) */
  url: string;
  source: FoodImageSource;
  /** Human-readable license, e.g. Unsplash License */
  license: string;
  photographer?: string;
  /** Attribution / photo page */
  pageUrl?: string;
};

/** Registry row — reusable across Discovery / Explore later */
export type FoodImageRegistryEntry = FoodImageMeta & {
  foodId: string;
  /** What the photo actually depicts (EN), for audits */
  depictedFoodName: string;
  verificationStatus: FoodImageVerificationStatus;
  /** ISO date of last audit */
  verifiedAt: string;
  /** Why pending / notes */
  verificationNote?: string;
};

export const FOOD_IMAGE_AUDIT_AT = "2026-11-18";
export const FOOD_IMAGE_VERIFICATION_METHOD =
  "Agent visual review of downloaded Unsplash/Pexels thumbnails. No paid Vision/OpenAI.";
