"use client";

import { OrderMenuItem } from "@/components/order/order-menu-item";
import type { MenuItem } from "@/types";
import { cn } from "@/lib/utils";

type Props = {
  items: MenuItem[];
  quantities: Record<string, number>;
  onQuantityChange: (itemId: string, qty: number) => void;
  emptyLabel?: string;
};

function QtyControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 bg-white text-sm",
          "hover:bg-black/5",
        )}
        aria-label="Decrease quantity"
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <span className="min-w-[1.25rem] text-center text-xs font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-lg border border-black/10 bg-white text-sm",
          "hover:bg-black/5",
        )}
        aria-label="Increase quantity"
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}

/** Selected cart — separate from MenuSelector; qty steppers */
export function SelectedOrderList({
  items,
  quantities,
  onQuantityChange,
  emptyLabel,
}: Props) {
  if (!items.length) {
    return (
      <p className="py-2 text-sm text-[var(--charcoal)]/55">
        {emptyLabel ?? "Nothing selected"}
      </p>
    );
  }

  return (
    <ul className="space-y-1.5">
      {items.map((item) => {
        const qty = quantities[item.id] ?? 1;
        return (
          <li key={item.id}>
            <OrderMenuItem
              item={item}
              selected
              quantity={qty}
              trailing={
                <QtyControl value={qty} onChange={(n) => onQuantityChange(item.id, n)} />
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
