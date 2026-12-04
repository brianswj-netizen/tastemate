"use client";

import type { ReactNode } from "react";
import type { MenuItem } from "@/types";
import { cn } from "@/lib/utils";

type Props = {
  item: MenuItem;
  selected?: boolean;
  quantity?: number;
  onSelect?: () => void;
  trailing?: ReactNode;
  className?: string;
};

/**
 * Compact order row — neutral by default; accent only when selected.
 */
export function OrderMenuItem({
  item,
  selected = false,
  quantity,
  onSelect,
  trailing,
  className,
}: Props) {
  const Comp = onSelect ? "button" : "div";
  return (
    <Comp
      type={onSelect ? "button" : undefined}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition",
        selected
          ? "border-[var(--coral)] bg-[var(--coral)]/8"
          : "border-black/8 bg-white/70 hover:border-black/15",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold leading-tight text-[var(--charcoal)]">
          {item.translatedName}
          {quantity && quantity > 1 ? (
            <span className="ml-1 text-[var(--coral)]">×{quantity}</span>
          ) : null}
        </p>
        <p className="truncate text-[11px] leading-tight text-[var(--charcoal)]/50">
          {item.originalName}
          {item.price != null ? ` · ${item.price}${item.currency ?? ""}` : ""}
        </p>
      </div>
      {trailing}
    </Comp>
  );
}
