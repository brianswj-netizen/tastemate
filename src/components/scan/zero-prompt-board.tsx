"use client";

import type { DiningSession, MenuItem, ZeroPromptBoard } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function PickList({
  title,
  ids,
  items,
  accent,
  onFocus,
}: {
  title: string;
  ids: string[];
  items: MenuItem[];
  accent: string;
  onFocus: (id: string) => void;
}) {
  const resolved = ids
    .map((id) => items.find((i) => i.id === id))
    .filter(Boolean) as MenuItem[];
  if (!resolved.length) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className={cn("h-2 w-2 rounded-full", accent)} />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {resolved.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onFocus(item.id)}
            className="surface min-w-[140px] shrink-0 px-3 py-2 text-left transition hover:border-[var(--coral)]/40"
          >
            <div className="text-xs text-[var(--charcoal)]/55">{item.originalName}</div>
            <div className="text-sm font-semibold leading-snug">{item.translatedName}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ZeroPromptBoardView({
  board,
  session,
  onFocus,
}: {
  board: ZeroPromptBoard;
  session: DiningSession;
  onFocus: (id: string) => void;
}) {
  return (
    <section className="animate-fade-up space-y-4 px-4">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--sage)]">
            Zero-Prompt
          </p>
          <h2 className="brand text-xl text-[var(--charcoal)]">자동 정리된 추천</h2>
          <p className="mt-1 text-xs text-[var(--charcoal)]/60">
            Don&apos;t make me prompt. Just help me eat.
          </p>
        </div>
        <Badge className="bg-[var(--sage-soft)] text-[var(--sage)]">
          {session.enrichmentStage === "enriched" ? "상세 보강됨" : "빠른 분석"}
        </Badge>
      </div>

      <PickList
        title="가장 추천"
        ids={board.topPicks.map((p) => p.menuItemId)}
        items={session.items}
        accent="bg-[var(--coral)]"
        onFocus={onFocus}
      />
      <PickList
        title="동행과 함께"
        ids={board.companionFriendly.map((p) => p.menuItemId)}
        items={session.items}
        accent="bg-[var(--sage)]"
        onFocus={onFocus}
      />
      <PickList
        title="모험 픽"
        ids={board.adventurePicks.map((p) => p.menuItemId)}
        items={session.items}
        accent="bg-amber-500"
        onFocus={onFocus}
      />
      <PickList
        title="주의 / 피하기"
        ids={board.avoidOrCaution.map((p) => p.menuItemId)}
        items={session.items}
        accent="bg-[var(--danger)]"
        onFocus={onFocus}
      />
    </section>
  );
}
