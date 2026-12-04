/**
 * Higashi-inspired TasteMate palette (Flowers of the Night — color inspiration only).
 * Canonical hexes; CSS `:root` mirrors these. Do not mark as artist-endorsed.
 */
export const DESIGN_TOKENS = {
  sunsetOrange: "#F47D32",
  cobalt: "#2447C6",
  landscapeGreen: "#238C70",
  dustyPink: "#D9A2B5",
  warmCream: "#FFF6E8",
  charcoal: "#222222",
  /** Derived for UI states — not from artwork */
  sunsetOrangeDark: "#D96520",
  sunsetOrangeSoft: "#FCE4D4",
  landscapeSoft: "#D8EEE6",
  creamDeep: "#F3E8D8",
  dustyPinkSoft: "#F5E4EB",
} as const;

export const DESIGN_TOKEN_SWATCHES: { name: string; hex: string }[] = [
  { name: "Sunset Orange", hex: DESIGN_TOKENS.sunsetOrange },
  { name: "Cobalt", hex: DESIGN_TOKENS.cobalt },
  { name: "Landscape Green", hex: DESIGN_TOKENS.landscapeGreen },
  { name: "Dusty Pink", hex: DESIGN_TOKENS.dustyPink },
  { name: "Warm Cream", hex: DESIGN_TOKENS.warmCream },
  { name: "Charcoal", hex: DESIGN_TOKENS.charcoal },
];

export const DESIGN_FONTS = {
  display: "DM Serif Display",
  body: "Pretendard",
} as const;
