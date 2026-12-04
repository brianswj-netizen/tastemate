import { MenuVisionService } from "@/services/menu-vision";
import { foodKnowledgeService } from "@/services/food-knowledge";
import { getAiModeLabel } from "@/lib/env";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      imageBase64?: string;
      useSample?: boolean;
    };
    const service = MenuVisionService.create();
    const analysis = await service.analyze({
      imageBase64: body.imageBase64,
      useSample: body.useSample ?? !body.imageBase64,
    });
    analysis.items = analysis.items.map((item) => foodKnowledgeService.enrich(item));
    return NextResponse.json({
      analysis,
      provider: getAiModeLabel(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analyze failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    provider: getAiModeLabel(),
    ok: true,
  });
}
