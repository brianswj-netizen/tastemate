import type { MenuItem, OrderPhrase } from "@/types";

const PHRASE_BANK: Record<string, { original: string; pronunciation: string }> = {
  "jp-edamame": { original: "枝豆をください。", pronunciation: "에다마메오 쿠다사이" },
  "jp-hiyayakko": { original: "冷奴をください。", pronunciation: "히야얏코오 쿠다사이" },
  "jp-karaage": { original: "唐揚げをください。", pronunciation: "가라아게오 쿠다사이" },
  "jp-yakitori-negima": {
    original: "ねぎまを一つください。",
    pronunciation: "네기마오 히토츠 쿠다사이",
  },
  "jp-sashimi-moriawase": {
    original: "刺身の盛り合わせをください。",
    pronunciation: "사시미노 모리아와세오 쿠다사이",
  },
  "jp-gyoza": { original: "餃子をください。", pronunciation: "교자오 쿠다사이" },
  "jp-mentaiko": { original: "明太子をください。", pronunciation: "멘타이코오 쿠다사이" },
  "jp-basashi": { original: "馬刺しをください。", pronunciation: "바사시오 쿠다사이" },
  "jp-agedashi-tofu": {
    original: "揚げ出し豆腐をください。",
    pronunciation: "아게다시도후오 쿠다사이",
  },
};

const SPECIAL_REQUESTS: OrderPhrase[] = [
  {
    itemId: "req-no-cilantro",
    original: "香菜なしでお願いします。",
    translation: "고수 빼 주세요.",
    pronunciation: "샹차이 나시데 오네가이시마스",
    language: "ja",
  },
  {
    itemId: "req-less-spicy",
    original: "辛さ控えめでお願いします。",
    translation: "덜 맵게 해 주세요.",
    pronunciation: "카라사 히카에메데 오네가이시마스",
    language: "ja",
  },
  {
    itemId: "req-allergy",
    original: "アレルギーがあります。確認してもらえますか？",
    translation: "알레르기가 있어요. 확인해 주시겠어요?",
    pronunciation: "아레루기가 아리마스. 카쿠닌시테 모라에마스카?",
    language: "ja",
  },
];

function withQuantityJa(base: string, qty: number): string {
  if (qty <= 1) return base;
  // "…をください。" → "…をNつください。"
  if (base.includes("をください")) {
    return base.replace("をください", `を${qty}つください`);
  }
  if (base.includes("を一つください")) {
    return base.replace("を一つください", `を${qty}つください`);
  }
  return `${base.replace(/。$/, "")}（${qty}つ）。`;
}

export class OrderTranslationService {
  phraseForItem(
    item: MenuItem,
    uiLocale: "ko" | "en" = "ko",
    qty = 1,
  ): OrderPhrase {
    const bank = item.foodId ? PHRASE_BANK[item.foodId] : undefined;
    const baseOriginal = bank?.original ?? `${item.originalName}をください。`;
    const original = withQuantityJa(baseOriginal, qty);
    const pronunciation =
      bank?.pronunciation ?? item.pronunciation ?? item.romanization ?? item.originalName;
    const qtyLabel = qty > 1 ? ` ×${qty}` : "";
    const translation =
      uiLocale === "en"
        ? `I'd like ${item.translatedName}${qtyLabel}, please.`
        : `${item.translatedName}${qtyLabel} 주세요.`;
    return {
      itemId: item.id,
      original,
      translation,
      pronunciation,
      language: "ja",
    };
  }

  phrasesForOrder(
    items: MenuItem[],
    uiLocale: "ko" | "en" = "ko",
    quantities: Record<string, number> = {},
  ): OrderPhrase[] {
    return items.map((i) => this.phraseForItem(i, uiLocale, quantities[i.id] ?? 1));
  }

  specialRequests(): OrderPhrase[] {
    return SPECIAL_REQUESTS;
  }

  fullOrderPhrase(
    items: MenuItem[],
    uiLocale: "ko" | "en" = "ko",
    quantities: Record<string, number> = {},
  ): OrderPhrase {
    if (!items.length) {
      return {
        itemId: "empty",
        original: "",
        translation: uiLocale === "en" ? "No items" : "담긴 메뉴가 없습니다",
        pronunciation: "",
        language: "ja",
      };
    }
    const parts = items.map((i) => {
      const q = quantities[i.id] ?? 1;
      return q > 1 ? `${i.originalName}を${q}つ` : i.originalName;
    });
    const names = parts.join("と");
    const labeled = items.map((i) => {
      const q = quantities[i.id] ?? 1;
      return q > 1 ? `${i.translatedName}×${q}` : i.translatedName;
    });
    return {
      itemId: "full-order",
      original: `${names}をお願いします。`,
      translation:
        uiLocale === "en"
          ? `I'd like: ${labeled.join(", ")}.`
          : `이걸로 주문할게요: ${labeled.join(", ")}.`,
      pronunciation: "…오 오네가이시마스",
      language: "ja",
    };
  }
}

export const orderTranslationService = new OrderTranslationService();
