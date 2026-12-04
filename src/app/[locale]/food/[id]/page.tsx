"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getFoodById } from "@/data/foods/catalog";
import { loadActiveDiningSession } from "@/lib/storage/demo-store";
import { bumpInteraction } from "@/lib/storage/demo-store";
import type { InfoDepth } from "@/types";

export default function FoodDetailPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("food");
  const locale = useLocale();
  const [depth, setDepth] = useState<InfoDepth>("brief");

  const food = getFoodById(id);
  const sessionItem = useMemo(() => {
    const s = loadActiveDiningSession();
    return s?.items.find((i) => i.id === id || i.foodId === id);
  }, [id]);

  if (!food && !sessionItem) {
    return (
      <div className="p-4">
        <p>Food not found</p>
        <Button asChild className="mt-3">
          <Link href={`/${locale}`}>Back</Link>
        </Button>
      </div>
    );
  }

  const title = food?.names.ko ?? sessionItem?.translatedName;
  const localName = food?.names.local ?? sessionItem?.originalName;
  const body =
    food?.description[depth] ??
    sessionItem?.translatedName ??
    "";

  return (
    <div className="px-4 pt-5">
      <Button asChild variant="ghost" size="sm">
        <Link href={`/${locale}`}>←</Link>
      </Button>
      <p className="mt-2 text-xs text-[var(--charcoal)]/50">{localName}</p>
      <h1 className="brand text-3xl">{title}</h1>
      {food?.names.pronunciation && (
        <p className="text-sm text-[var(--charcoal)]/60">{food.names.pronunciation}</p>
      )}

      <div className="mt-4 flex gap-2">
        {(["brief", "detailed", "deep"] as const).map((d) => (
          <Button
            key={d}
            size="sm"
            variant={depth === d ? "default" : "outline"}
            onClick={() => {
              setDepth(d);
              bumpInteraction("detailOpens");
            }}
          >
            {t(d)}
          </Button>
        ))}
      </div>

      <div className="surface mt-4 p-4 text-sm leading-relaxed">{body}</div>

      {food?.koreanComparison && (
        <div className="mt-4">
          <h2 className="text-sm font-semibold">{t("compare")}</h2>
          <p className="mt-1 text-sm text-[var(--charcoal)]/75">{food.koreanComparison}</p>
        </div>
      )}

      <p className="mt-4 text-xs text-[var(--danger)]">{t("allergyNote")}</p>

      {food && (
        <div className="mt-4 space-y-1 text-xs text-[var(--charcoal)]/60">
          <p>재료: {food.ingredients.join(", ") || "—"}</p>
          <p>조리: {food.cookingMethods.join(", ") || "—"}</p>
          <p>매운 정도: {food.spiceLevel}/5</p>
          <p>
            알레르기 가능(추정): {food.allergenPossible.join(", ") || "기록 없음"} — 식당
            확인
          </p>
        </div>
      )}
    </div>
  );
}
