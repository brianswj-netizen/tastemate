"use client";

import type { DiscoveryFoodOption } from "@/types/discovery";
import { FoodImage } from "@/components/food/food-image";
import { cn } from "@/lib/utils";

type Props = {
  option: DiscoveryFoodOption;
  sideLabel: string;
  locale: "ko" | "en";
  selected?: boolean;
  onSelect?: () => void;
  /** First pair can prioritize LCP */
  priority?: boolean;
};

/** Discovery A/B tap target — card itself selects prefer_a / prefer_b */
export function FoodImageCard({
  option,
  sideLabel,
  locale,
  selected,
  onSelect,
  priority = false,
}: Props) {
  const name = locale === "en" ? option.label.en : option.label.ko;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${sideLabel}: ${name}`}
      className={cn(
        "surface flex w-full flex-col overflow-hidden text-left transition-transform active:scale-[0.98]",
        selected && "ring-2 ring-[var(--coral)]",
      )}
    >
      <div className="relative">
        <FoodImage
          image={option.image}
          alt={name}
          aspectClassName="aspect-[4/3]"
          sizes="(max-width: 480px) 45vw, 220px"
          priority={priority}
        />
        <span className="absolute left-2 top-2 rounded-lg bg-white/90 px-2 py-0.5 text-xs font-bold text-[var(--charcoal)] shadow-sm">
          {sideLabel}
        </span>
      </div>
      <div className="px-3 py-2">
        <p className="text-sm font-semibold leading-snug">{name}</p>
      </div>
    </button>
  );
}
