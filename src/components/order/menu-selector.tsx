"use client";

import { OrderMenuItem } from "@/components/order/order-menu-item";
import type { MenuItem } from "@/types";

type Props = {
  items: MenuItem[];
  selectedIds: string[];
  onToggle: (itemId: string) => void;
  emptyLabel?: string;
};

/**
 * Reusable menu picker for Order helper (and future reuse).
 * Selection emphasis only — no repeating accent boxes.
 */
export function MenuSelector({ items, selectedIds, onToggle, emptyLabel }: Props) {
  if (!items.length) {
    return (
      <p className="py-4 text-sm text-[var(--charcoal)]/55">
        {emptyLabel ?? "No menu items"}
      </p>
    );
  }

  const selected = new Set(selectedIds);

  return (
    <ul className="space-y-1.5" role="listbox" aria-multiselectable>
      {items.map((item) => {
        const on = selected.has(item.id);
        return (
          <li key={item.id} role="option" aria-selected={on}>
            <OrderMenuItem
              item={item}
              selected={on}
              onSelect={() => onToggle(item.id)}
              trailing={
                <span
                  className={
                    on
                      ? "shrink-0 text-xs font-semibold text-[var(--coral)]"
                      : "shrink-0 text-xs text-[var(--charcoal)]/35"
                  }
                >
                  {on ? "✓" : "+"}
                </span>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
