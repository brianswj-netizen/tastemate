"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { QuickActions } from "@/components/scan/quick-actions";
import { getFoodById } from "@/data/foods/catalog";
import { cn } from "@/lib/utils";
import type { MenuItem, ScoredRecommendation, UserUiPreferences } from "@/types";

export function MenuCard({
  item,
  score,
  locale,
  inOrder,
  inCompare,
  focused,
  uiPrefs,
  onFocus,
  onOrder,
  onCompare,
  onAnswer,
}: {
  item: MenuItem;
  score?: ScoredRecommendation;
  locale: string;
  inOrder: boolean;
  inCompare: boolean;
  focused: boolean;
  uiPrefs?: UserUiPreferences | null;
  onFocus: () => void;
  onOrder: () => void;
  onCompare: () => void;
  onAnswer: (title: string, body: string) => void;
}) {
  const food = item.foodId ? getFoodById(item.foodId) : undefined;
  const bandColor =
    score?.band === "great"
      ? "bg-[var(--sage-soft)] text-[var(--sage)]"
      : score?.band === "avoid"
        ? "bg-red-100 text-red-800"
        : score?.band === "caution"
          ? "bg-amber-100 text-amber-900"
          : "bg-black/5 text-[var(--charcoal)]";

  return (
    <article
      className={cn(
        "surface animate-fade-up p-3 transition",
        focused && "ring-2 ring-[var(--coral)]/50",
      )}
      onClick={onFocus}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-[var(--charcoal)]/50">{item.originalName}</p>
          <h3 className="text-base font-semibold leading-snug">{item.translatedName}</h3>
          {item.pronunciation && (
            <p className="text-xs text-[var(--charcoal)]/55">{item.pronunciation}</p>
          )}
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold">
            {item.price == null
              ? "가격 미표시"
              : `¥${item.price.toLocaleString()}`}
          </div>
          {score && (
            <Badge className={cn("mt-1", bandColor)}>
              {Math.round(score.score * 100)} · {score.band}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {item.unverified && (
          <Badge className="bg-amber-100 text-amber-900">미확인</Badge>
        )}
        {(item.allergenHints ?? []).slice(0, 3).map((a) => (
          <Badge key={a}>알레르기 가능: {a}</Badge>
        ))}
        {food?.ingredients?.slice(0, 3).map((ing) => (
          <Badge key={ing} className="bg-[var(--cream-deep)]">
            {ing}
          </Badge>
        ))}
      </div>

      {score?.reasons?.[0] && (
        <p className="mt-2 text-xs text-[var(--charcoal)]/70">{score.reasons[0]}</p>
      )}
      {score?.warnings?.[0] && (
        <p className="mt-1 text-xs text-[var(--danger)]">{score.warnings[0]}</p>
      )}

      <div className="mt-3" onClick={(e) => e.stopPropagation()}>
        <QuickActions
          item={item}
          score={score}
          uiPrefs={uiPrefs}
          onOrder={onOrder}
          onCompare={onCompare}
          onDeep={() => {
            /* navigation via link below */
          }}
          onAnswer={onAnswer}
        />
        <div className="mt-2 flex flex-wrap gap-2 text-xs">
          <Link
            href={`/${locale}/food/${item.foodId ?? item.id}`}
            className="font-semibold text-[var(--coral)]"
            onClick={() => onFocus()}
          >
            상세 보기
          </Link>
          <span className="text-[var(--charcoal)]/30">·</span>
          <span className={inOrder ? "text-[var(--sage)]" : "text-[var(--charcoal)]/45"}>
            {inOrder ? "주문 담김" : "주문 미담김"}
          </span>
          <span className="text-[var(--charcoal)]/30">·</span>
          <span className={inCompare ? "text-[var(--coral)]" : "text-[var(--charcoal)]/45"}>
            {inCompare ? "비교 중" : "비교 가능"}
          </span>
        </div>
      </div>
    </article>
  );
}
