"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useDiningSession } from "@/hooks/use-dining-session";
import { ZeroPromptBoardView } from "@/components/scan/zero-prompt-board";

export default function RecommendationsPage() {
  const t = useTranslations("recommend");
  const locale = useLocale();
  const { session, board, hydrated, setMode, focus, toggleOrder } = useDiningSession();

  if (!hydrated) return null;

  return (
    <div className="pt-5 pb-6">
      <div className="px-4">
        <Button asChild variant="ghost" size="sm">
          <Link href={`/${locale}`}>←</Link>
        </Button>
        <h1 className="brand mt-2 text-3xl">{t("title")}</h1>
      </div>

      {!session || !board ? (
        <p className="px-4 mt-6 text-sm text-[var(--charcoal)]/60">{t("empty")}</p>
      ) : (
        <>
          <div className="mt-3 flex gap-2 overflow-x-auto px-4">
            {(["safe", "balanced", "adventure"] as const).map((m) => (
              <Button
                key={m}
                size="sm"
                variant={session.recommendMode === m ? "default" : "outline"}
                onClick={() => setMode(m)}
              >
                {t(m)}
              </Button>
            ))}
          </div>
          <div className="mt-4">
            <ZeroPromptBoardView board={board} session={session} onFocus={focus} />
          </div>
          <div className="mt-4 space-y-2 px-4">
            {board.topPicks.map((p) => {
              const item = session.items.find((i) => i.id === p.menuItemId);
              if (!item) return null;
              return (
                <div key={p.menuItemId} className="surface flex items-center justify-between p-3">
                  <div>
                    <p className="font-semibold">{item.translatedName}</p>
                    <p className="text-xs text-[var(--charcoal)]/55">
                      {Math.round(p.score * 100)} · {p.band}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => toggleOrder(item.id)}>
                    +
                  </Button>
                </div>
              );
            })}
          </div>
          <div className="px-4 mt-4">
            <Button asChild className="w-full">
              <Link href={`/${locale}/order`}>Order</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
