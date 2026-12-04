"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { getFoodById } from "@/data/foods/catalog";
import { useDiningSession } from "@/hooks/use-dining-session";

export default function ComparePage() {
  const locale = useLocale();
  const { session, scores, hydrated } = useDiningSession();

  if (!hydrated) return null;

  const items =
    session?.items.filter((i) => session.compareItemIds.includes(i.id)) ?? [];

  return (
    <div className="px-4 pt-5 pb-6">
      <Button asChild variant="ghost" size="sm">
        <Link href={`/${locale}`}>←</Link>
      </Button>
      <h1 className="brand mt-2 text-3xl">메뉴 비교</h1>
      <p className="mt-1 text-sm text-[var(--charcoal)]/60">
        2개 이상 선택 · 취향 적합도와 일반 지식을 나란히 표시
      </p>

      {items.length < 2 ? (
        <p className="mt-6 text-sm">비교할 메뉴를 카드 Quick Action으로 2개 이상 담아 주세요.</p>
      ) : (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
          {items.map((item) => {
            const food = item.foodId ? getFoodById(item.foodId) : undefined;
            const score = scores.get(item.id);
            return (
              <div key={item.id} className="surface min-w-[220px] max-w-[240px] shrink-0 p-3">
                <p className="text-xs text-[var(--charcoal)]/50">{item.originalName}</p>
                <h2 className="font-semibold">{item.translatedName}</h2>
                <p className="mt-2 text-sm">
                  가격: {item.price == null ? "미표시" : `¥${item.price}`}
                </p>
                <p className="text-sm">매운맛: {item.spiceLevel ?? food?.spiceLevel ?? "?"} /5</p>
                <p className="text-sm">
                  적합도:{" "}
                  {score ? `${Math.round(score.score * 100)} (${score.band})` : "—"}
                </p>
                <p className="mt-2 text-xs text-[var(--charcoal)]/70">
                  재료: {food?.ingredients.slice(0, 5).join(", ") || "미확인"}
                </p>
                <p className="mt-1 text-xs text-[var(--charcoal)]/70">
                  {food?.description.brief ?? "설명 부족"}
                </p>
                {score?.reasons[0] && (
                  <p className="mt-2 text-xs text-[var(--sage)]">{score.reasons[0]}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
