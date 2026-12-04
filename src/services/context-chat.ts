import type { DiningSession, MenuItem } from "@/types";

/**
 * Lightweight context-aware assistant for Mock Mode / Phase 1.
 * Never guesses ambiguous demonstratives without a focused/compare set.
 */
export function answerWithSessionContext(input: {
  text: string;
  session: DiningSession;
  locale?: "ko" | "en";
}): { reply: string; needsDisambiguation?: boolean; candidateIds?: string[] } {
  const q = input.text.trim();
  const locale = input.locale ?? "ko";
  const focused = input.session.focusedMenuItemId
    ? input.session.items.find((i) => i.id === input.session.focusedMenuItemId)
    : undefined;
  const compare = input.session.items.filter((i) =>
    input.session.compareItemIds.includes(i.id),
  );

  const ambiguous =
    /(이거|저거|그거|둘\s*중|this|that|which)/i.test(q) &&
    !focused &&
    compare.length < 2;

  if (ambiguous) {
    return {
      reply:
        locale === "en"
          ? "Which dish do you mean? Select a card first, or add 2 dishes to Compare."
          : "어떤 메뉴를 말씀하시나요? 카드를 선택하거나 비교에 2개를 담아 주세요. (임의로 추정하지 않아요)",
      needsDisambiguation: true,
      candidateIds: input.session.items.slice(0, 6).map((i) => i.id),
    };
  }

  if (/둘\s*중|which|compare|비교/i.test(q)) {
    if (compare.length >= 2) {
      return {
        reply:
          locale === "en"
            ? `Comparing ${compare.map((c) => c.translatedName).join(" vs ")}. Check the Compare view for fit scores — I won't invent a winner without your prefs board.`
            : `${compare.map((c) => c.translatedName).join(" vs ")} 비교 중이에요. 적합도 점수는 비교 화면을 확인하세요.`,
      };
    }
  }

  if (/매워|spicy|spice/i.test(q)) {
    const item = focused ?? compare[0];
    if (item) {
      const level = item.spiceLevel ?? 0;
      return {
        reply:
          locale === "en"
            ? `${item.translatedName}: typical spice level ~${level}/5 (general knowledge — confirm at restaurant).`
            : `${item.translatedName}: 일반적인 매운 정도 약 ${level}/5 (일반 지식 · 식당 확인 필요).`,
      };
    }
  }

  if (/뭐야|what is|설명/i.test(q)) {
    const item = focused;
    if (item) {
      return {
        reply:
          locale === "en"
            ? `${item.translatedName} (${item.originalName}). ${item.pronunciation ?? ""}`
            : `${item.translatedName} (${item.originalName}). 발음: ${item.pronunciation ?? item.romanization ?? "—"}`,
      };
    }
  }

  if (/주문|order|담/i.test(q) && focused) {
    return {
      reply:
        locale === "en"
          ? `Use the Order quick action to add “${focused.translatedName}” to your list (does not send to the restaurant).`
          : `「${focused.translatedName}」는 주문 리스트 Quick Action으로 담을 수 있어요. (식당으로 전송되지 않음)`,
    };
  }

  if (/고수|cilantro|香菜/i.test(q)) {
    return {
      reply:
        locale === "en"
          ? "Special request (JA): 香菜なしでお願いします。 — Please hold the cilantro."
          : "특별 요청(일본어): 香菜なしでお願いします。 — 고수 빼 주세요.",
    };
  }

  return {
    reply:
      locale === "en"
        ? "I'm a secondary assist with your Dining Session context. Try Quick Actions on a food card, or ask about spice / ingredients / order phrases."
        : "저는 Dining Session 맥락을 쓰는 보조 도우미예요. 카드 Quick Action으로 대부분 해결되고, 매운맛·재료·주문 문장을 물어봐도 좋아요.",
  };
}

export function itemLabel(item: MenuItem): string {
  return `${item.translatedName} (${item.originalName})`;
}
