"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { MenuSelector } from "@/components/order/menu-selector";
import { SelectedOrderList } from "@/components/order/selected-order-list";
import { useDiningSession } from "@/hooks/use-dining-session";
import { useTts } from "@/hooks/use-tts";
import { bumpInteraction } from "@/lib/storage/demo-store";
import { orderTranslationService } from "@/services/order-translation";

export default function OrderPage() {
  const t = useTranslations("order");
  const locale = useLocale();
  const uiLocale = locale === "en" ? "en" : "ko";
  const { session, orderItems, hydrated, toggleOrder, setOrderQty } = useDiningSession();
  const { speak, stop, speaking, supported } = useTts();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const quantities = session?.orderQuantities ?? {};

  const phrases = useMemo(
    () => orderTranslationService.phrasesForOrder(orderItems, uiLocale, quantities),
    [orderItems, uiLocale, quantities],
  );
  const full = useMemo(
    () => orderTranslationService.fullOrderPhrase(orderItems, uiLocale, quantities),
    [orderItems, uiLocale, quantities],
  );
  const specials = orderTranslationService.specialRequests();

  if (!hydrated) return null;

  const menuItems = session?.items ?? [];

  return (
    <div className="px-4 pt-5 pb-6">
      <Button asChild variant="ghost" size="sm">
        <Link href={`/${locale}`}>←</Link>
      </Button>
      <h1 className="brand mt-2 text-3xl">{t("title")}</h1>
      {!supported && (
        <p className="mt-1 text-xs text-[var(--charcoal)]/50">
          Web Speech API unavailable — text phrases still work
        </p>
      )}

      <section className="mt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--charcoal)]/45">
          {t("menu")}
        </h2>
        <div className="mt-2">
          <MenuSelector
            items={menuItems}
            selectedIds={session?.orderItemIds ?? []}
            onToggle={toggleOrder}
            emptyLabel={t("noMenu")}
          />
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--charcoal)]/45">
          {t("selected")}
        </h2>
        <div className="mt-2">
          <SelectedOrderList
            items={orderItems}
            quantities={quantities}
            onQuantityChange={setOrderQty}
            emptyLabel={t("empty")}
          />
        </div>
      </section>

      {orderItems.length > 0 && (
        <section className="mt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--charcoal)]/45">
            {t("phrases")}
          </h2>
          <ul className="mt-2 divide-y divide-black/5 rounded-xl border border-black/8 bg-white/70">
            {phrases.map((p) => (
              <li key={p.itemId} className="flex items-start gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-snug">{p.original}</p>
                  <p className="text-xs text-[var(--charcoal)]/65">{p.translation}</p>
                  <p className="text-[11px] text-[var(--charcoal)]/45">{p.pronunciation}</p>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="min-h-8"
                    onClick={() => {
                      bumpInteraction("orderHelperOpens");
                      speak(p.original);
                    }}
                  >
                    {speaking ? "…" : t("play")}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="min-h-8"
                    onClick={async () => {
                      await navigator.clipboard.writeText(p.original);
                      setCopiedId(p.itemId);
                      setTimeout(() => setCopiedId(null), 1200);
                    }}
                  >
                    {copiedId === p.itemId ? "OK" : t("copy")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-3 rounded-xl border border-black/8 bg-white/70 px-3 py-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--sage)]">
              {t("full")}
            </p>
            <p className="mt-1 text-sm font-semibold leading-snug">{full.original}</p>
            <p className="text-xs text-[var(--charcoal)]/65">{full.translation}</p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" variant="outline" onClick={() => speak(full.original)}>
                {t("play")}
              </Button>
              <Button size="sm" variant="ghost" onClick={stop}>
                Stop
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="mt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--charcoal)]/45">
          {t("special")}
        </h2>
        <ul className="mt-2 space-y-1.5">
          {specials.map((s) => (
            <li key={s.itemId}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-black/8 bg-white/70 px-2.5 py-2 text-left hover:border-black/15"
                onClick={() => speak(s.original)}
              >
                <span>
                  <span className="block text-sm font-medium">{s.original}</span>
                  <span className="block text-[11px] text-[var(--charcoal)]/55">
                    {s.translation}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-[var(--charcoal)]/40">{t("play")}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {session && (
        <p className="mt-4 text-xs text-[var(--charcoal)]/45">
          Session: {session.restaurantName}
        </p>
      )}
    </div>
  );
}
