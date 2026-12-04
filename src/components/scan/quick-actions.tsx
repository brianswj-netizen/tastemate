"use client";

import { bumpInteraction } from "@/lib/storage/demo-store";
import { getFoodById } from "@/data/foods/catalog";
import type { MenuItem, ScoredRecommendation, UserUiPreferences } from "@/types";
import { Button } from "@/components/ui/button";

const LABELS: Record<string, string> = {
  what: "이게 뭐야?",
  photo: "음식 사진",
  ingredients: "재료",
  taste: "맛이 어때?",
  spice: "많이 매워?",
  korean: "한국 비교",
  fit_me: "나한테 맞을까?",
  fit_group: "동행도?",
  compare: "비교에 담기",
  order: "주문에 담기",
  deep: "더 알아보기",
};

export function QuickActions({
  item,
  score,
  uiPrefs,
  onOrder,
  onCompare,
  onDeep,
  onAnswer,
}: {
  item: MenuItem;
  score?: ScoredRecommendation;
  uiPrefs?: UserUiPreferences | null;
  onOrder: () => void;
  onCompare: () => void;
  onDeep: () => void;
  onAnswer: (title: string, body: string) => void;
}) {
  const food = item.foodId ? getFoodById(item.foodId) : undefined;
  const order = uiPrefs?.quickActionOrder ?? Object.keys(LABELS);

  const run = (key: string) => {
    switch (key) {
      case "what":
        onAnswer(
          LABELS.what,
          `${item.translatedName} (${item.originalName})\n발음: ${item.pronunciation ?? item.romanization ?? "—"}`,
        );
        bumpInteraction("detailOpens");
        break;
      case "photo":
        onAnswer(
          LABELS.photo,
          food?.imageHint
            ? `참고 이미지 힌트: ${food.imageHint} (실사 아님 · DB/추정)`
            : "연결된 대표 사진이 아직 없습니다. (참고 이미지 미확인)",
        );
        bumpInteraction("photoOpens");
        break;
      case "ingredients":
        onAnswer(
          LABELS.ingredients,
          food?.ingredients?.length
            ? `핵심 재료(일반 지식): ${food.ingredients.join(", ")}\n식당에서 확인하세요.`
            : "메뉴판에서 재료가 확인되지 않았습니다.",
        );
        bumpInteraction("ingredientViews");
        break;
      case "taste":
        onAnswer(
          LABELS.taste,
          food?.description.brief ?? "맛 정보가 충분하지 않습니다.",
        );
        bumpInteraction("detailOpens");
        break;
      case "spice":
        onAnswer(
          LABELS.spice,
          `매운 정도(일반): ${(item.spiceLevel ?? food?.spiceLevel ?? 0)}/5 — 확정이 아닙니다.`,
        );
        bumpInteraction("spiceChecks");
        break;
      case "korean":
        onAnswer(
          LABELS.korean,
          food?.koreanComparison ?? "한국 음식 비교 정보가 없습니다.",
        );
        break;
      case "fit_me":
        onAnswer(
          LABELS.fit_me,
          score
            ? `적합도 ${(score.score * 100).toFixed(0)} · ${score.band}\n${score.reasons.join(" · ") || "—"}\n${score.warnings[0] ?? ""}`
            : "점수 없음",
        );
        bumpInteraction("recommendSelects");
        break;
      case "fit_group":
        onAnswer(
          LABELS.fit_group,
          score?.group
            ? `그룹 평균 ${(score.group.average * 100).toFixed(0)} · 최저 ${(score.group.minimum * 100).toFixed(0)}${
                score.group.blockedBy.length
                  ? `\n제한: ${score.group.blockedBy.join(", ")}`
                  : ""
              }`
            : "동행 점수는 세션 동행 설정 후 표시됩니다.",
        );
        break;
      case "compare":
        onCompare();
        break;
      case "order":
        onOrder();
        bumpInteraction("orderHelperOpens");
        break;
      case "deep":
        onDeep();
        bumpInteraction("detailOpens");
        break;
      default:
        break;
    }
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {order.map((key) => (
        <Button
          key={key}
          type="button"
          size="sm"
          variant="soft"
          className="h-8 rounded-lg px-2.5 text-[11px]"
          onClick={() => run(key)}
        >
          {LABELS[key] ?? key}
        </Button>
      ))}
    </div>
  );
}
