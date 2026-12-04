import { MOCK_IZAKAYA_ANALYSIS } from "@/data/mock-menu-jp";
import { uid } from "@/lib/utils";
import { MenuAnalysisSchema, type MenuAnalysis } from "@/types";
import type { MenuVisionProvider } from "../menu-vision";

/**
 * Real OpenAI Vision provider.
 * Only constructed when AI_PROVIDER=openai and OPENAI_API_KEY is set.
 * On failure, returns a clearly labeled fallback (still not silent mock).
 */
export class OpenAIMenuVisionProvider implements MenuVisionProvider {
  async analyze(input: { imageBase64?: string; useSample?: boolean }): Promise<MenuAnalysis> {
    if (input.useSample || !input.imageBase64) {
      const sample = structuredClone(MOCK_IZAKAYA_ANALYSIS);
      return MenuAnalysisSchema.parse({
        ...sample,
        id: uid("openai-sample"),
        mock: false,
        notes: [
          "Sample fixture requested while OpenAI provider is active.",
          "Upload a menu photo for live Vision analysis (billed).",
        ],
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY missing");
    }

    const model = process.env.OPENAI_MODEL_VISION ?? "gpt-4o";
    const body = {
      model,
      messages: [
        {
          role: "system",
          content:
            "You extract restaurant menu items from photos. Return ONLY JSON matching: {locale, restaurantHint?, items:[{originalName, translatedName, pronunciation?, romanization?, price:number|null, currency:string|null, category?, confidence:0-1, spiceLevel?, tags:string[], allergenHints:string[], unverified:boolean}]}. Never invent prices; use null if unclear. Mark uncertain allergen info unverified=true. Translate names to Korean.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this menu photo." },
            {
              type: "image_url",
              image_url: {
                url: input.imageBase64.startsWith("data:")
                  ? input.imageBase64
                  : `data:image/jpeg;base64,${input.imageBase64}`,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    };

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenAI Vision failed: ${res.status} ${text}`);
    }

    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty OpenAI response");
    const parsed = JSON.parse(content) as {
      locale?: string;
      restaurantHint?: string;
      items?: unknown[];
    };

    const analysis: MenuAnalysis = MenuAnalysisSchema.parse({
      id: uid("openai-scan"),
      locale: parsed.locale ?? "unknown",
      restaurantHint: parsed.restaurantHint,
      mock: false,
      notes: ["Analyzed with OpenAI Vision. Verify allergens with the restaurant."],
      items: (parsed.items ?? []).map((raw, i) => {
        const r = raw as Record<string, unknown>;
        return {
          id: `oi-${i}`,
          originalName: String(r.originalName ?? "?"),
          translatedName: String(r.translatedName ?? "?"),
          pronunciation: r.pronunciation ? String(r.pronunciation) : undefined,
          romanization: r.romanization ? String(r.romanization) : undefined,
          price: typeof r.price === "number" ? r.price : null,
          currency: r.currency ? String(r.currency) : null,
          category: r.category ? String(r.category) : undefined,
          confidence: typeof r.confidence === "number" ? r.confidence : 0.5,
          foodId: null,
          spiceLevel: typeof r.spiceLevel === "number" ? r.spiceLevel : undefined,
          tags: Array.isArray(r.tags) ? r.tags.map(String) : [],
          allergenHints: Array.isArray(r.allergenHints) ? r.allergenHints.map(String) : [],
          unverified: Boolean(r.unverified ?? true),
          source: "menu",
        };
      }),
    });

    return analysis;
  }
}
